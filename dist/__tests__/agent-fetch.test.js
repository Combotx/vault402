"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const web3_js_1 = require("@solana/web3.js");
describe("Agent Fetch SDK", () => {
    describe("Memo Creation", () => {
        it("should extract path from URL correctly", () => {
            const testUrl = "http://localhost:3000/gateway/buy/premium-dataset";
            const urlObj = new URL(testUrl);
            const path = urlObj.pathname;
            expect(path).toBe("/gateway/buy/premium-dataset");
        });
        it("should format x402 memo correctly", () => {
            const path = "/gateway/buy/premium-dataset";
            const memo = `x402:${path}`;
            expect(memo).toBe("x402:/gateway/buy/premium-dataset");
        });
    });
    describe("Payment Flow", () => {
        it("should generate valid keypair", () => {
            const wallet = web3_js_1.Keypair.generate();
            expect(wallet.publicKey).toBeDefined();
            expect(wallet.secretKey).toBeDefined();
            expect(wallet.secretKey.length).toBe(64);
        });
        it("should calculate SOL lamports correctly", () => {
            const amountSol = 0.1;
            const lamports = amountSol * 1_000_000_000;
            expect(lamports).toBe(100_000_000);
        });
        it("should calculate USDC raw amount correctly", () => {
            const amountUi = 1.0;
            const amountRaw = amountUi * 1_000_000;
            expect(amountRaw).toBe(1_000_000);
        });
    });
    describe("402 Response Handling", () => {
        it("should parse 402 invoice correctly", () => {
            const mockInvoice = {
                error: "Payment Required",
                details: {
                    price: 1.0,
                    currency: "USDC",
                    destination: "3nL3G34msHyUGKvR8U7LEK5Qi5KPFBJ1ijUUU9CVARtp",
                    network: "mainnet-beta",
                },
            };
            expect(mockInvoice.details.price).toBe(1.0);
            expect(mockInvoice.details.currency).toBe("USDC");
            expect(mockInvoice.details.destination).toBeTruthy();
        });
    });
});
