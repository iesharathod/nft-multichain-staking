// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/token/ERC721/utils/ERC721Holder.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "./RewardToken.sol";

contract NFTStaking is ERC721Holder, Ownable, ReentrancyGuard {
    IERC721 public nftCollection;
    RewardToken public rewardToken;

    // 0.01 tokens per second per NFT (1e16 wei)
    uint256 public constant REWARD_PER_SEC = 1e16; 

    struct Staker {
        uint256[] stakedTokenIds;
        mapping(uint256 => uint256) tokenIndex; // track index in array for O(1) removal
        uint256 lastClaimTimestamp;
        uint256 pendingRewards;
    }

    mapping(address => Staker) public stakers;
    mapping(uint256 => address) public tokenOwner;

    event Staked(address indexed user, uint256 tokenId);
    event Unstaked(address indexed user, uint256 tokenId);
    event RewardsClaimed(address indexed user, uint256 amount);

    constructor(address _nftCollection, address _rewardToken) {
        nftCollection = IERC721(_nftCollection);
        rewardToken = RewardToken(_rewardToken);
    }

    function stake(uint256 tokenId) external nonReentrant {
        _updateRewards(msg.sender);

        nftCollection.safeTransferFrom(msg.sender, address(this), tokenId);

        Staker storage staker = stakers[msg.sender];
        staker.stakedTokenIds.push(tokenId);
        staker.tokenIndex[tokenId] = staker.stakedTokenIds.length - 1;
        
        tokenOwner[tokenId] = msg.sender;

        emit Staked(msg.sender, tokenId);
    }

    function unstake(uint256 tokenId) external nonReentrant {
        require(tokenOwner[tokenId] == msg.sender, "Not token owner");
        
        _updateRewards(msg.sender);

        nftCollection.safeTransferFrom(address(this), msg.sender, tokenId);

        Staker storage staker = stakers[msg.sender];
        uint256 lastTokenId = staker.stakedTokenIds[staker.stakedTokenIds.length - 1];
        uint256 index = staker.tokenIndex[tokenId];

        staker.stakedTokenIds[index] = lastTokenId;
        staker.tokenIndex[lastTokenId] = index;
        staker.stakedTokenIds.pop();
        delete staker.tokenIndex[tokenId];
        
        delete tokenOwner[tokenId];

        emit Unstaked(msg.sender, tokenId);
    }

    function claimRewards() external nonReentrant {
        _updateRewards(msg.sender);

        uint256 rewards = stakers[msg.sender].pendingRewards;
        require(rewards > 0, "No rewards to claim");

        stakers[msg.sender].pendingRewards = 0;
        rewardToken.mint(msg.sender, rewards);

        emit RewardsClaimed(msg.sender, rewards);
    }

    function getPendingRewards(address user) public view returns (uint256) {
        Staker storage staker = stakers[user];
        uint256 stakedCount = staker.stakedTokenIds.length;
        
        uint256 newRewards = 0;
        if (stakedCount > 0) {
            uint256 timeElapsed = block.timestamp - staker.lastClaimTimestamp;
            newRewards = timeElapsed * stakedCount * REWARD_PER_SEC;
        }

        return staker.pendingRewards + newRewards;
    }

    function getStakedTokens(address user) external view returns (uint256[] memory) {
        return stakers[user].stakedTokenIds;
    }

    function _updateRewards(address user) internal {
        Staker storage staker = stakers[user];
        
        uint256 rewards = getPendingRewards(user);
        
        staker.pendingRewards = rewards;
        staker.lastClaimTimestamp = block.timestamp;
    }
}
