import { ethers } from "ethers";
import { getProvider } from "../helpers/network";
import NFTMarketContract from "../artifacts/contracts/NFTMarket.sol/NFTMarket.json";
import NFTContract from "../artifacts/contracts/NFT.sol/NFT.json";
import axios from "axios";
import { AppDispatch } from "./store";
import {
  setWeb3Connection,
  setWalletAddress
} from "./slices/web3Slice";
import {
  setNFTContract
} from './slices/nftSlice';
import {
  setMarketplaceContract,
  setMintedNFT,
  setOwnedNFT,
  setUnsoldNFT,
  removeNFTAfterPurchase
} from './slices/nftMarketPlace';
import { miniSerializeError } from "@reduxjs/toolkit";
import { useSelector } from "react-redux";
import { RootState } from "./slices";

const MARKETPLACE_ADDRESS = "0xdc6Be7Ac8Ae95cD55Af0F90744d51867e23273Ed";
const NFT_ADDRESS = "0x92f6537e3aE87B051d80253a252A10e28AAE3252";
const SEPOLIA_CHAIN_ID = 11155111;

interface NFTData {
  token: number;
  price: string;
  creator: string;
}

interface FormattedNFT {
  name: string;
  image: string;
  desc: string;
  price: string;
  token: string;
  creator: string;
  attributes: any[];
}

export const formatNFTData = async (data: NFTData, nftContract: any): Promise<FormattedNFT | null> => {
  try {
    const tokenUri = await nftContract.tokenURI(data.token);
    // Reverted Cloudflare/Pinata replacement due to DNS errors
    const meta = await axios.get(tokenUri);

    return {
      name: meta.data.name,
      image: meta.data.image,
      desc: meta.data.description,
      price: weiToEther(data.price),
      token: data.token.toString(),
      creator: data.creator,
      attributes: meta.data.attributes
    };
  } catch (error) {
    console.warn(`Failed to load metadata for token ${data.token}:`, error.message);
    return null; // Return null for failed NFTs instead of crashing
  }
};

export const weiToEther = (num: string): string => {
  return ethers.utils.formatEther(num);
};

export const etherToWei = (n: number): string => {
  const weiBigNumber = ethers.utils.parseEther(n.toString());
  return weiBigNumber.toString();
};

export const loadWeb3 = async (dispatch: AppDispatch) => {
  const providerInstance = getProvider();
  if (providerInstance) {
    const provider = new ethers.providers.Web3Provider(providerInstance, "any");

    dispatch(setWeb3Connection(provider));

    const addresses = await provider.listAccounts();
    if (addresses[0]) {
      dispatch(setWalletAddress(addresses[0]));
    }

    return provider;
  }
  return null;
};


export const loadContracts = async (provider: any, dispatch: AppDispatch, chainId: number) => {
  try {

    // const {chainId} = provider;

    // if (11155111 !== SEPOLIA_CHAIN_ID) {
    //   return { marketplace: null, nft: null };
    // }
    ;
    const signer = (await provider.listAccounts()).length > 0
      ? provider.getSigner()
      : provider;

    const nftMarketplaceContract = new ethers.Contract(
      MARKETPLACE_ADDRESS,
      NFTMarketContract.abi,
      signer
    );
    const nftContract = new ethers.Contract(
      NFT_ADDRESS,
      NFTContract.abi,
      signer
    );

    dispatch(setMarketplaceContract(nftMarketplaceContract));
    dispatch(setNFTContract(nftContract));

    return { marketplace: nftMarketplaceContract, nft: nftContract };
  } catch (error) {
    console.error('Error loading contracts:', error);
    return { marketplace: null, nft: null };
  }
};

export const loadAccount = async (provider: any, dispatch: AppDispatch) => {
  if (!provider) return;

  try {
    const signer = await provider.getSigner();
    const connectedWallet = await signer.getAddress();
    dispatch(setWalletAddress(connectedWallet));
  } catch (error) {
    console.error('Error loading account:', error);
  }
};

export const loadUnsoldNFT = async (

  provider: any,
  marketplaceContract: any,
  nftContract: any,
  dispatch: AppDispatch,
  chainId: number
) => {
  try {
    // const  chainId  = await provider._network.chainId;
    ;
    // if (chainId !== SEPOLIA_CHAIN_ID) {
    //   dispatch(setUnsoldNFT([]));
    //   return;
    // }

    const unsoldNft = await marketplaceContract.fetchMarketItems();
    const formattedNFTList = (await Promise.all(
      unsoldNft.map((nft: NFTData) => formatNFTData(nft, nftContract))
    )).filter(nft => nft !== null);

    dispatch(setUnsoldNFT(formattedNFTList));
  } catch (error) {
    console.error('Error loading unsold NFTs:', error);
    dispatch(setUnsoldNFT([]));
  }
};

export const loadMintedNFT = async (
  provider: any,
  marketplaceContract: any,
  account: string,
  nftContract: any,
  dispatch: AppDispatch,
  chainId: number
) => {
  try {
    ;

    // if (!account || chainId !== SEPOLIA_CHAIN_ID) {
    if (!account) { // Relaxed check
      dispatch(setMintedNFT([]));
      return;
    }

    console.log("Loading Minted NFTs for account:", account);
    const mintedNft = await marketplaceContract.fetchCreatorItemsListed({ from: account });
    console.log("Raw Minted NFTs from contract:", mintedNft);

    const formattedNFTList = (await Promise.all(
      mintedNft.map((nft: NFTData) => formatNFTData(nft, nftContract))
    )).filter(nft => nft !== null); // Filter out failed NFTs
    console.log("Formatted Minted NFTs:", formattedNFTList);

    dispatch(setMintedNFT(formattedNFTList));
  } catch (error) {
    console.error('Error loading minted NFTs:', error);
    dispatch(setMintedNFT([]));
  }
};

export const loadOwnedNFT = async (
  provider: any,
  marketplaceContract: any,
  account: string,
  nftContract: any,
  dispatch: AppDispatch,
  chainId: number
) => {
  try {

    // if (!account || chainId !== SEPOLIA_CHAIN_ID) {
    if (!account) { // Relaxed check
      dispatch(setOwnedNFT([]));
      return;
    }

    const ownedNft = await marketplaceContract.fetchOwnerItemsListed({ from: account });
    const formattedNFTList = (await Promise.all(
      ownedNft.map((nft: NFTData) => formatNFTData(nft, nftContract))
    )).filter(nft => nft !== null);

    dispatch(setOwnedNFT(formattedNFTList));
  } catch (error) {
    console.error('Error loading owned NFTs:', error);
    dispatch(setOwnedNFT([]));
  }
};

export const buyNFT = async (
  marketplaceContract: any,
  account: string,
  tokenId: number,
  price: number,
  dispatch: AppDispatch,
  onSuccess: () => void,
  onError: (message: string) => void
) => {
  if (!account) return;

  try {
    const transaction = await marketplaceContract.buyItem(tokenId, {
      value: etherToWei(price),
      from: account
    });

    const receipt = await transaction.wait();
    onSuccess();
    dispatch(removeNFTAfterPurchase(tokenId));

  } catch (error: any) {
    onError(error.message);
  }
};