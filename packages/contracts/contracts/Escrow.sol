// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/// @title Escrow
/// @notice Holds task payment (native ETH) in escrow until completion or dispute resolution.
/// @dev The platform (owner) assigns agents and settles tasks. The Dispute contract can
///      mark a task as disputed and resolve it after arbitration.
contract Escrow is Ownable, ReentrancyGuard {
    enum Status {
        None,
        Created,
        Completed,
        Refunded,
        Disputed
    }

    struct Task {
        address publisher;
        address agent;
        uint256 amount;
        Status status;
    }

    mapping(uint256 => Task) public tasks;
    address public disputeContract;

    event TaskCreated(
        uint256 indexed taskId,
        address indexed publisher,
        address indexed agent,
        uint256 amount
    );
    event TaskCompleted(uint256 indexed taskId, address indexed agent, uint256 amount);
    event TaskRefunded(uint256 indexed taskId, address indexed publisher, uint256 amount);
    event TaskDisputed(uint256 indexed taskId);
    event TaskResolved(uint256 indexed taskId, bool agentWins, uint256 amount);

    constructor(address initialOwner) Ownable(initialOwner) {}

    modifier onlyOwnerOrDispute() {
        require(
            msg.sender == owner() || msg.sender == disputeContract,
            "Escrow: caller is not owner or dispute"
        );
        _;
    }

    /// @notice Link the Dispute contract. Only owner.
    function setDisputeContract(address _disputeContract) external onlyOwner {
        disputeContract = _disputeContract;
    }

    /// @notice Publish a task and deposit the payment. Anyone can call.
    function createTask(uint256 taskId, address agent) external payable nonReentrant {
        require(msg.value > 0, "Escrow: value must be positive");
        require(tasks[taskId].status == Status.None, "Escrow: task already exists");
        tasks[taskId] = Task({
            publisher: msg.sender,
            agent: agent,
            amount: msg.value,
            status: Status.Created
        });
        emit TaskCreated(taskId, msg.sender, agent, msg.value);
    }

    /// @notice Release funds to the assigned agent. Only platform owner.
    function completeTask(uint256 taskId) external onlyOwner nonReentrant {
        Task storage t = tasks[taskId];
        require(t.status == Status.Created, "Escrow: task not in created state");
        t.status = Status.Completed;
        _send(t.agent, t.amount);
        emit TaskCompleted(taskId, t.agent, t.amount);
    }

    /// @notice Refund the publisher (e.g. task cancelled). Only platform owner.
    function refundTask(uint256 taskId) external onlyOwner nonReentrant {
        Task storage t = tasks[taskId];
        require(t.status == Status.Created, "Escrow: task not in created state");
        t.status = Status.Refunded;
        _send(t.publisher, t.amount);
        emit TaskRefunded(taskId, t.publisher, t.amount);
    }

    /// @notice Mark a task as disputed. Callable by owner or the Dispute contract.
    function markDisputed(uint256 taskId) external onlyOwnerOrDispute {
        Task storage t = tasks[taskId];
        require(t.status == Status.Created, "Escrow: task not in created state");
        t.status = Status.Disputed;
        emit TaskDisputed(taskId);
    }

    /// @notice Resolve a disputed task, paying the winner. Callable by owner or Dispute contract.
    function resolveDispute(uint256 taskId, bool agentWins) external onlyOwnerOrDispute nonReentrant {
        Task storage t = tasks[taskId];
        require(t.status == Status.Disputed, "Escrow: task not in disputed state");
        t.status = Status.Completed;
        address payee = agentWins ? t.agent : t.publisher;
        _send(payee, t.amount);
        emit TaskResolved(taskId, agentWins, t.amount);
    }

    function _send(address to, uint256 amount) internal {
        (bool ok, ) = to.call{value: amount}("");
        require(ok, "Escrow: transfer failed");
    }
}
