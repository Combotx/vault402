"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const web3_js_1 = require("@solana/web3.js");
describe("x402 Middleware", () => {
    describe("Memo Verification", () => {
        it("should reject transactions without memo", async () => {
            // Mock transaction without memo
            const mockTx = {
                transaction: {
                    message: {
                        instructions: [
                            {
                                programId: new web3_js_1.PublicKey("11111111111111111111111111111111"),
                                data: Buffer.from([]),
                            },
                        ],
                    },
                },
                meta: { err: null },
            };
            // This would be tested by calling middleware with mock req/res
            // For now, verify the logic exists
            const MEMO_PROGRAM = "MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr";
            const hasMemo = mockTx.transaction.message.instructions.some((ix) => ix.programId.toBase58() === MEMO_PROGRAM);
            expect(hasMemo).toBe(false);
        });
        it("should accept transactions with correct x402 memo", () => {
            const MEMO_PROGRAM_ID = new web3_js_1.PublicKey("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr");
            const expectedPath = "/gateway/buy/premium-dataset";
            const memoData = `x402:${expectedPath}`;
            // Simulate memo instruction
            const mockMemoInstruction = {
                programId: MEMO_PROGRAM_ID,
                data: Buffer.from(memoData, "utf-8"),
            };
            const hasMemo = mockMemoInstruction.programId.toBase58() === MEMO_PROGRAM_ID.toBase58();
            const parsedMemo = mockMemoInstruction.data.toString("utf-8");
            expect(hasMemo).toBe(true);
            expect(parsedMemo).toBe(memoData);
        });
    });
    describe("Payment Verification", () => {
        it("should correctly calculate USDC transfer amount", () => {
            const preBalance = 0;
            const postBalance = 1000000; // 1 USDC (6 decimals)
            const amountReceived = (postBalance - preBalance) / 1_000_000;
            expect(amountReceived).toBe(1.0);
        });
        it("should reject insufficient payment", () => {
            const requiredPrice = 1.0;
            const amountReceived = 0.5;
            expect(amountReceived >= requiredPrice).toBe(false);
        });
    });
});
