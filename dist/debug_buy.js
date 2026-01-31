"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const dataSource_1 = require("./db/dataSource");
const Wallet_1 = require("./entities/Wallet");
const agent_fetch_1 = require("./client/agent-fetch");
const web3_js_1 = require("@solana/web3.js");
const bs58 = require("bs58").default;
async function main() {
    console.log("🤖 Agent Client Starting...");
    // 1. Initialize DB to get our Wallet
    await dataSource_1.AppDataSource.initialize();
    const repo = dataSource_1.AppDataSource.getRepository(Wallet_1.Wallet);
    const w = await repo.findOne({ where: {} });
    if (!w) {
        console.error("❌ No wallet found. Run 'npx vault402 init' first.");
        return;
    }
    // 2. Load Wallet Keypair
    const secretKey = bs58.decode(w.privateKey);
    const wallet = web3_js_1.Keypair.fromSecretKey(secretKey);
    console.log(`💳 Wallet Loaded: ${w.address}`);
    console.log("⚠️  Note: This is MAINNET. Ensure wallet is funded before testing.");
    // 3. Try to Buy Data
    const URL = "http://localhost:3000/gateway/buy/premium-dataset";
    console.log(`🎯 Targeting: ${URL}`);
    try {
        const response = await (0, agent_fetch_1.agentFetch)(URL, wallet);
        if (response.ok) {
            const data = await response.json();
            console.log("✅ SUCCESS! Purchased Data:", JSON.stringify(data, null, 2));
        }
        else {
            console.error("❌ FAILED:", response.status, response.statusText);
            const err = await response.text();
            console.error(err);
        }
    }
    catch (e) {
        console.error("❌ ERROR:", e.message);
    }
    process.exit(0);
}
main();
