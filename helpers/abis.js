export const STAKING_ABI = [
    "function stake(uint256 tokenId) external",
    "function unstake(uint256 tokenId) external",
    "function claimRewards() external",
    "function getPendingRewards(address user) external view returns (uint256)",
    "function getStakedTokens(address user) external view returns (uint256[])",
    "event Staked(address indexed user, uint256 tokenId)",
    "event Unstaked(address indexed user, uint256 tokenId)",
    "event RewardsClaimed(address indexed user, uint256 amount)"
];

export const NFT_ABI = [
    "function approve(address to, uint256 tokenId) public",
    "function setApprovalForAll(address operator, bool _approved) public",
    "function isApprovedForAll(address owner, address operator) public view returns (bool)",
    "function ownerOf(uint256 tokenId) public view returns (address)",
    "function safeTransferFrom(address from, address to, uint256 tokenId) public"
];

export const REWARD_TOKEN_ABI = [
    "function balanceOf(address account) external view returns (uint256)",
    "function decimals() external view returns (uint8)"
];
