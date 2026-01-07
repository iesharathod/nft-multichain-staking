import React from 'react';
import { SolanaWalletProvider } from '../components/SolanaWalletProvider';
import StakingDashboard from '../components/StakingDashboard';
import dynamic from 'next/dynamic';

// Wallet Adapter UI must be imported client-side only usually, or handled carefully. 
// Next.js dynamic import might be safer for the Provider if it uses window.
const Dashboard = dynamic(() => Promise.resolve(StakingDashboard), { ssr: false });
const Provider = dynamic(() => Promise.resolve(SolanaWalletProvider), { ssr: false });

export default function StakingPage() {
    return (
        <Provider>
            <Dashboard />
        </Provider>
    );
}
