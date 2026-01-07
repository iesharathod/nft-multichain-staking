import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import CardComponent from "../components/Card";
import Spinner from "../components/Spinner";
import { basicAuth } from "../helpers/AuthHelper";
import { loadMintedNFT } from "../redux/interactions";
import { AnyAction, Dispatch } from "redux";
import { RootState } from "../redux/store";
import { useAccount } from "wagmi";

const CreatorProfile: React.FC = () => {
  const dispatch = useDispatch<Dispatch<AnyAction>>();
  const {chainId} = useAccount();
  console.log(chainId);
  const account = useSelector((state:RootState) => state.web3.account);
  const nftContract = useSelector((state:RootState) => state.nft.contract);
  const marketplaceContract = useSelector((state: any) => state.nftMarketplace.contract);
  const mintedNft = useSelector((state:RootState) => state.nftMarketplace.mintedNFT);
  const provider = useSelector((state:RootState) => state.web3.connection);
  
  
  useEffect(() => {
    if (provider) {
      loadMintedNFT(provider, marketplaceContract, account, nftContract, dispatch,chainId);
    }
  }, [provider, marketplaceContract, account, nftContract, dispatch]);

  return (
    <div className="container">
      {mintedNft ? (
        <div className="row mt-4">
          {mintedNft.length > 0 ? (
            mintedNft.map((data, i) => (
              <div className="col-md-3" key={i}>
                <CardComponent nftData={data} />
              </div>
            ))
          ) : (
            <h4 className="text-center">You didn&apos;t mint any NFT yet</h4>
          )}
        </div>
      ) : (
        <Spinner />
      )}
    </div>
  );
};

export default basicAuth(CreatorProfile);
