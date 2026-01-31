"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requirePayment = void 0;
const web3_js_1 = require("@solana/web3.js");
const env_1 = require("../config/env");
// Solana Connection
const connection = new web3_js_1.Connection(env_1.config.network.rpcUrl, "confirmed");
const LAMPORTS_PER_SOL = 1_000_000_000;
/**
 * x402 Gateway Middleware
 * Gates content behind a payment on the Solana Network.
 *
 * @param price - Amount required (e.g., 0.1)
 * @param currency - 'SOL' (USDC support todo)
 * @param destinationAddress - Wallet address to receive funds
 */
const requirePayment = (price, currency, destinationAddress) => {
    return async (req, res, next) => {
        const paymentHash = req.headers["x-payment-hash"];
        // 1. Check for Header
        if (!paymentHash) {
            res.set("WWW-Authenticate", "x402");
            return res.status(402).json({
                error: "Payment Required",
                details: {
                    price,
                    currency,
                    destination: destinationAddress,
                    network: env_1.config.network.cluster,
                    instruction: `Send ${price} ${currency} to ${destinationAddress} on Solana and include the transaction signature in the 'X-Payment-Hash' header.`,
                },
            });
        }
        try {
            // 2. Verify Transaction on Chain
            const tx = await connection.getParsedTransaction(paymentHash, {
                maxSupportedTransactionVersion: 0,
            });
            if (!tx || !tx.meta || tx.meta.err) {
                return res
                    .status(402)
                    .json({ error: "Transaction not found or failed on chain." });
            }
            // 2.5 Verify x402 Memo
            const MEMO_PROGRAM_ID = "MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr";
            const expectedMemo = `x402:${req.path}`;
            let foundMemo = false;
            for (const ix of tx.transaction.message.instructions) {
                // Check if this is a memo instruction
                if (ix.programId.toBase58() === MEMO_PROGRAM_ID && "data" in ix) {
                    try {
                        const dataArray = ix.data;
                        const memoData = Buffer.from(new Uint8Array(dataArray)).toString("utf-8");
                        if (memoData === expectedMemo) {
                            foundMemo = true;
                            break;
                        }
                    }
                    catch (e) {
                        // Ignore parse errors
                    }
                }
            }
            if (!foundMemo) {
                return res.status(402).json({
                    error: "Invalid x402 transaction: missing or incorrect memo.",
                    expected: expectedMemo,
                });
            }
            // Check for SPL Token Transfer (USDC)
            // We look at preTokenBalances and postTokenBalances for the destination address
            const preTokenBalances = tx.meta.preTokenBalances || [];
            const postTokenBalances = tx.meta.postTokenBalances || [];
            // Find the balance change for the destination wallet AND the specific USDC Mint
            // Note: We need to find the Token Account associated with the destination address, OR just filter by owner.
            // Solana generic parsers usually give 'owner' field in balance entries.
            const preBalanceEntry = preTokenBalances.find((b) => b.owner === destinationAddress && b.mint === env_1.config.network.usdcMint);
            const postBalanceEntry = postTokenBalances.find((b) => b.owner === destinationAddress && b.mint === env_1.config.network.usdcMint);
            const preAmount = preBalanceEntry
                ? parseFloat(preBalanceEntry.uiTokenAmount.uiAmountString || "0")
                : 0;
            const postAmount = postBalanceEntry
                ? parseFloat(postBalanceEntry.uiTokenAmount.uiAmountString || "0")
                : 0;
            const amountReceived = postAmount - preAmount;
            if (amountReceived >= price) {
                next();
            }
            else {
                return res.status(402).json({
                    error: "Insufficient payment.",
                    received: amountReceived,
                    required: price,
                    token: "USDC",
                });
            }
        }
        catch (error) {
            console.error("Payment verification error:", error);
            return res
                .status(402)
                .json({ error: "Invalid Payment Hash or Network Error" });
        }
    };
};
exports.requirePayment = requirePayment;
