/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    NFT_MARKET_CONTRACT_ADDRESS: "0x770fA3FBE1af3B4675611C1dAC2CeB6C64A877fb",
    NFT_CONTRACT_ADDRESS: "0x21f9669CE0705Dfd91ac653749ef0ED4d9E3C912",
    CHAIN_ID: 11155111
  },
  reactStrictMode: true,
  images: {
    domains: ['ipfs.infura.io'],
  },
  webpack: (config, { isServer }) => {
    // Forcefully ignore @base-org/account to avoid import assertion errors
    config.resolve.alias = {
      ...config.resolve.alias,
      '@base-org/account': false,
    };

    return config;
  },
}

module.exports = nextConfig
