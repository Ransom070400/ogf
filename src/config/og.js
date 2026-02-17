/**
 * 0G Network Configuration — Newton Testnet
 */

export const OG_CHAIN = {
  chainId: '0x41',
  chainIdDecimal: 65,
  chainName: '0G Newton Testnet',
  rpcUrls: ['https://evmrpc-testnet.0g.ai'],
  nativeCurrency: { name: 'A0GI', symbol: 'A0GI', decimals: 18 },
  blockExplorerUrls: ['https://chainscan-newton.0g.ai'],
};

export const OG_RPC_URL = 'https://evmrpc-testnet.0g.ai';
export const OG_INDEXER_RPC = 'https://indexer-storage-testnet-turbo.0g.ai';

export const explorerTxUrl = (txHash) =>
  `${OG_CHAIN.blockExplorerUrls[0]}/tx/${txHash}`;
