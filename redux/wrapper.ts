// src/store/wrapper.ts
import { createWrapper, HYDRATE } from 'next-redux-wrapper';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer } from './slices';

const makeStore = () => 
  configureStore({
    reducer: {
      ...rootReducer,
      // Special reducer for the HYDRATE action
      hydrate: (state = {}, action) => {
        if (action.type === HYDRATE) {
          return {
            ...state,
            ...action.payload,
          };
        }
        return state;
      },
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: {
          ignoredActions: [HYDRATE, 'web3/setWeb3Connection', 'nft/setNFTContract', 'nftMarketplace/setMarketplaceContract'],
          ignoredPaths: ['web3.connection', 'nft.contract', 'nftMarketplace.contract'],
        },
      }),
    devTools: process.env.NODE_ENV !== 'production',
  });

export const wrapper = createWrapper(makeStore, { debug: process.env.NODE_ENV !== 'production' });