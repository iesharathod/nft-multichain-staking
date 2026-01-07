const hre = require("hardhat");
const fs = require('fs');

async function main() {
    console.log("Starting full deployment on network:", hre.network.name);

    const [deployer] = await ethers.getSigners();
    console.log("Deploying contracts with the account:", deployer.address);

    // 1. Deploy NFT Market
    const NFTMarket = await hre.ethers.getContractFactory("NFTMarket");
    const nftMarket = await NFTMarket.deploy();
    await nftMarket.deployed();
    console.log("NFTMarket deployed to:", nftMarket.address);

    // 2. Deploy NFT (Collection)
    const NFT = await hre.ethers.getContractFactory("NFT");
    const nft = await NFT.deploy(nftMarket.address);
    await nft.deployed();
    console.log("NFT deployed to:", nft.address);

    // 3. Deploy Reward Token (SRWD)
    const RewardToken = await hre.ethers.getContractFactory("RewardToken");
    const rewardToken = await RewardToken.deploy();
    await rewardToken.deployed();
    console.log("RewardToken deployed to:", rewardToken.address);

    // 4. Deploy NFT Staking
    // Note: The NFTStaking constructor takes (NFTCollection, RewardToken)
    // We can use the 'nft' address we just deployed as the collection to stake
    const NFTStaking = await hre.ethers.getContractFactory("NFTStaking");
    const nftStaking = await NFTStaking.deploy(nft.address, rewardToken.address);
    await nftStaking.deployed();
    console.log("NFTStaking deployed to:", nftStaking.address);

    // 5. Setup Permissions: Transfer RewardToken ownership to Staking Contract
    // This allows the Staking contract to mint rewards
    await rewardToken.transferOwnership(nftStaking.address);
    console.log("Transferred RewardToken ownership to NFTStaking");

    // 6. Save Config
    const config = {
        nftMarket: nftMarket.address,
        nftCollection: nft.address,
        rewardToken: rewardToken.address,
        nftStaking: nftStaking.address
    };

    fs.writeFileSync('./config/contract-addresses.json', JSON.stringify(config, null, 2));
    console.log("Addresses saved to config/contract-addresses.json");

    // 7. Update next.config.js checks (Manual replacement suggestion will be needed or we automate it later)
    // We will ask the agent to update next.config.js with these values.
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
