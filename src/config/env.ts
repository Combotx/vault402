import dotenv from "dotenv";

dotenv.config();

export const config = {
  port: process.env.PORT || 3000,
  cdp: {
    apiKeyName: process.env.CDP_API_KEY_NAME || "",
    apiKeyPrivateKey:
      process.env.CDP_API_KEY_PRIVATE_KEY?.replace(/\\n/g, "\n") || "",
  },
  db: {
    url: process.env.DATABASE_URL,
  },
  network: {
    rpcUrl: process.env.RPC_URL || "https://api.mainnet-beta.solana.com",
    cluster: process.env.CLUSTER || "mainnet-beta",
    usdcMint:
      process.env.USDC_MINT || "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", // Mainnet USDC
  },
};
