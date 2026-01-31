"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getWallets = exports.saveWallet = void 0;
// Simple in-memory storage for scaffolding purposes
// In production, replace this with a real Database call (e.g., Prisma or pg)
const wallets = [];
const saveWallet = async (walletData) => {
    wallets.push(walletData);
    console.log("[MockDB] Saved wallet:", walletData);
    return walletData;
};
exports.saveWallet = saveWallet;
const getWallets = async () => {
    return wallets;
};
exports.getWallets = getWallets;
