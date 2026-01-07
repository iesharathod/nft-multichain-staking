# 🎨 QNFT Marketplace

A full-stack, multi-chain NFT marketplace with staking capabilities built on Next.js, supporting both EVM (Ethereum/Sepolia) and Solana networks.

## ✨ Features

### 🛒 NFT Marketplace
- **Mint NFTs**: Create and mint your own NFTs with metadata stored on IPFS
- **List NFTs**: List your NFTs for sale on the marketplace
- **Buy NFTs**: Purchase NFTs from other creators
- **Sell NFTs**: Manage your NFT sales and listings
- **Creator Profiles**: View and manage your NFT collection
- **Order History**: Track your purchase and sales history

### 🔒 Multi-Chain NFT Staking
- **EVM Staking**: Stake NFTs on Ethereum-compatible chains (Sepolia testnet)
  - Connect with MetaMask
  - Stake/unstake NFTs
  - Earn ERC-20 reward tokens
  - View staking statistics and rewards
- **Solana Staking**: Stake NFTs on Solana network
  - Connect with Phantom wallet
  - Stake/unstake Solana NFTs
  - Track staking rewards
- **Unified Dashboard**: Manage both EVM and Solana staking from a single interface

## 🛠️ Tech Stack

### Frontend
| Package | Purpose |
|---------|---------|
| [Next.js](https://nextjs.org/) | React framework for production |
| [React](https://reactjs.org/) | UI library |
| [Redux Toolkit](https://redux-toolkit.js.org/) | State management |
| [TypeScript](https://www.typescriptlang.org/) | Type safety |
| [Wagmi](https://wagmi.sh/) | React hooks for Ethereum |
| [RainbowKit](https://www.rainbowkit.com/) | Wallet connection UI |
| [Viem](https://viem.sh/) | TypeScript interface for Ethereum |

### Blockchain & Web3
| Package | Purpose |
|---------|---------|
| [Hardhat](https://hardhat.org/) | Ethereum development environment |
| [Ethers.js](https://docs.ethers.io/v5/) | Ethereum library |
| [OpenZeppelin Contracts](https://www.openzeppelin.com/contracts) | Secure smart contract library |
| [@solana/web3.js](https://solana-labs.github.io/solana-web3.js/) | Solana JavaScript API |
| [@solana/wallet-adapter](https://github.com/solana-labs/wallet-adapter) | Solana wallet integration |

### Storage & APIs
| Package | Purpose |
|---------|---------|
| [IPFS HTTP Client](https://www.npmjs.com/package/ipfs-http-client) | Decentralized storage for NFT metadata |
| [Axios](https://axios-http.com/) | HTTP client |

### Testing & Development
| Package | Purpose |
|---------|---------|
| [Chai](https://www.chaijs.com/) | Testing framework |
| [Waffle](https://getwaffle.io/) | Smart contract testing |
| [ESLint](https://eslint.org/) | Code linting |

### UI/UX
| Package | Purpose |
|---------|---------|
| [React Toastify](https://fkhadra.github.io/react-toastify/) | Toast notifications |

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v14 or higher)
- **npm** or **yarn**
- **MetaMask** browser extension (for EVM wallet)
- **Phantom** browser extension (for Solana wallet)
- **Git**

## 🚀 Getting Started

### 1. Clone the Repository
```bash
git clone <repository-url>
cd QNFT_marketplace-main
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration

Create a `.env` file in the root directory with the following variables:

```env
# Blockchain Network Configuration
RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_PROJECT_ID
PRIVATE_KEY=your_wallet_private_key_here

# IPFS Configuration (if using custom IPFS node)
NEXT_PUBLIC_IPFS_PROJECT_ID=your_ipfs_project_id
NEXT_PUBLIC_IPFS_PROJECT_SECRET=your_ipfs_project_secret

# Contract Addresses (will be populated after deployment)
NEXT_PUBLIC_NFT_ADDRESS=deployed_nft_contract_address
NEXT_PUBLIC_MARKET_ADDRESS=deployed_market_contract_address
NEXT_PUBLIC_STAKING_ADDRESS=deployed_staking_contract_address
NEXT_PUBLIC_REWARD_TOKEN_ADDRESS=deployed_reward_token_address

# Solana Configuration
NEXT_PUBLIC_SOLANA_NETWORK=devnet
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.devnet.solana.com
```

> ⚠️ **Security Warning**: Never commit your `.env` file or share your private keys!

### 4. Compile Smart Contracts
```bash
npx hardhat compile
```

### 5. Run Tests
```bash
npx hardhat test
```

## 📦 Smart Contracts

The project includes four main smart contracts:

### 1. **NFT.sol**
ERC-721 token contract for creating NFTs
- Minting functionality
- Token URI management
- OpenZeppelin ERC-721 implementation

### 2. **NFTMarket.sol**
Marketplace contract for buying and selling NFTs
- List NFTs for sale
- Purchase NFTs
- Transfer ownership
- Marketplace fees

### 3. **NFTStaking.sol**
Staking contract for NFT holders
- Stake/unstake NFTs
- Reward calculation
- Time-based rewards
- Emergency withdrawal

### 4. **RewardToken.sol**
ERC-20 token for staking rewards
- Mintable reward tokens
- Distribution to stakers

## 🔧 Deployment

### Local Development (Hardhat Network)

1. **Start Local Hardhat Node**
```bash
npx hardhat node
```

2. **Deploy Contracts to Local Network**
```bash
npx hardhat run scripts/deploy.js --network localhost
```

3. **Deploy All Contracts (Marketplace + Staking)**
```bash
npx hardhat run scripts/deploy_all.js --network localhost
```

### Testnet Deployment (Sepolia)

1. **Ensure you have Sepolia ETH** in your wallet (get from [Sepolia Faucet](https://sepoliafaucet.com/))

2. **Deploy to Sepolia**
```bash
npx hardhat run scripts/deploy_all.js --network sepolia
```

3. **Deploy Only Staking Contracts**
```bash
npx hardhat run scripts/deploy_staking.js --network sepolia
```

4. **Mint NFTs for Testing Staking**
```bash
npx hardhat run scripts/mint_for_staking.js --network sepolia
```

### Update Contract Addresses

After deployment, update your `.env` file with the deployed contract addresses shown in the console output.

## 🏃 Running the Application

### Development Mode
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

### Production Build
```bash
npm run build
npm start
```

## 📁 Project Structure

```
QNFT_marketplace-main/
├── components/          # React components
│   ├── Card.tsx        # NFT card component
│   ├── NavBar.tsx      # Navigation bar
│   ├── Spinner.tsx     # Loading spinner
│   ├── StakingDashboard.js  # Staking interface
│   └── SolanaWalletProvider.js  # Solana wallet provider
├── contracts/          # Solidity smart contracts
│   ├── NFT.sol
│   ├── NFTMarket.sol
│   ├── NFTStaking.sol
│   └── RewardToken.sol
├── pages/              # Next.js pages
│   ├── _app.tsx       # App wrapper
│   ├── _document.tsx  # Document wrapper
│   ├── index.tsx      # Home/marketplace page
│   ├── mint.tsx       # NFT minting page
│   ├── creator-profile.tsx  # User profile
│   ├── my-orders.tsx  # Order history
│   ├── staking.js     # Staking page
│   └── api/           # API routes
├── redux/              # Redux state management
├── scripts/            # Deployment scripts
│   ├── deploy.js
│   ├── deploy_all.js
│   ├── deploy_staking.js
│   └── mint_for_staking.js
├── styles/             # CSS styles
├── helpers/            # Utility functions
├── config/             # Configuration files
├── test/               # Smart contract tests
├── hardhat.config.js   # Hardhat configuration
├── next.config.js      # Next.js configuration
├── package.json        # Dependencies
└── tsconfig.json       # TypeScript configuration
```

## 🎮 Usage Guide

### Connecting Wallets

#### EVM Wallet (MetaMask)
1. Click "Connect Wallet" in the navigation bar
2. Select MetaMask from the wallet options
3. Approve the connection in MetaMask
4. Ensure you're on the correct network (Sepolia for testnet)

#### Solana Wallet (Phantom)
1. Navigate to the Staking page
2. Click "Connect Phantom Wallet"
3. Approve the connection in Phantom
4. Ensure you're on the correct network (Devnet for testing)

### Minting NFTs
1. Navigate to the "Mint" page
2. Upload your NFT image
3. Fill in metadata (name, description, price)
4. Click "Mint NFT"
5. Approve the transaction in your wallet
6. Wait for confirmation

### Buying NFTs
1. Browse the marketplace on the home page
2. Click on an NFT card to view details
3. Click "Buy NFT"
4. Approve the transaction in your wallet
5. NFT will be transferred to your wallet

### Staking NFTs

#### EVM Staking
1. Navigate to the Staking page
2. Ensure you have NFTs in your wallet
3. Click "Approve" to allow the staking contract to access your NFTs
4. Select NFTs to stake
5. Click "Stake NFT"
6. View your staked NFTs and rewards in the dashboard
7. Claim rewards or unstake at any time

#### Solana Staking
1. Connect your Phantom wallet
2. Switch to the Solana tab in the staking dashboard
3. Select NFTs to stake
4. Approve the transaction
5. Monitor rewards and unstake when desired

## 🧪 Testing

### Run All Tests
```bash
npx hardhat test
```

### Run Specific Test File
```bash
npx hardhat test test/NFTMarket.test.js
```

### Test Coverage
```bash
npx hardhat coverage
```

## 🔍 Hardhat Commands

```bash
# Show available accounts
npx hardhat accounts

# Compile contracts
npx hardhat compile

# Clean artifacts
npx hardhat clean

# Run tests
npx hardhat test

# Start local node
npx hardhat node

# Deploy to network
npx hardhat run scripts/deploy.js --network <network-name>

# Get help
npx hardhat help
```

## 🌐 Network Configuration

### Supported Networks
- **Hardhat** (local development): Chain ID 31337
- **Sepolia** (testnet): Chain ID 11155111
- **Solana Devnet** (testnet)

### Adding Networks to MetaMask

**Sepolia Testnet:**
- Network Name: Sepolia
- RPC URL: https://sepolia.infura.io/v3/YOUR_PROJECT_ID
- Chain ID: 11155111
- Currency Symbol: ETH
- Block Explorer: https://sepolia.etherscan.io

## 🐛 Troubleshooting

### Common Issues

**Issue: "Insufficient funds for gas"**
- Solution: Ensure you have enough ETH in your wallet for gas fees. Get testnet ETH from a faucet.

**Issue: "Transaction failed"**
- Solution: Check that you've approved the contract to spend your tokens/NFTs. Increase gas limit if needed.

**Issue: "Contract not deployed"**
- Solution: Verify contract addresses in `.env` file match deployed contracts. Redeploy if necessary.

**Issue: "IPFS upload failed"**
- Solution: Check your IPFS configuration. Consider using Pinata or Infura IPFS services.

**Issue: "Wallet not connecting"**
- Solution: Ensure MetaMask/Phantom is installed and unlocked. Check that you're on the correct network.

**Issue: "NFTs not showing in profile"**
- Solution: Wait for blockchain confirmation. Refresh the page. Check that the NFT was minted to your address.

### MetaMask Configuration
1. Import a Hardhat account for local testing
2. Add Sepolia network for testnet deployment
3. Ensure you have test ETH from a faucet

## 📚 Resources

- [ERC-721 Token Standard](https://github.com/OpenZeppelin/openzeppelin-contracts/tree/master/contracts/token/ERC721)
- [Ethers.js Documentation](https://docs.ethers.io/v5/)
- [Hardhat Documentation](https://hardhat.org/getting-started/)
- [Next.js Documentation](https://nextjs.org/docs)
- [IPFS Documentation](https://docs.ipfs.io/)
- [Solana Documentation](https://docs.solana.com/)
- [Wagmi Documentation](https://wagmi.sh/)

## 🤝 Contributing

Contributions are welcome! Please follow these steps:
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- OpenZeppelin for secure smart contract libraries
- Hardhat team for the excellent development environment
- Next.js team for the amazing React framework
- IPFS for decentralized storage
- Solana and Ethereum communities

## 📞 Support

For questions and support, please open an issue in the GitHub repository.

---

