// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";

interface IEscrow {
    function markDisputed(uint256 taskId) external;
    function resolveDispute(uint256 taskId, bool agentWins) external;
}

/// @title Dispute
/// @notice Arbitration by token-weighted voting. Filing requires a deposit; voters stake tokens.
/// @dev MVP simplification: the filer's deposit is forfeited to the protocol (owner can withdraw).
///      Voters can reclaim their stake after resolution regardless of which side won.
contract Dispute is Ownable, ReentrancyGuard {
    IERC20 public token;
    IEscrow public escrow;
    uint256 public depositAmount;
    uint256 public totalDeposits;

    struct DisputeInfo {
        address filer;
        bool resolved;
        uint256 votesForAgent;
        uint256 votesForPublisher;
        bool agentWins;
    }

    mapping(uint256 => DisputeInfo) public disputes; // keyed by taskId
    mapping(uint256 => mapping(address => uint256)) public votes; // taskId => voter => amount

    event DisputeFiled(uint256 indexed taskId, address indexed filer, uint256 deposit);
    event Voted(uint256 indexed taskId, address indexed voter, uint256 amount, bool forAgent);
    event DisputeResolved(uint256 indexed taskId, bool agentWins);
    event VoteWithdrawn(uint256 indexed taskId, address indexed voter, uint256 amount);

    constructor(
        address initialOwner,
        address _token,
        address _escrow,
        uint256 _depositAmount
    ) Ownable(initialOwner) {
        token = IERC20(_token);
        escrow = IEscrow(_escrow);
        depositAmount = _depositAmount;
    }

    /// @notice File a dispute, paying a deposit in tokens.
    function fileDispute(uint256 taskId) external nonReentrant {
        require(disputes[taskId].filer == address(0), "Dispute: already filed");
        token.transferFrom(msg.sender, address(this), depositAmount);
        disputes[taskId] = DisputeInfo({
            filer: msg.sender,
            resolved: false,
            votesForAgent: 0,
            votesForPublisher: 0,
            agentWins: false
        });
        totalDeposits += depositAmount;
        escrow.markDisputed(taskId);
        emit DisputeFiled(taskId, msg.sender, depositAmount);
    }

    /// @notice Vote by staking tokens. Weighted by the staked amount.
    function vote(uint256 taskId, bool forAgent, uint256 amount) external nonReentrant {
        DisputeInfo storage d = disputes[taskId];
        require(d.filer != address(0), "Dispute: not filed");
        require(!d.resolved, "Dispute: already resolved");
        require(amount > 0, "Dispute: amount must be positive");
        token.transferFrom(msg.sender, address(this), amount);
        votes[taskId][msg.sender] += amount;
        if (forAgent) {
            d.votesForAgent += amount;
        } else {
            d.votesForPublisher += amount;
        }
        emit Voted(taskId, msg.sender, amount, forAgent);
    }

    /// @notice End voting and resolve the underlying escrow task. Majority (by staked amount) wins.
    function endVoting(uint256 taskId) external nonReentrant {
        DisputeInfo storage d = disputes[taskId];
        require(d.filer != address(0), "Dispute: not filed");
        require(!d.resolved, "Dispute: already resolved");
        require(
            d.votesForAgent + d.votesForPublisher > 0,
            "Dispute: no votes cast"
        );
        d.resolved = true;
        d.agentWins = d.votesForAgent > d.votesForPublisher;
        escrow.resolveDispute(taskId, d.agentWins);
        emit DisputeResolved(taskId, d.agentWins);
    }

    /// @notice Voters reclaim their stake after resolution.
    function withdrawVote(uint256 taskId) external nonReentrant {
        require(disputes[taskId].resolved, "Dispute: not resolved");
        uint256 amount = votes[taskId][msg.sender];
        require(amount > 0, "Dispute: no vote to withdraw");
        votes[taskId][msg.sender] = 0;
        token.transfer(msg.sender, amount);
        emit VoteWithdrawn(taskId, msg.sender, amount);
    }

    /// @notice Owner withdraws forfeited deposits (vote stakes are never part of this).
    function withdrawDeposits() external onlyOwner {
        require(totalDeposits > 0, "Dispute: no deposits");
        uint256 amount = totalDeposits;
        totalDeposits = 0;
        token.transfer(owner(), amount);
    }
}
