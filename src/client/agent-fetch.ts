import {
  Connection,
  Keypair,
  PublicKey,
  SystemProgram,
  Transaction,
  sendAndConfirmTransaction,
  TransactionInstruction,
} from "@solana/web3.js";
import {
  createTransferInstruction,
  getAssociatedTokenAddress,
  createAssociatedTokenAccountInstruction,
  getAccount,
} from "@solana/spl-token";

const SPL_MEMO_PROGRAM_ID = new PublicKey(
  "MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr",
);

function createMemoInstruction(
  memo: string,
  signer: PublicKey,
): TransactionInstruction {
  return new TransactionInstruction({
    keys: [{ pubkey: signer, isSigner: true, isWritable: false }],
    programId: SPL_MEMO_PROGRAM_ID,
    data: Buffer.from(memo, "utf-8"),
  });
}

interface AgentFetchOptions extends RequestInit {
  rpcUrl?: string; // Default to devnet
}

/**
 * Autonomous Agent Client
 * Wraps fetch to automatically handle 402 Payment Required challenges.
 */
export async function agentFetch(
  url: string,
  wallet: Keypair,
  options: AgentFetchOptions = {},
): Promise<Response> {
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
  const connection = new Connection(rpcUrl, "confirmed");

  console.log(
    `[AgentFetch] 🧾 Invoice: ${price} ${currency} -> ${destination}`,
  );

  let signature: string;

  try {
    if (currency === "SOL") {
      signature = await paySol(connection, wallet, destination, price, url);
    } else if (currency === "USDC") {
      const mint = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v"; // Mainnet USDC
      signature = await paySplToken(
        connection,
        wallet,
        destination,
        mint,
        price,
        url,
      );
    } else {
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
  } catch (e: any) {
    console.error(`[AgentFetch] Payment Failed:`, e.message);
    throw e;
  }
}

async function paySol(
  connection: Connection,
  payer: Keypair,
  toAddress: string,
  amountSol: number,
  resourceUrl: string,
): Promise<string> {
  const lamports = amountSol * 1_000_000_000;

  // Extract path from URL for memo
  const urlPath = new URL(resourceUrl).pathname;
  const memo = `x402:${urlPath}`;

  const transaction = new Transaction()
    .add(createMemoInstruction(memo, payer.publicKey))
    .add(
      SystemProgram.transfer({
        fromPubkey: payer.publicKey,
        toPubkey: new PublicKey(toAddress),
        lamports,
      }),
    );

  return await sendAndConfirmTransaction(connection, transaction, [payer]);
}

async function paySplToken(
  connection: Connection,
  payer: Keypair,
  toAddress: string,
  mintAddress: string,
  amountUi: number,
  resourceUrl: string,
): Promise<string> {
  const mint = new PublicKey(mintAddress);
  const destination = new PublicKey(toAddress);

  // Get Token Accounts
  const fromTokenAccount = await getAssociatedTokenAddress(
    mint,
    payer.publicKey,
  );
  const toTokenAccount = await getAssociatedTokenAddress(mint, destination);

  // Extract path from URL for memo
  const urlPath = new URL(resourceUrl).pathname;
  const memo = `x402:${urlPath}`;

  const transaction = new Transaction();

  // Add x402 Memo FIRST
  transaction.add(createMemoInstruction(memo, payer.publicKey));

  // Check if receiver needs ATA
  try {
    await getAccount(connection, toTokenAccount);
  } catch (e) {
    // Needs creation
    transaction.add(
      createAssociatedTokenAccountInstruction(
        payer.publicKey,
        toTokenAccount,
        destination,
        mint,
      ),
    );
  }

  // USDC has 6 decimals
  const amountRaw = amountUi * 1_000_000;

  transaction.add(
    createTransferInstruction(
      fromTokenAccount,
      toTokenAccount,
      payer.publicKey,
      amountRaw,
    ),
  );

  return await sendAndConfirmTransaction(connection, transaction, [payer]);
}
