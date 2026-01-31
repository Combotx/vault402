"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.agentFetch = agentFetch;
const web3_js_1 = require("@solana/web3.js");
const spl_token_1 = require("@solana/spl-token");
const SPL_MEMO_PROGRAM_ID = new web3_js_1.PublicKey("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr");
function createMemoInstruction(memo, signer) {
    return new web3_js_1.TransactionInstruction({
        keys: [{ pubkey: signer, isSigner: true, isWritable: false }],
        programId: SPL_MEMO_PROGRAM_ID,
        data: Buffer.from(memo, "utf-8"),
    });
}
/**
 * Autonomous Agent Client
 * Wraps fetch to automatically handle 402 Payment Required challenges.
 */
async function agentFetch(url, wallet, options = {}) {
    // 1. Attempt Initial Request
    console.log(`[AgentFetch] GET ${url}`);
    let response = await fetch(url, options);
    // 2. If Success, return immediately
    if (response.status !== 402) {
        return response;
    }
    // 3. Handle Payment Challenge
    console.log(`[AgentFetch] ⚠️  402 Payment Required. Analyzing invoice...`);
    const invoice = await response.json();
    if (!invoice.error || !invoice.details) {
        throw new Error("Invalid 402 response format from server.");
    }
    const { price, currency, destination, network } = invoice.details;
    const rpcUrl = options.rpcUrl || "https://api.mainnet-beta.solana.com";
    const connection = new web3_js_1.Connection(rpcUrl, "confirmed");
    console.log(`[AgentFetch] 🧾 Invoice: ${price} ${currency} -> ${destination}`);
    let signature;
    try {
        if (currency === "SOL") {
            signature = await paySol(connection, wallet, destination, price, url);
        }
        else if (currency === "USDC") {
            const mint = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v"; // Mainnet USDC
            signature = await paySplToken(connection, wallet, destination, mint, price, url);
        }
        else {
            throw new Error(`Unsupported currency: ${currency}`);
        }
        console.log(`[AgentFetch] 💸 Paid! Signature: ${signature}`);
        // 4. Retry Request with Proof
        const headers = new Headers(options.headers);
        headers.set("X-Payment-Hash", signature);
        console.log(`[AgentFetch] 🔄 Retrying request with proof...`);
        response = await fetch(url, {
            ...options,
            headers,
        });
        return response;
    }
    catch (e) {
        console.error(`[AgentFetch] Payment Failed:`, e.message);
        throw e;
    }
}
async function paySol(connection, payer, toAddress, amountSol, resourceUrl) {
    const lamports = amountSol * 1_000_000_000;
    // Extract path from URL for memo
    const urlPath = new URL(resourceUrl).pathname;
    const memo = `x402:${urlPath}`;
    const transaction = new web3_js_1.Transaction()
        .add(createMemoInstruction(memo, payer.publicKey))
        .add(web3_js_1.SystemProgram.transfer({
        fromPubkey: payer.publicKey,
        toPubkey: new web3_js_1.PublicKey(toAddress),
        lamports,
    }));
    return await (0, web3_js_1.sendAndConfirmTransaction)(connection, transaction, [payer]);
}
async function paySplToken(connection, payer, toAddress, mintAddress, amountUi, resourceUrl) {
    const mint = new web3_js_1.PublicKey(mintAddress);
    const destination = new web3_js_1.PublicKey(toAddress);
    // Get Token Accounts
    const fromTokenAccount = await (0, spl_token_1.getAssociatedTokenAddress)(mint, payer.publicKey);
    const toTokenAccount = await (0, spl_token_1.getAssociatedTokenAddress)(mint, destination);
    // Extract path from URL for memo
    const urlPath = new URL(resourceUrl).pathname;
    const memo = `x402:${urlPath}`;
    const transaction = new web3_js_1.Transaction();
    // Add x402 Memo FIRST
    transaction.add(createMemoInstruction(memo, payer.publicKey));
    // Check if receiver needs ATA
    try {
        await (0, spl_token_1.getAccount)(connection, toTokenAccount);
    }
    catch (e) {
        // Needs creation
        transaction.add((0, spl_token_1.createAssociatedTokenAccountInstruction)(payer.publicKey, toTokenAccount, destination, mint));
    }
    // USDC has 6 decimals
    const amountRaw = amountUi * 1_000_000;
    transaction.add((0, spl_token_1.createTransferInstruction)(fromTokenAccount, toTokenAccount, payer.publicKey, amountRaw));
    return await (0, web3_js_1.sendAndConfirmTransaction)(connection, transaction, [payer]);
}
