import { createAsyncThunk } from '@reduxjs/toolkit';
import { setWeb3Connection } from './slices/web3Slice';
import { setMarketplaceContract } from './slices/nftMarketPlace';
import { setNFTContract } from './slices/nftSlice';
import { loadWeb3 } from './interactions';
import { loadContracts } from './interactions';
import { unsoldNFTLoaded } from './actions';
export const initializeBlockchain = createAsyncThunk(
  'blockchain/initialize',
  async (_, { dispatch }) => {
    try {
      // Load Web3
      const provider = await loadWeb3();
      dispatch(setWeb3Connection(provider));

      // Load Contracts
      const { marketplace, nft } = await loadContracts(provider);
      dispatch(setMarketplaceContract(marketplace));
      dispatch(setNFTContract(nft));

      // Load NFTs
      const unsoldNFTs = await loadUnsoldNFT(provider, marketplace, nft);
      return unsoldNFTs;
    } catch (error) {
      throw error;
    }
  }
);