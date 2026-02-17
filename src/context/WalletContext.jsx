import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { BrowserProvider, formatEther } from 'ethers';
import { OG_CHAIN } from '@/config/og';

const WalletContext = createContext(null);

export function WalletProvider({ children }) {
  const [address, setAddress] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [balance, setBalance] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState(null);

  const isConnected = !!address;
  const isCorrectChain = chainId === OG_CHAIN.chainIdDecimal;

  /** Fetch A0GI balance */
  const refreshBalance = useCallback(async () => {
    if (!window.ethereum || !address) return;
    try {
      const provider = new BrowserProvider(window.ethereum);
      const bal = await provider.getBalance(address);
      setBalance(formatEther(bal));
    } catch {
      setBalance(null);
    }
  }, [address]);

  /** Switch to 0G Newton chain */
  const switchChain = useCallback(async () => {
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: OG_CHAIN.chainId }],
      });
    } catch (e) {
      if (e.code === 4902) {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [{
            chainId: OG_CHAIN.chainId,
            chainName: OG_CHAIN.chainName,
            rpcUrls: OG_CHAIN.rpcUrls,
            nativeCurrency: OG_CHAIN.nativeCurrency,
            blockExplorerUrls: OG_CHAIN.blockExplorerUrls,
          }],
        });
      } else throw e;
    }
  }, []);

  /** Connect wallet */
  const connect = useCallback(async () => {
    setIsConnecting(true);
    setError(null);
    try {
      if (!window.ethereum) throw new Error('Install MetaMask to continue.');
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      if (!accounts?.length) throw new Error('No accounts found.');
      await switchChain();
      const cid = await window.ethereum.request({ method: 'eth_chainId' });
      setAddress(accounts[0]);
      setChainId(parseInt(cid, 16));
    } catch (err) {
      setError(err.code === 4001 ? 'Connection rejected.' : err.message);
    } finally {
      setIsConnecting(false);
    }
  }, [switchChain]);

  /** Disconnect */
  const disconnect = useCallback(() => {
    setAddress(null);
    setChainId(null);
    setBalance(null);
    setError(null);
  }, []);

  /** Refresh balance when address or chain changes */
  useEffect(() => {
    if (address && isCorrectChain) refreshBalance();
  }, [address, chainId, isCorrectChain, refreshBalance]);

  /** MetaMask event listeners */
  useEffect(() => {
    if (!window.ethereum) return;
    const onAccounts = (a) => a.length ? setAddress(a[0]) : disconnect();
    const onChain = (c) => setChainId(parseInt(c, 16));
    window.ethereum.on('accountsChanged', onAccounts);
    window.ethereum.on('chainChanged', onChain);
    return () => {
      window.ethereum.removeListener('accountsChanged', onAccounts);
      window.ethereum.removeListener('chainChanged', onChain);
    };
  }, [disconnect]);

  return (
    <WalletContext.Provider value={{
      address, chainId, balance, isConnected, isConnecting,
      isCorrectChain, error, connect, disconnect, switchChain, refreshBalance,
    }}>
      {children}
    </WalletContext.Provider>
  );
}

export const useWallet = () => {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error('useWallet must be inside WalletProvider');
  return ctx;
};
