// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";

/// @title Staking
/// @notice Stake AgentToken to earn a fixed 5% APY, paid from a reward pool funded by the owner.
/// @dev Simple interest, accrued per second. Rewards are capped by the reward pool balance.
contract Staking is Ownable, ReentrancyGuard {
    uint256 public constant APY = 5; // 5%
    uint256 public constant YEAR = 365 days;
    uint256 public constant HUNDRED = 100;

    IERC20 public token;
    uint256 public rewardPool;
    uint256 public totalStaked;

    struct StakeInfo {
        uint256 amount;
        uint256 rewardDebt; // accrued, not yet claimed
        uint256 lastUpdate;
    }

    mapping(address => StakeInfo) public stakes;

    event Staked(address indexed user, uint256 amount);
    event Unstaked(address indexed user, uint256 amount);
    event RewardsClaimed(address indexed user, uint256 amount);
    event RewardPoolFunded(address indexed funder, uint256 amount);

    constructor(address initialOwner, address _token) Ownable(initialOwner) {
        token = IERC20(_token);
    }

    /// @notice Fund the reward pool. Anyone can contribute.
    function fundRewardPool(uint256 amount) external {
        token.transferFrom(msg.sender, address(this), amount);
        rewardPool += amount;
        emit RewardPoolFunded(msg.sender, amount);
    }

    /// @notice Pending rewards for a user (not yet claimed).
    function earned(address user) public view returns (uint256) {
        StakeInfo storage s = stakes[user];
        if (s.amount == 0) {
            return s.rewardDebt;
        }
        uint256 pending = (s.amount * (block.timestamp - s.lastUpdate) * APY) / (YEAR * HUNDRED);
        return s.rewardDebt + pending;
    }

    /// @notice Stake tokens.
    function stake(uint256 amount) external nonReentrant {
        require(amount > 0, "Staking: amount must be positive");
        _settle(msg.sender);
        token.transferFrom(msg.sender, address(this), amount);
        stakes[msg.sender].amount += amount;
        totalStaked += amount;
        emit Staked(msg.sender, amount);
    }

    /// @notice Unstake tokens (rewards stay pending until claimed).
    function unstake(uint256 amount) external nonReentrant {
        StakeInfo storage s = stakes[msg.sender];
        require(amount > 0, "Staking: amount must be positive");
        require(s.amount >= amount, "Staking: insufficient balance");
        _settle(msg.sender);
        s.amount -= amount;
        totalStaked -= amount;
        token.transfer(msg.sender, amount);
        emit Unstaked(msg.sender, amount);
    }

    /// @notice Claim accrued rewards.
    function claimRewards() external nonReentrant {
        _settle(msg.sender);
        uint256 reward = stakes[msg.sender].rewardDebt;
        require(reward > 0, "Staking: no rewards to claim");
        require(reward <= rewardPool, "Staking: reward pool insufficient");
        stakes[msg.sender].rewardDebt = 0;
        rewardPool -= reward;
        token.transfer(msg.sender, reward);
        emit RewardsClaimed(msg.sender, reward);
    }

    /// @notice Accrue rewards for a user up to the current block.
    function _settle(address user) internal {
        StakeInfo storage s = stakes[user];
        if (s.amount > 0) {
            uint256 pending = (s.amount * (block.timestamp - s.lastUpdate) * APY) /
                (YEAR * HUNDRED);
            s.rewardDebt += pending;
        }
        s.lastUpdate = block.timestamp;
    }
}
