# 0G Forms

**Decentralized Google Forms alternative — built on 0G Storage Network.**

Create forms, publish to 0G decentralized storage, share via root hash, collect responses on-chain.

## 0G Storage Integration

This is a fully Web3-native forms application. Every piece of data flows through the 0G Storage SDK:

### Form Publishing Flow
1. **Build** — Create form in the visual builder (auto-saves locally)
2. **Publish** — Click "Publish to 0G" in the builder sidebar
3. SDK converts form JSON → `Blob` → computes `merkleTree()` → `rootHash`
4. `indexer.upload(blob, evmRpcUrl, signer)` sends data to 0G Storage (MetaMask tx)
5. Returns `{ rootHash, txHash }` — form is now permanently on-chain
6. Share link: `https://yoursite.com/form/{rootHash}`

### Form Loading Flow
1. User visits `/form/0x...` (root hash URL)
2. `indexer.download(rootHash, withProof=true)` fetches from 0G with merkle verification
3. JSON decoded and rendered as interactive form
4. No wallet required to view or fill out forms

### Response Storage Flow
1. User fills out form and clicks Submit
2. If wallet connected → response JSON uploaded to 0G Storage (separate blob)
3. Each response gets its own `rootHash` + `txHash`
4. Form owner can also manually upload local responses via "Save to 0G" button
5. All on-chain responses show explorer links to verify transactions

### SDK Usage (Browser)

```javascript
import { Indexer, Blob } from '@0glabs/0g-ts-sdk/browser';
import { BrowserProvider } from 'ethers';

const indexer = new Indexer('https://indexer-storage-testnet-turbo.0g.ai');
const provider = new BrowserProvider(window.ethereum);
const signer = await provider.getSigner();

// Upload
const blob = new Blob(new TextEncoder().encode(JSON.stringify(data)));
const [tree, err] = await blob.merkleTree();
const rootHash = tree.rootHash();
const [tx, uploadErr] = await indexer.upload(blob, 'https://evmrpc-testnet.0g.ai', signer);

// Download
const data = await indexer.download(rootHash, true); // true = verify merkle proof
```

## Architecture

```
src/
├── App.jsx                         # Router + providers
├── main.jsx                        # Entry
├── config/
│   ├── og.js                       # 0G chain config + endpoints + explorer URL builder
│   └── constants.js                # Field types, sample data
├── context/
│   ├── WalletContext.jsx            # MetaMask + chain + balance tracking
│   └── FormContext.jsx              # Forms + responses + on-chain status tracking
├── hooks/
│   └── useOGStorage.js              # 0G SDK: upload(), download(), getBalance()
├── components/
│   ├── layout/Navbar.jsx            # Nav with A0GI balance + chain indicator
│   └── ui/
│       ├── Button.jsx               # Polymorphic button
│       └── Icons.jsx                # 20+ SVG icons
├── pages/
│   ├── LandingPage.jsx              # Hero + load-by-hash + how-it-works
│   ├── DashboardPage.jsx            # Form list + publish + share + load-by-hash
│   ├── BuilderPage.jsx              # Builder + live preview + publish panel
│   ├── FormViewPage.jsx             # 0G download + fill + on-chain submit
│   └── ResponsesPage.jsx            # Analytics + per-response on-chain status
├── styles/index.css                 # Tailwind + glass utilities
└── utils/helpers.js                 # Formatting, IDs, classnames
```

## On-Chain Status Tracking

Every form and response tracks:
- `onChain: boolean` — whether published to 0G
- `rootHash: string` — merkle root hash (content address)
- `txHash: string` — transaction hash on 0G Newton chain

UI indicators throughout:
- Green pulsing dot + "On-chain" badge for published items
- Yellow dot + "Local only" for unpublished items
- Clickable tx links to 0G block explorer
- Copyable root hashes

## Getting Started

```bash
npm install
npm run dev
```

Open http://localhost:3000

### Requirements
- MetaMask browser extension
- A0GI testnet tokens for gas (get from 0G faucet)
- 0G Newton Testnet auto-added on connect

## Pages

| Route | Auth | Description |
|-------|------|-------------|
| `/` | Public | Landing page with load-by-hash |
| `/dashboard` | Wallet | Form list, publish, share |
| `/builder/:id` | Wallet | Visual form builder + publish |
| `/form/:id` | Public | Fill form (accepts local ID or rootHash) |
| `/form/0x...` | Public | Load from 0G Storage by root hash |
| `/responses/:id` | Wallet | Analytics + on-chain response management |

## Tech Stack

- React 18 + Vite
- Tailwind CSS (custom dark theme)
- Framer Motion
- ethers.js 6.13.1 (pinned for 0G compat)
- @0glabs/0g-ts-sdk (browser build)
- React Router v6
- react-hot-toast
- vite-plugin-node-polyfills (crypto/buffer/stream)

## License

MIT
