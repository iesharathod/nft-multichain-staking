import Link from "next/link";
import React, { useEffect } from "react";
import { loadAccount, loadContracts, loadUnsoldNFT, loadWeb3 } from "../redux/interactions";
import { useAppDispatch, useAppSelector } from "../redux/hooks";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount } from "wagmi";
import { setWalletAddress, setWeb3Connection } from "../redux/slices/web3Slice";

const NavBar: React.FC = () => {
  const { address, isConnected, chainId } = useAccount();
  const dispatch = useAppDispatch();

  // Load blockchain data when the component mounts or account changes
  useEffect(() => {
    const loadBlockchain = async () => {
      try {
        if (address) {
          dispatch(setWalletAddress(address));
          dispatch(setWeb3Connection(isConnected));

          const provider = await loadWeb3(dispatch);
          const contracts = await loadContracts(provider, dispatch, chainId);
          await loadUnsoldNFT(provider, contracts.marketplace, contracts.nft, dispatch, chainId);
          console.log("Blockchain data loaded");
        }
      } catch (error) {
        console.error("Error loading blockchain data:", error);
      }
    };

    loadBlockchain();
  }, [address, isConnected, dispatch]);

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-light">
      <div className="container">
        <Link href="/" className="navbar-brand logo">
          NFT
        </Link>

        <div className="collapse navbar-collapse">
          <ul className="navbar-nav ms-auto">
            {isConnected && address ? (
              <>
                <li className="nav-item active">
                  <Link href="/creator-profile" className="nav-link">
                    Creator Profile
                  </Link>
                </li>
                <li className="nav-item">
                  <Link href="/my-orders" className="nav-link">
                    My Orders
                  </Link>
                </li>
                <li className="nav-item">
                  <Link href="/mint" className="nav-link">
                    Create NFT
                  </Link>
                </li>
                <li className="nav-item">
                  <Link href="/staking" className="nav-link">
                    Staking
                  </Link>
                </li>
              </>
            ) : null}
            <li className="nav-item active">
              <ConnectButton />
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default NavBar;
