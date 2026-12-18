// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

/// @title AgentToken
/// @notice Platform token (ERC20) used for dispute deposits, vote staking and rewards.
contract AgentToken is ERC20, Ownable {
    constructor(address initialOwner) ERC20("Agent Token", "AGT") Ownable(initialOwner) {}

    /// @notice Mint new tokens. Only the platform owner can mint (rewards, incentives).
    function mint(address to, uint256 amount) external onlyOwner {
        _mint(to, amount);
    }
}
