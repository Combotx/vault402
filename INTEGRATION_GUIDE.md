# Vault402 Integration Guide

A complete guide for integrating the **x402 Payment Protocol** into your application.

---

## Installation

```bash
npm install vault402
# or
pnpm add vault402
```

---

## Setup

### 1. Initialize Your Agent Wallet

```bash
npx vault402 init
```

This creates a Solana wallet and stores it locally. Add `--ai` for a vanity address ending in "AI".

### 2. Environment Variables

```bash
DATABASE_URL=postgres://user:pass@localhost:5433/vault402
RPC_URL=https://api.mainnet-beta.solana.com
CLUSTER=mainnet-beta
```

---

## As a Seller: Protect Your APIs

### Server Setup (Express.js)

```typescript
import express from "express";
import { requirePayment } from "vault402";

const app = express();

// Protected Endpoint
app.get(
  "/api/premium-dataset",
  requirePayment(1.0, "USDC", "YOUR_WALLET_ADDRESS"),
  (req, res) => {
    res.json({ data: "Premium content here" });
  },
);

app.listen(3000);
```

**That's it.** Your API is now gated behind a 1 USDC payment.

---

## As a Buyer: Access Protected APIs

### Client Setup

```typescript
import { agentFetch } from "vault402";
import { Keypair } from "@solana/web3.js";

// Load your wallet
const wallet = Keypair.fromSecretKey(/* your key */);

// Fetch protected resource (auto-pays if needed)
const response = await agentFetch(
  "https://api.vault402.network/premium-dataset",
  wallet,
);

const data = await response.json();
console.log(data); // Your purchased data
```

**That's it.** The SDK automatically:

1. Catches the `402` challenge
2. Pays the invoice on Solana (with x402 memo)
3. Retries with proof

---

## How It Works

```mermaid
sequenceDiagram
    Agent->>API: GET /premium-dataset
    API->>Agent: 402 Payment Required (Invoice)
    Agent->>Solana: Pay 1 USDC (Memo: x402:/premium-dataset)
    Solana->>Agent: Transaction Signature
    Agent->>API: GET /premium-dataset (X-Payment-Hash: sig)
    API->>Solana: Verify Transaction
    API->>Agent: 200 OK (Data)
```

---

## Protocol Details

### x402 Invoice Format

```json
{
  "error": "Payment Required",
  "details": {
    "price": 1.0,
    "currency": "USDC",
    "destination": "3nL3G34m...",
    "network": "mainnet-beta"
  }
}
```

### Payment Requirements

Every valid payment must:

- Transfer the correct amount (USDC)
- Include an on-chain **Memo**: `x402:<resource_path>`
- Be sent to the specified destination address

---

## Examples

### Protecting Multiple Endpoints

```typescript
app.get("/basic", requirePayment(0.1, "USDC", WALLET), handler);
app.get("/premium", requirePayment(1.0, "USDC", WALLET), handler);
app.get("/enterprise", requirePayment(10.0, "USDC", WALLET), handler);
```

### Custom RPC

```typescript
const response = await agentFetch(url, wallet, {
  rpcUrl: "https://api.mainnet-beta.solana.com",
});
```

---

## Testing

```bash
pnpm test
```

All tests verify:

- Memo verification
- Payment validation
- Integration flow

---

## Support

- **Docs**: [vault402.network/docs](https://vault402.network/docs)
- **GitHub**: [github.com/vault402/vault402](https://github.com/vault402/vault402)
- **Discord**: [discord.gg/vault402](https://discord.gg/vault402)
