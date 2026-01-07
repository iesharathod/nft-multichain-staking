const hre = require("hardhat");

async function main() {
    const [deployer] = await hre.ethers.getSigners();
    console.log("Deploying contracts with the account:", deployer.address);

    // 1. Deploy Reward Token
    const RewardToken = await hre.ethers.getContractFactory("RewardToken");
    const rewardToken = await RewardToken.deploy();
    await rewardToken.deployed();
    console.log("RewardToken deployed to:", rewardToken.address);

    // 2. Use existing Marketplace NFT Contract
    // This is the NFT contract where users mint their NFTs
    const MARKETPLACE_NFT_ADDRESS = "0x92f6537e3aE87B051d80253a252A10e28AAE3252";
    console.log("Using existing NFT contract:", MARKETPLACE_NFT_ADDRESS);

    // 3. Deploy Staking Contract
    const NFTStaking = await hre.ethers.getContractFactory("NFTStaking");
    const staking = await NFTStaking.deploy(MARKETPLACE_NFT_ADDRESS, rewardToken.address);
    await staking.deployed();
    console.log("NFTStaking deployed to:", staking.address);

    // 4. Transfer Ownership of RewardToken to Staking Contract
    // This allows the Staking contract to mint rewards
    await rewardToken.transferOwnership(staking.address);
    console.log("RewardToken ownership transferred to NFTStaking");

    // Save config for frontend
    const fs = require('fs');
    const contractsDir = __dirname + "/../config";
    if (!fs.existsSync(contractsDir)) {
        fs.mkdirSync(contractsDir);
    }

    const configPath = contractsDir + "/staking-config.json";
    const config = {
        rewardToken: rewardToken.address,
        nftCollection: MARKETPLACE_NFT_ADDRESS,
        nftStaking: staking.address
    };

    fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
    console.log("Configuration saved to config/staking-config.json");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
