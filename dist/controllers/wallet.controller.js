"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createWallet = void 0;
const env_1 = require("../config/env");
const dataSource_1 = require("../db/dataSource");
const Wallet_1 = require("../entities/Wallet");
const { Keypair } = require("@solana/web3.js");
const bs58 = require("bs58").default;
const createWallet = async (req, res) => {
    try {
        // Generate a new wallet using Solana web3.js
        console.log("Creating new Solana wallet (Vanity: AI)...");
        let keypair;
        let publicKey;
        let attempts = 0;
        // Safety limit to prevent timeout
        const MAX_ATTEMPTS = 50000; // Should find 2 chars instantly
        while (true) {
            attempts++;
            keypair = Keypair.generate();
            publicKey = keypair.publicKey.toBase58();
            if (publicKey.endsWith("AI")) {
                break;
            }
            if (attempts >= MAX_ATTEMPTS) {
                console.warn("Could not find vanity address within limit, using random.");
                break;
            }
        }
        const secretKey = bs58.encode(keypair.secretKey);
        // Save metadata
        const walletRepository = dataSource_1.AppDataSource.getRepository(Wallet_1.Wallet);
        const newWallet = new Wallet_1.Wallet();
        newWallet.privateKey = secretKey;
        newWallet.address = publicKey;
        const record = await walletRepository.save(newWallet);
        console.log("Saved wallet to DB:", record.address);
        res.status(201).json({
            success: true,
            address: record.address,
            private_key: record.privateKey, // Caution: exposing PK in API response
            network: env_1.config.network.cluster,
        });
    }
    catch (error) {
        console.error("Error creating wallet:", error);
        res.status(500).json({
            success: false,
            error: error.message || "Failed to create wallet",
        });
    }
};
exports.createWallet = createWallet;
