export const SEPOLIA_PARAMS = {
    chainId: '0xaa36a7', // 11155111
    chainName: 'Sepolia Test Network',
    nativeCurrency: {
        name: 'Sepolia ETH',
        symbol: 'SEP',
        decimals: 18,
    },
    rpcUrls: ['https://sepolia.infura.io/v3/'],
    blockExplorerUrls: ['https://sepolia.etherscan.io'],
};

export const getProvider = () => {
    if (window.ethereum?.providers) {
        return window.ethereum.providers.find(p => p.isMetaMask) || window.ethereum;
    }
    return window.ethereum;
};

export const switchNetwork = async () => {
    const provider = getProvider();
    if (!provider) return;
    try {
        await provider.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: SEPOLIA_PARAMS.chainId }],
        });
    } catch (error) {
        // This error code indicates that the chain has not been added to MetaMask.
        if (error.code === 4902) {
            try {
                await window.ethereum.request({
                    method: 'wallet_addEthereumChain',
                    params: [SEPOLIA_PARAMS],
                });
            } catch (addError) {
                console.error(addError);
            }
        }
        console.error(error);
    }
};
