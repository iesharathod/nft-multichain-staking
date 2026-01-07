import { configureStore } from '@reduxjs/toolkit';
import { rootReducer } from './slices';

const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [
          'web3/setWeb3Connection',
          'nft/setNFTContract',
          'nftMarketplace/setMarketplaceContract'
        ],
        ignoredPaths: ['web3.connection', 'nft.contract', 'nftMarketplace.contract'],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;