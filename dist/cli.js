#!/usr/bin/env node
"use strict";
const { Keypair } = require("@solana/web3.js");
const bs58 = require("bs58").default;
async function main() {
    const args = process.argv.slice(2);
    const command = args[0];
    if (command === "init" || command === "generate") {
        console.log("🚀 Generating Vault402 Agent Wallet...");
        // Generate a new wallet using Solana web3.js
        const useVanity = args.includes("--ai");
        if (useVanity) {
            console.log("💼 Generating vanity address (Suffix: AI)...");
        }
        let keypair;
        let publicKey;
        let attempts = 0;
        const startTime = Date.now();
        if (useVanity) {
            while (true) {
                attempts++;
                keypair = Keypair.generate();
                publicKey = keypair.publicKey.toBase58();
                if (publicKey.endsWith("AI")) {
                    const duration = (Date.now() - startTime) / 1000;
                    console.log(`✨ Found 'AI' vanity address in ${attempts} attempts (${duration.toFixed(2)}s)`);
                    break;
                }
                if (attempts % 1000 === 0) {
                    process.stdout.write(`\rTrying attempts: ${attempts}...`);
                }
            }
            console.log(""); // Newline
        }
        else {
            keypair = Keypair.generate();
            publicKey = keypair.publicKey.toBase58();
        }
        const secretKey = bs58.encode(keypair.secretKey);
        console.log("\n✅ Wallet Generated Successfully!");
        console.log("---------------------------------------------------");
        console.log(`📫 Address:    ${publicKey}`);
        console.log(`🔐 Private Key: ${secretKey}`);
        console.log("---------------------------------------------------");
        console.log("\n⚠️  IMPORTANT: SAVE THIS PRIVATE KEY SECURELY!");
        console.log("Store it in your .env file, secrets manager, or encrypted database.");
        console.log("NOT YOUR KEYS, NOT YOUR AGENT.\n");
    }
    else {
        console.log("Usage: npx vault402 init [--ai]");
    }
}
main().catch(console.error);
