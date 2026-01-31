"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
exports.config = {
    port: process.env.PORT || 3000,
    cdp: {
        apiKeyName: process.env.CDP_API_KEY_NAME || "",
        apiKeyPrivateKey: process.env.CDP_API_KEY_PRIVATE_KEY?.replace(/\\n/g, "\n") || "",
    },
    db: {
        url: process.env.DATABASE_URL,
    },
    network: {
        rpcUrl: process.env.RPC_URL || "https://api.mainnet-beta.solana.com",
        cluster: process.env.CLUSTER || "mainnet-beta",
        usdcMint: process.env.USDC_MINT || "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", // Mainnet USDC
    },
};
