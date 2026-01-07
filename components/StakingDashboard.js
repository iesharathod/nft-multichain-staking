import React, { useState, useEffect } from 'react';
import styles from '../styles/Staking.module.css';
import { ethers } from 'ethers';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { LAMPORTS_PER_SOL, PublicKey, Transaction, SystemProgram } from '@solana/web3.js';
import axios from 'axios';
import { switchNetwork, getProvider } from '../helpers/network';
import { STAKING_ABI, NFT_ABI, REWARD_TOKEN_ABI } from '../helpers/abis';

// Try to load config, fallback to empty if missing
let CONFIG = {};
try {
    CONFIG = require('../config/staking-config.json');
} catch (e) {
    console.warn("Staking config not found");
}

const EVM_STAKING_ADDRESS = CONFIG.nftStaking || "";
const EVM_NFT_ADDRESS = CONFIG.nftCollection || "";
const EVM_REWARD_TOKEN = CONFIG.rewardToken || "";

export default function StakingDashboard() {
    const [network, setNetwork] = useState('EVM'); // 'EVM' | 'SOLANA'

    // EVM State
    const [evmAccount, setEvmAccount] = useState('');
    const [evmStakedTokens, setEvmStakedTokens] = useState([]);
    const [evmPendingRewards, setEvmPendingRewards] = useState('0');
    const [tokenIdInput, setTokenIdInput] = useState('');
    const [provider, setProvider] = useState(null);
    const [signer, setSigner] = useState(null);
    const [statusMsg, setStatusMsg] = useState('');

    // Solana State
    const { connection } = useConnection();
    const { publicKey, sendTransaction } = useWallet();
    const [solBalance, setSolBalance] = useState(0);
    const [solPendingRewards, setSolPendingRewards] = useState(0);
    const [solStakedBalance, setSolStakedBalance] = useState(0);

    // --- EVM Logic ---
    useEffect(() => {
        const ethProvider = getProvider();
        if (typeof window !== 'undefined' && ethProvider) {
            const p = new ethers.providers.Web3Provider(ethProvider);
            setProvider(p);
            ethProvider.request({ method: 'eth_accounts' })
                .then(accounts => {
                    if (accounts.length > 0) {
                        setEvmAccount(accounts[0]);
                        const s = p.getSigner();
                        setSigner(s);
                    }
                });
        }
    }, []);

    useEffect(() => {
        if (evmAccount && provider && EVM_STAKING_ADDRESS) {
            provider.getNetwork().then(net => {
                if (net.chainId !== 11155111) {
                    setStatusMsg("Wrong Network! Please switch to Sepolia.");
                } else {
                    fetchEvmData();
                    const interval = setInterval(fetchEvmData, 10000);
                    return () => clearInterval(interval);
                }
            });
        }
    }, [evmAccount, provider]);

    async function connectEvm() {
        if (!provider) return;
        try {
            await window.ethereum.request({ method: 'eth_requestAccounts' });
            const s = provider.getSigner();
            setSigner(s);
            const addr = await s.getAddress();
            setEvmAccount(addr);
        } catch (err) {
            console.error(err);
        }
    }

    async function fetchEvmData() {
        if (!EVM_STAKING_ADDRESS || !signer) return;
        try {
            const stakingContract = new ethers.Contract(EVM_STAKING_ADDRESS, STAKING_ABI, provider);

            const staked = await stakingContract.getStakedTokens(evmAccount);
            setEvmStakedTokens(staked.map(t => t.toString()));

            const rewards = await stakingContract.getPendingRewards(evmAccount);
            setEvmPendingRewards(ethers.utils.formatEther(rewards));
        } catch (err) {
            console.error("Error fetching EVM data", err);
        }
    }

    async function handleEvmStake() {
        if (!tokenIdInput || !signer || !EVM_STAKING_ADDRESS) {
            setStatusMsg("Invalid Input or Config");
            return;
        }
        setStatusMsg("Approving...");
        try {
            const nftContract = new ethers.Contract(EVM_NFT_ADDRESS, NFT_ABI, signer);
            const txApprove = await nftContract.approve(EVM_STAKING_ADDRESS, tokenIdInput);
            await txApprove.wait();

            setStatusMsg("Staking...");
            const stakingContract = new ethers.Contract(EVM_STAKING_ADDRESS, STAKING_ABI, signer);
            const txStake = await stakingContract.stake(tokenIdInput);
            await txStake.wait();

            setStatusMsg("Staked Successfully!");
            fetchEvmData();
        } catch (err) {
            console.error(err);
            setStatusMsg("Error: " + (err.message || err));
        }
    }

    async function handleEvmUnstake(id) {
        if (!signer || !EVM_STAKING_ADDRESS) return;
        try {
            setStatusMsg(`Unstaking ${id}...`);
            const stakingContract = new ethers.Contract(EVM_STAKING_ADDRESS, STAKING_ABI, signer);
            const tx = await stakingContract.unstake(id);
            await tx.wait();
            setStatusMsg("Unstaked!");
            fetchEvmData();
        } catch (err) {
            console.error(err);
            setStatusMsg("Error: " + err.message);
        }
    }

    async function handleEvmClaim() {
        if (!signer || !EVM_STAKING_ADDRESS) return;
        try {
            setStatusMsg("Claiming...");
            const stakingContract = new ethers.Contract(EVM_STAKING_ADDRESS, STAKING_ABI, signer);
            const tx = await stakingContract.claimRewards();
            await tx.wait();
            setStatusMsg("Rewards Claimed!");
            fetchEvmData();
        } catch (err) {
            console.error(err);
            setStatusMsg("Error: " + err.message);
        }
    }

    // --- Solana Logic ---
    useEffect(() => {
        if (publicKey) {
            fetchSolData();
            const interval = setInterval(fetchSolData, 5000);
            return () => clearInterval(interval);
        }
    }, [publicKey]);

    async function fetchSolData() {
        if (!publicKey) return;
        try {
            const res = await axios.get(`/api/solana/rewards?userAddress=${publicKey.toString()}`);
            setSolStakedBalance(res.data.balance || 0);
            setSolPendingRewards(res.data.pendingRewards || 0);

            const bal = await connection.getBalance(publicKey);
            setSolBalance(bal / LAMPORTS_PER_SOL);
        } catch (err) {
            console.error(err);
        }
    }

    async function handleSolStake() {
        if (!publicKey) return;
        try {
            setStatusMsg("Processing Solana Stake...");
            const REWARD_POOL_ADDRESS = "So11111111111111111111111111111111111111112";
            const amount = 0.001;

            const transaction = new Transaction().add(
                SystemProgram.transfer({
                    fromPubkey: publicKey,
                    toPubkey: new PublicKey(REWARD_POOL_ADDRESS),
                    lamports: amount * LAMPORTS_PER_SOL,
                })
            );

            const signature = await sendTransaction(transaction, connection);
            await connection.confirmTransaction(signature, 'processed');

            await axios.post('/api/solana/stake', {
                userAddress: publicKey.toString(),
                amount: amount.toString(),
                signature
            });

            setStatusMsg("Solana Stake Success!");
            fetchSolData();
        } catch (err) {
            console.error(err);
            setStatusMsg("Error: " + err.message);
        }
    }

    async function handleSolUnstake() {
        if (!publicKey) return;
        try {
            setStatusMsg("Unstaking...");
            await axios.post('/api/solana/unstake', {
                userAddress: publicKey.toString(),
                amount: 0.001
            });
            setStatusMsg("Unstaked!");
            fetchSolData();
        } catch (err) {
            console.error(err);
            setStatusMsg("Error: " + (err.response?.data?.message || err.message));
        }
    }

    async function handleSolClaim() {
        if (!publicKey) return;
        try {
            setStatusMsg("Claiming...");
            const res = await axios.post('/api/solana/rewards', {
                userAddress: publicKey.toString()
            });
            setStatusMsg("Claimed! Simulating 0.0005 SOL sent back.");
            fetchSolData();
        } catch (err) {
            console.error(err);
            setStatusMsg("Error: " + err.message);
        }
    }

    return (
        <div className={styles.container}>
            <h1 className={styles.title}>Multi-Chain NFT Staking</h1>

            <div className={styles.networkSwitcher}>
                <button
                    className={`${styles.tabButton} ${network === 'EVM' ? styles.active : ''}`}
                    onClick={() => setNetwork('EVM')}
                >
                    EVM (Polygon)
                </button>
                <button
                    className={`${styles.tabButton} ${network === 'SOLANA' ? styles.active : ''}`}
                    onClick={() => setNetwork('SOLANA')}
                >
                    Solana (Devnet)
                </button>
            </div>

            {statusMsg && <div style={{ textAlign: 'center', marginBottom: '1rem', color: '#00f260' }}>{statusMsg}</div>}
            {statusMsg && statusMsg.includes("Wrong Network") && (
                <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
                    <button className={styles.primaryButton} onClick={switchNetwork} style={{ width: 'auto' }}>
                        Switch to Sepolia
                    </button>
                </div>
            )}

            <div className={styles.dashboard}>

                {network === 'EVM' && (
                    <>
                        <div className={styles.card}>
                            <h2>User Dashboard</h2>
                            {evmAccount ? (
                                <>
                                    <p>Connected: {evmAccount.slice(0, 6)}...{evmAccount.slice(-4)}</p>
                                    <div className={styles.statsGrid}>
                                        <div className={styles.statBox}>
                                            <span className={styles.statLabel}>Pending Rewards</span>
                                            <span className={styles.statValue}>{parseFloat(evmPendingRewards).toFixed(4)} SRWD</span>
                                        </div>
                                    </div>
                                    <button className={styles.primaryButton} onClick={handleEvmClaim}>Claim Rewards</button>

                                    <h3>My Staked Tokens</h3>
                                    <div className={styles.nftGrid}>
                                        {evmStakedTokens.map(id => (
                                            <div key={id} className={styles.nftCard} onClick={() => handleEvmUnstake(id)}>
                                                <div style={{ height: '100px', background: '#444', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                    NFT #{id}
                                                </div>
                                                <p style={{ textAlign: 'center', marginTop: '0.5rem', fontSize: '0.8rem' }}>Click to Unstake</p>
                                            </div>
                                        ))}
                                        {evmStakedTokens.length === 0 && <p>No tokens staked.</p>}
                                    </div>
                                </>
                            ) : (
                                <button className={styles.primaryButton} onClick={connectEvm}>Connect MetaMask</button>
                            )}
                        </div>

                        <div className={styles.card}>
                            <h2>Stake NFTs</h2>
                            <p>Enter Token ID to Stake (Must own it)</p>
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                                <input
                                    type="text"
                                    placeholder="Token ID"
                                    value={tokenIdInput}
                                    onChange={(e) => setTokenIdInput(e.target.value)}
                                    style={{ padding: '1rem', borderRadius: '10px', border: 'none', width: '100%' }}
                                />
                                <button className={styles.primaryButton} onClick={handleEvmStake}>Stake</button>
                            </div>
                        </div>
                    </>
                )}

                {network === 'SOLANA' && (
                    <>
                        <div className={styles.card}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <h2>Solana Dashboard</h2>
                                <WalletMultiButton />
                            </div>

                            {publicKey ? (
                                <>
                                    <div className={styles.statsGrid}>
                                        <div className={styles.statBox}>
                                            <span className={styles.statLabel}>Staked (Mock)</span>
                                            <span className={styles.statValue}>{parseFloat(solStakedBalance).toFixed(4)} SOL</span>
                                        </div>
                                        <div className={styles.statBox}>
                                            <span className={styles.statLabel}>Pending Rewards</span>
                                            <span className={styles.statValue}>{parseFloat(solPendingRewards).toFixed(6)} Points</span>
                                        </div>
                                    </div>

                                    <div className={styles.actionArea}>
                                        <button className={styles.primaryButton} onClick={handleSolStake}>
                                            Stake 0.001 SOL
                                        </button>
                                        <button className={styles.primaryButton} style={{ background: '#e63946' }} onClick={handleSolUnstake}>
                                            Unstake 0.001 SOL
                                        </button>
                                        <button className={styles.primaryButton} style={{ background: '#fca311' }} onClick={handleSolClaim}>
                                            Claim Rewards
                                        </button>
                                    </div>

                                    <p style={{ marginTop: '1rem', color: '#888', fontSize: '0.8rem' }}>
                                        *Staking simulates transfer to protocol. Rewards are simulated.
                                    </p>
                                </>
                            ) : <p>Please connect your Phantom wallet.</p>}
                        </div>
                    </>
                )}

            </div>
        </div>
    );
}
