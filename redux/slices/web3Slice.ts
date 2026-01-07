import { createSlice } from '@reduxjs/toolkit';

interface Web3State {
  connection: any | null;  // Replace 'any' with your actual provider type
  account: string | null;
}

const initialState: Web3State = {
  connection: null,
  account: null
};

const web3Slice = createSlice({
  name: 'web3',
  initialState,
  reducers: {
    setWeb3Connection: (state, action) => {
      state.connection = action.payload;
    },
    setWalletAddress: (state, action) => {
      state.account = action.payload;
    }
  }
});

export const { setWeb3Connection, setWalletAddress } = web3Slice.actions;
export default web3Slice.reducer;