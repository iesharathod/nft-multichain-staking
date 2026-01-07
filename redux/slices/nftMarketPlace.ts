import { createSlice } from '@reduxjs/toolkit';

// Define the shape of an NFT
interface NFT {
  token: string;
  // Add other NFT properties as needed
}

// Define the shape of your state
interface NFTMarketplaceState {
  contract: any | null; // Replace 'any' with your contract type
  mintedNFT: NFT[];
  ownedNFT: NFT[];
  unsoldNFT: NFT[];
}

const initialState: NFTMarketplaceState = {
  contract: null,
  mintedNFT: [],
  ownedNFT: [],
  unsoldNFT: []
};

const nftMarketplaceSlice = createSlice({
  name: 'nftMarketplace',
  initialState,
  reducers: {
    setMarketplaceContract: (state, action) => {
      state.contract = action.payload;
    },
    setMintedNFT: (state, action) => {
      state.mintedNFT = action.payload;
    },
    setOwnedNFT: (state, action) => {
      state.ownedNFT = action.payload;
    },
    setUnsoldNFT: (state, action) => {
      state.unsoldNFT = action.payload;
    },
    addMintedNFT: (state, action) => {
      state.unsoldNFT.push(action.payload);
    },
    removeNFTAfterPurchase: (state, action) => {
      state.unsoldNFT = state.unsoldNFT.filter(
        (data) => data.token !== action.payload
      );
    }
  }
});

export const {
  setMarketplaceContract,
  setMintedNFT,
  setOwnedNFT,
  setUnsoldNFT,
  addMintedNFT,
  removeNFTAfterPurchase
} = nftMarketplaceSlice.actions;

export default nftMarketplaceSlice.reducer;