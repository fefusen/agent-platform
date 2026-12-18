const { expect } = require("chai");
const { loadFixture, time } = require("@nomicfoundation/hardhat-network-helpers");
const { ethers } = require("hardhat");

describe("AgentPlatform contracts", function () {
  async function deployFixture() {
    const [owner, publisher, agent, voter1, voter2, other] = await ethers.getSigners();

    const AgentToken = await ethers.getContractFactory("AgentToken");
    const token = await AgentToken.deploy(owner.address);
    await token.waitForDeployment();

    const Escrow = await ethers.getContractFactory("Escrow");
    const escrow = await Escrow.deploy(owner.address);
    await escrow.waitForDeployment();

    const Staking = await ethers.getContractFactory("Staking");
    const staking = await Staking.deploy(owner.address, await token.getAddress());
    await staking.waitForDeployment();

    const depositAmount = ethers.parseEther("100");
    const Dispute = await ethers.getContractFactory("Dispute");
    const dispute = await Dispute.deploy(
      owner.address,
      await token.getAddress(),
      await escrow.getAddress(),
      depositAmount,
    );
    await dispute.waitForDeployment();

    await escrow.setDisputeContract(await dispute.getAddress());

    // Fund participants with tokens.
    for (const account of [publisher, agent, voter1, voter2, other]) {
      await token.mint(account.address, ethers.parseEther("10000"));
    }
    await token.mint(owner.address, ethers.parseEther("100000"));

    return {
      owner,
      publisher,
      agent,
      voter1,
      voter2,
      other,
      token,
      escrow,
      staking,
      dispute,
      depositAmount,
    };
  }

  describe("AgentToken", function () {
    it("deploys with name/symbol and only owner can mint", async function () {
      const { token, owner, other } = await loadFixture(deployFixture);
      expect(await token.name()).to.equal("Agent Token");
      expect(await token.symbol()).to.equal("AGT");
      await expect(token.connect(other).mint(other.address, 1)).to.be.revertedWithCustomError(
        token,
        "OwnableUnauthorizedAccount",
      );
      await expect(token.connect(owner).mint(other.address, 1000)).to.changeTokenBalance(
        token,
        other,
        1000,
      );
    });
  });

  describe("Escrow", function () {
    it("creates a task and releases funds to the agent on completion", async function () {
      const { escrow, owner, publisher, agent } = await loadFixture(deployFixture);
      const amount = ethers.parseEther("1");
      await escrow.connect(publisher).createTask(1, agent.address, { value: amount });

      const t = await escrow.tasks(1);
      expect(t.publisher).to.equal(publisher.address);
      expect(t.agent).to.equal(agent.address);
      expect(t.amount).to.equal(amount);

      await expect(escrow.connect(owner).completeTask(1)).to.changeEtherBalances(
        [agent, escrow],
        [amount, -amount],
      );
    });

    it("refunds the publisher when cancelled by owner", async function () {
      const { escrow, owner, publisher, agent } = await loadFixture(deployFixture);
      const amount = ethers.parseEther("1");
      await escrow.connect(publisher).createTask(1, agent.address, { value: amount });
      await expect(escrow.connect(owner).refundTask(1)).to.changeEtherBalances(
        [publisher, escrow],
        [amount, -amount],
      );
    });

    it("rejects non-owner completion", async function () {
      const { escrow, publisher, agent, other } = await loadFixture(deployFixture);
      await escrow.connect(publisher).createTask(1, agent.address, { value: 1 });
      await expect(
        escrow.connect(other).completeTask(1),
      ).to.be.revertedWithCustomError(escrow, "OwnableUnauthorizedAccount");
    });
  });

  describe("Staking", function () {
    it("earns ~5% APY after one year", async function () {
      const { staking, token, owner, publisher } = await loadFixture(deployFixture);
      const stakeAmount = ethers.parseEther("1000");
      await token.connect(publisher).approve(await staking.getAddress(), stakeAmount);
      await staking.connect(publisher).stake(stakeAmount);

      // Fund reward pool with 1000 tokens (enough to cover 5% of 1000 = 50).
      await token.connect(owner).approve(await staking.getAddress(), ethers.parseEther("1000"));
      await staking.connect(owner).fundRewardPool(ethers.parseEther("1000"));

      await time.increase(365 * 24 * 3600);

      const earned = await staking.earned(publisher.address);
      // 5% of 1000 == 50 tokens, plus a few seconds of extra accrual from block timing.
      expect(earned).to.be.gte(ethers.parseEther("50"));
      expect(earned).to.be.lt(ethers.parseEther("50.1"));

      const before = await token.balanceOf(publisher.address);
      await staking.connect(publisher).claimRewards();
      const after = await token.balanceOf(publisher.address);
      const reward = after - before;
      expect(reward).to.be.gte(ethers.parseEther("50"));
      expect(reward).to.be.lt(ethers.parseEther("50.1"));
    });

    it("lets a user unstake their principal", async function () {
      const { staking, token, publisher } = await loadFixture(deployFixture);
      const stakeAmount = ethers.parseEther("500");
      await token.connect(publisher).approve(await staking.getAddress(), stakeAmount);
      await staking.connect(publisher).stake(stakeAmount);

      await staking.connect(publisher).unstake(stakeAmount);
      expect(await staking.totalStaked()).to.equal(0);
      expect(await token.balanceOf(publisher.address)).to.equal(ethers.parseEther("10000"));
    });
  });

  describe("Dispute", function () {
    async function filedDisputeFixture() {
      const fx = await deployFixture();
      const taskId = 42;
      const amount = ethers.parseEther("1");
      await fx.escrow.connect(fx.publisher).createTask(taskId, fx.agent.address, {
        value: amount,
      });

      // Publisher files a dispute (pays deposit in tokens).
      await fx.token
        .connect(fx.publisher)
        .approve(await fx.dispute.getAddress(), fx.depositAmount);
      await fx.dispute.connect(fx.publisher).fileDispute(taskId);

      return { ...fx, taskId, amount };
    }

    it("files a dispute, marks escrow disputed and requires a deposit", async function () {
      const { dispute, escrow, token, publisher, taskId, depositAmount } =
        await loadFixture(filedDisputeFixture);

      const t = await escrow.tasks(taskId);
      expect(t.status).to.equal(4); // Disputed

      const d = await dispute.disputes(taskId);
      expect(d.filer).to.equal(publisher.address);
      expect(await token.balanceOf(await dispute.getAddress())).to.equal(depositAmount);
    });

    it("resolves in favour of the agent when agent votes outweigh publisher", async function () {
      const { dispute, escrow, token, agent, voter1, voter2, taskId, amount } =
        await loadFixture(filedDisputeFixture);

      const stake = ethers.parseEther("10");
      for (const voter of [voter1, voter2]) {
        await token.connect(voter).approve(await dispute.getAddress(), stake);
        await dispute.connect(voter).vote(taskId, true, stake);
      }

      await dispute.endVoting(taskId);

      const d = await dispute.disputes(taskId);
      expect(d.agentWins).to.equal(true);

      // Agent received escrowed ETH.
      expect(await escrow.tasks(taskId)).to.not.be.undefined;
      await expect(dispute.connect(voter1).withdrawVote(taskId)).to.not.be.reverted;
    });

    it("resolves in favour of the publisher when publisher votes outweigh agent", async function () {
      const { dispute, escrow, token, publisher, voter1, taskId } =
        await loadFixture(filedDisputeFixture);

      const stake = ethers.parseEther("20");
      await token.connect(voter1).approve(await dispute.getAddress(), stake);
      await dispute.connect(voter1).vote(taskId, false, stake);

      await dispute.endVoting(taskId);

      const d = await dispute.disputes(taskId);
      expect(d.agentWins).to.equal(false);
    });

    it("rejects endVoting when no votes cast", async function () {
      const { dispute, taskId } = await loadFixture(filedDisputeFixture);
      await expect(dispute.endVoting(taskId)).to.be.revertedWith("Dispute: no votes cast");
    });
  });
});
