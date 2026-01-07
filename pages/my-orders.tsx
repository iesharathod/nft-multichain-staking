import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import CardComponent from "../components/Card";
import Spinner from "../components/Spinner";
import { basicAuth } from "../helpers/AuthHelper";
import { loadOwnedNFT } from "../redux/interactions";
import { RootState } from "../redux/store";
import { useAccount } from "wagmi";

const MyOrders: React.FC = () => {
  const dispatch = useDispatch();
  const {chainId} = useAccount();
  const account = useSelector((state:RootState ) => state.web3.account);
  const nftContract = useSelector((state:RootState ) => state.nft.contract);
  const marketplaceContract = useSelector((state:RootState ) => state.nftMarketplace.contract);
  const ownedNft = useSelector((state:RootState ) => state.nftMarketplace.ownedNFT);
  const provider = useSelector((state :RootState) => state.web3.connection);

  useEffect(() => {
    if (provider && marketplaceContract && account && nftContract) {
      loadOwnedNFT(provider, marketplaceContract, account, nftContract, dispatch,chainId);
    }
  }, [provider, marketplaceContract, account, nftContract, dispatch]);

  return (
    <div className="container">
      {ownedNft ? (
        <div className="row mt-4">
          {ownedNft.length > 0 ? (
            ownedNft.map((data: any, i: number) => (
              <div className="col-md-3" key={i}>
                <CardComponent nftData={data} />
              </div>
            ))
          ) : (
            <h4 className="text-center">You don&apos;t own any NFTs yet</h4>
          )}
        </div>
      ) : (
        <Spinner />
      )}
    </div>
  );
};

export default basicAuth(MyOrders);
