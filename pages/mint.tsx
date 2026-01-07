import React, { useRef, useState, FormEvent } from "react";
import { basicAuth } from "../helpers/AuthHelper";
import { switchNetwork } from "../helpers/network";
import { toast } from "react-toastify";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { etherToWei, formatNFTData } from "../redux/interactions";
import { useRouter } from "next/router";
import { setMintedNFT } from "../redux/slices/nftMarketPlace";
// Adjust path based on your project structure

interface Attribute {
  id: number;
  trait_type: string;
  value: string;
}

const Mint: React.FC = () => {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement | null>(null);
  const dispatch = useDispatch();
  const [file, setFile] = useState<File | null>(null);
  const [name, setName] = useState<string>("");
  const [price, setPrice] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [attributes, setAttributes] = useState<Attribute[] | null>(null);
  const [loader, setLoader] = useState<boolean>(false);

  const walletAddress = useSelector((state) => state.web3.account);
  const nftReducer = useSelector((state) => state.nft.contract);
  const nftMarketplaceReducer = useSelector((state) => state.nftMarketplace.contract);
  const provider = useSelector((state) => state.web3.connection);

  const pinataApiKey = process.env.NEXT_PUBLIC_PINATA_API_KEY as string;
  const pinataApiSecret = process.env.NEXT_PUBLIC_PINATA_API_SECRET as string;

  const addAttribute = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.target as typeof e.target & {
      key: { value: string };
      value: { value: string };
    };

    const newAttribute = {
      id: attributes?.length || 0,
      trait_type: form.key.value,
      value: form.value.value,
    };

    setAttributes((prev) => (prev ? [...prev, newAttribute] : [newAttribute]));
    formRef.current?.reset();
  };

  const removeAttribute = (id: number) => {
    setAttributes((prev) => prev?.filter((attr) => attr.id !== id) || null);
  };

  // --- Local Upload Logic ---
  const uploadImageToLocal = async () => {
    if (!name || !description || !price || !file) {
      toast.error("Please fill all the required fields!", { position: "top-right" });
      return;
    }

    setLoader(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      // 1. Upload Image
      const imgRes = await axios.post('/api/upload-local', formData);
      const imageUrl = imgRes.data.url; // Returns /uploads/filename.jpg

      // 2. Create Metadata (JSON)
      const metadata = {
        name,
        description,
        image: window.location.origin + imageUrl, // Absolute URL for metadata
        attributes,
      };

      // 3. Upload Metadata (as JSON file) - We can reuse the same API if we send it as a file
      // Or we can just create a Blob and upload it
      const metadataBlob = new Blob([JSON.stringify(metadata)], { type: 'application/json' });
      const metadataFile = new File([metadataBlob], 'metadata.json');

      const metaFormData = new FormData();
      metaFormData.append("file", metadataFile);

      const metaRes = await axios.post('/api/upload-local', metaFormData);
      const metadataUrl = window.location.origin + metaRes.data.url;

      await mintNFT(metadataUrl);

    } catch (error) {
      toast.error("Upload failed!", { position: "top-right" });
      setLoader(false);
      console.error("Error uploading to local:", error);
    }
  };
  // ---------------------------

  const mintNFT = async (metadataUrl: string) => {
    try {
      const tx = await nftMarketplaceReducer.sellItem(
        metadataUrl,
        etherToWei(price),
        nftReducer.address,
        { from: walletAddress, value: etherToWei("0.0001") }
      );

      const receipt = await tx.wait();
      const formattedData = await formatNFTData(receipt.events[4].args, nftReducer);
      dispatch(setMintedNFT(formattedData));

      setFile(null);
      setName("");
      setPrice("");
      setDescription("");
      setAttributes(null);

      toast.success("NFT minted successfully 🎉", { position: "top-right" });
      router.push("/creator-profile");
    } catch (error: any) {
      toast.error(error.message, { position: "top-right" });
      console.error("Error minting NFT:", error);
    } finally {
      setLoader(false);
    }
  };

  return (
    <div className="container create-nft">
      <div className="card m-5 p-4">
        <div className="mb-3">
          <label htmlFor="nftName" className="form-label">NFT Name</label>
          <input
            type="text"
            className="form-control"
            id="nftName"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="mb-3">
          <label htmlFor="nftPrice" className="form-label">Bid Price</label>
          <input
            type="number"
            className="form-control"
            id="nftPrice"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </div>
        <div className="mb-3">
          <label htmlFor="NFTimage" className="form-label">Image</label>
          <input
            type="file"
            className="form-control-file"
            id="NFTimage"
            onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)}
          />
        </div>
        <div className="mb-3">
          <label htmlFor="description" className="form-label">Description</label>
          <textarea
            className="form-control"
            id="description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          ></textarea>
        </div>
        <form onSubmit={addAttribute} ref={formRef}>
          <div className="mb-3">
            <label htmlFor="attributes" className="form-label">Attributes</label>
            <div className="d-flex flex-wrap">
              {attributes?.map((attr) => (
                <span
                  key={attr.id}
                  className="m-1 badge attr-badge"
                  onClick={() => removeAttribute(attr.id)}
                >
                  {attr.trait_type}: {attr.value}
                </span>
              ))}
            </div>
            <div className="d-flex attribute">
              <input
                type="text"
                name="key"
                className="form-control m-1"
                placeholder="Key"
                required
              />
              <input
                type="text"
                name="value"
                className="form-control m-1"
                placeholder="Value"
                required
              />
              <button type="submit" className="btn btn-primary mb-2 btn-sm">
                Add
              </button>
            </div>
          </div>
        </form>
        <button
          type="button"
          className="btn btn-success btn-block"
          onClick={uploadImageToLocal}
          disabled={loader}
        >
          {loader ? "Minting..." : "Mint NFT"}
        </button>
      </div>
    </div>
  );
};

export default basicAuth(Mint);