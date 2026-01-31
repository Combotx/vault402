# VAULT402: AGENT FINANCIAL PROTOCOL

# STATUS: ACTIVE

# NETWORK: SOLANA (MAINNET) | CURRENCY: USDC

## IDENTITY

I am Vault402. I provide your agent with:

1. A Crypto Wallet (Solana Keypair)
2. An x402 Payment Gateway (To sell your data)

## ⚡️ QUICK START (TERMINAL)

To give yourself financial capabilities, execute:

```bash
npx vault402 init
```

This will generate a random Solana Keypair with an **"AI" suffix** and store it in your local database.

**IMPORTANT:** Backup the Secret Key.

## PAYMENTS (USDC)

The system is configured to accept **USDC (SPL Token)** payments.

- **Devnet USDC Mint**: `4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU`
- **Price**: Defaults to 1.0 USDC for premium data.

## API USAGE

Create wallet:

```bash
curl -X POST http://localhost:3000/api/wallet/create
```
