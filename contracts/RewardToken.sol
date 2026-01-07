// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract RewardToken is ERC20, Ownable {
    constructor() ERC20("Staking Reward", "SRWD") {
        // Initial mint to deployer if needed, or leave empty
    }

    // Allow the staking contract to mint rewards
    function mint(address to, uint256 amount) external onlyOwner {
        _mint(to, amount);
    }
}
