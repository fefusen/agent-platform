const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);

  const AgentToken = await hre.ethers.getContractFactory("AgentToken");
  const token = await AgentToken.deploy(deployer.address);
  await token.waitForDeployment();
  console.log("AgentToken deployed to:", await token.getAddress());

  const Escrow = await hre.ethers.getContractFactory("Escrow");
  const escrow = await Escrow.deploy(deployer.address);
  await escrow.waitForDeployment();
  console.log("Escrow deployed to:", await escrow.getAddress());

  const Staking = await hre.ethers.getContractFactory("Staking");
  const staking = await Staking.deploy(deployer.address, await token.getAddress());
  await staking.waitForDeployment();
  console.log("Staking deployed to:", await staking.getAddress());

  const depositAmount = hre.ethers.parseEther("100");
  const Dispute = await hre.ethers.getContractFactory("Dispute");
  const dispute = await Dispute.deploy(
    deployer.address,
    await token.getAddress(),
    await escrow.getAddress(),
    depositAmount,
  );
  await dispute.waitForDeployment();
  console.log("Dispute deployed to:", await dispute.getAddress());

  await escrow.setDisputeContract(await dispute.getAddress());
  console.log("Dispute contract linked to Escrow.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
