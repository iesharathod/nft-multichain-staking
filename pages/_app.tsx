import '../styles/globals.css';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import store from '../redux/store';
import { Provider, useDispatch } from 'react-redux';
import { useEffect } from 'react';
import type { AppProps } from 'next/app';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { WagmiProvider } from 'wagmi';
import { RainbowKitProvider } from '@rainbow-me/rainbowkit';
import config from "../config";
import { loadWeb3, loadContracts, loadUnsoldNFT } from '../redux/interactions';
import { useAppDispatch } from '../redux/hooks';

const queryClient = new QueryClient();

function BlockchainLoader() {
  const dispatch = useAppDispatch();
  

  return null; // This component doesn't render anything visible
}

function MyApp({ Component, pageProps }: AppProps) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider>
          <Provider store={store}>
            <BlockchainLoader /> {/* This ensures the dispatch logic is inside the provider */}
            <ToastContainer />
            <Component {...pageProps} />
          </Provider>
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}

export default MyApp;
