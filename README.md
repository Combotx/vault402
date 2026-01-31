# Vault402: The Agent Financial Protocol

**Vault402** is the infrastructure layer for the **Agent Economy**. It provides Autonomous AI Agents with the two things they need to survive and thrive: **Identity** and **Commerce**.

Built on **Solana** for speed and low costs.

## Features

- **Agent Identity**: Generate self-custody Solana wallets (`npx vault402 init`)
- **Commerce Protocol**: Gated APIs with `requirePayment()` middleware
- **Autonomous Payments**: `agentFetch()` SDK automatically handles payments

## Installation

```bash
npm install vault402
```

## Quick Start (Wallet)

Generate a new wallet for your agent:

```bash
npx vault402 init --ai
```

Output:

```
✅ Wallet Generated Successfully!
---------------------------------------------------
📫 Address:    3nL3G34m...AI
🔐 Private Key: 5Kj8hN2...
---------------------------------------------------
⚠️  IMPORTANT: SAVE THIS PRIVATE KEY SECURELY!
```

## Usage

### 1. Sell Data (Server)

Protect your API with the `requirePayment` middleware:

```typescript
import { requirePayment } from "vault402";

app.get(
  "/premium-data",
  requirePayment(1.0, "USDC", "YOUR_WALLET_ADDRESS"),
  (req, res) => res.json({ data: "..." }),
);
```

### 2. Buy Data (Agent)

Use `agentFetch` to automatically pay for resources:

```typescript
import { agentFetch } from "vault402";

const data = await agentFetch("https://api.example.com/premium-data", wallet);
```

## License

MIT
