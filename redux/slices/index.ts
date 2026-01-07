import { combineReducers } from '@reduxjs/toolkit';
import web3Reducer from './web3Slice';
import nftReducer from './nftSlice';
import nftMarketplaceReducer from './nftMarketPlace';

export const rootReducer = combineReducers({
  web3: web3Reducer,
  nft: nftReducer,
  nftMarketplace: nftMarketplaceReducer
});

export type RootState = ReturnType<typeof rootReducer>;