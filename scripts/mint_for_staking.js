const hre = require("hardhat");

async function main() {
    const [deployer] = await hre.ethers.getSigners();
    console.log("Minting NFT with account:", deployer.address);

    // Use the existing marketplace NFT contract
    const NFT_ADDRESS = "0x92f6537e3aE87B051d80253a252A10e28AAE3252";
    const MARKETPLACE_ADDRESS = "0xdc6Be7Ac8Ae95cD55Af0F90744d51867e23273Ed";

    const NFT = await hre.ethers.getContractFactory("NFT");
    const nft = NFT.attach(NFT_ADDRESS);

    // Mint directly to your wallet (not through marketplace)
    // safeMint(uri, marketPlaceAddress, creator)
    const metadataUri = "http://localhost:3000/placeholder.json";

    const tx = await nft.safeMint(metadataUri, MARKETPLACE_ADDRESS, deployer.address);
    const receipt = await tx.wait();

    // Get the token ID from the event
    const transferEvent = receipt.events.find(e => e.event === 'Transfer');
    const tokenId = transferEvent.args.tokenId.toString();

    console.log(`✅ NFT minted successfully!`);
    console.log(`Token ID: ${tokenId}`);
    console.log(`Owner: ${deployer.address}`);
    console.log(`\nYou can now stake this NFT using Token ID: ${tokenId}`);
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
