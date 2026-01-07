import { createSlice } from '@reduxjs/toolkit';

const nftSlice = createSlice({
  name: 'nft',
  initialState: {},
  reducers: {
    setNFTContract: (state, action) => {
      state.contract = action.payload;
    }
  }
});

export const { setNFTContract } = nftSlice.actions;
export default nftSlice.reducer;