import { useState, useCallback, useRef } from 'react';
import { BrowserProvider } from 'ethers';
import { OG_RPC_URL, OG_INDEXER_RPC } from '@/config/og';

/**
 * Hook for uploading/downloading JSON data to/from 0G Storage.
 *
 * Browser SDK flow:
 *  1. Import { Indexer, Blob } from '@0glabs/0g-ts-sdk/browser'
 *  2. Create Blob from JSON bytes
 *  3. Compute merkleTree → rootHash
 *  4. indexer.upload(blob, evmRpcUrl, signer) → txHash
 *  5. indexer.download(rootHash, outputPath, withProof) → data
 *
 * The rootHash is the unique content-addressed identifier.
 * Share it to let anyone retrieve the form from 0G Storage.
 */
export function useOGStorage() {
  const [isUploading, setIsUploading] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');
  const [error, setError] = useState(null);
  const indexerRef = useRef(null);

  /** Lazy-load indexer singleton */
  const getIndexer = useCallback(async () => {
    if (indexerRef.current) return indexerRef.current;
    const { Indexer } = await import('@0glabs/0g-ts-sdk/browser');
    const indexer = new Indexer(OG_INDEXER_RPC);
    indexerRef.current = indexer;
    return indexer;
  }, []);

  /** Get MetaMask signer */
  const getSigner = useCallback(async () => {
    if (!window.ethereum) throw new Error('MetaMask not found');
    const provider = new BrowserProvider(window.ethereum);
    return provider.getSigner();
  }, []);

  /**
   * Upload a JSON object to 0G Storage.
   * @param {object} data — Any serializable object
   * @returns {{ rootHash: string, txHash: string } | null}
   */
  const upload = useCallback(async (data) => {
    setIsUploading(true);
    setError(null);
    setUploadProgress('Preparing data...');

    try {
      const { Blob: ZgBlob } = await import('@0glabs/0g-ts-sdk/browser');
      const indexer = await getIndexer();
      const signer = await getSigner();

      // Serialize to JSON bytes
      const jsonStr = JSON.stringify(data);
      const bytes = new TextEncoder().encode(jsonStr);

      // Create 0G Blob and compute merkle tree
      setUploadProgress('Computing merkle tree...');
      const blob = new ZgBlob(bytes);
      const [tree, treeErr] = await blob.merkleTree();
      if (treeErr !== null) {
        throw new Error(`Merkle tree error: ${treeErr}`);
      }
      const rootHash = tree.rootHash();

      // Upload to 0G Storage (pays gas via signer)
      setUploadProgress('Uploading to 0G Storage... (confirm tx in MetaMask)');
      const [tx, uploadErr] = await indexer.upload(blob, OG_RPC_URL, signer);
      if (uploadErr !== null) {
        throw new Error(`Upload error: ${uploadErr}`);
      }

      setUploadProgress('Uploaded successfully!');
      return { rootHash, txHash: tx };
    } catch (err) {
      console.error('[0G Storage] Upload failed:', err);
      setError(err.message || 'Upload failed');
      setUploadProgress('');
      return null;
    } finally {
      setIsUploading(false);
    }
  }, [getIndexer, getSigner]);

  /**
   * Download JSON data from 0G Storage by root hash.
   * @param {string} rootHash — Merkle root hash from upload
   * @returns {object | null} — Parsed JSON data
   */
  const download = useCallback(async (rootHash) => {
    setIsDownloading(true);
    setError(null);

    try {
      const indexer = await getIndexer();

      // Download from 0G Storage with merkle proof verification
      const data = await indexer.download(rootHash, true);

      // Decode bytes → JSON
      let text;
      if (data instanceof Uint8Array || data instanceof ArrayBuffer) {
        text = new TextDecoder().decode(data);
      } else if (typeof data === 'string') {
        text = data;
      } else {
        // Might be returned as a Blob or other format
        const bytes = new Uint8Array(data);
        text = new TextDecoder().decode(bytes);
      }

      return JSON.parse(text);
    } catch (err) {
      console.error('[0G Storage] Download failed:', err);
      setError(err.message || 'Download failed');
      return null;
    } finally {
      setIsDownloading(false);
    }
  }, [getIndexer]);

  /**
   * Get the current A0GI balance of the connected wallet.
   * @returns {string} — Balance in A0GI
   */
  const getBalance = useCallback(async () => {
    try {
      const provider = new BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const balance = await provider.getBalance(signer.address);
      const { formatEther } = await import('ethers');
      return formatEther(balance);
    } catch {
      return '0';
    }
  }, []);

  return {
    upload,
    download,
    getBalance,
    isUploading,
    isDownloading,
    uploadProgress,
    error,
    clearError: () => setError(null),
  };
}
