const HELIUS_BASE = "https://api.helius.xyz/v0";
const HELIUS_RPC = "https://mainnet.helius-rpc.com";

// ─── Types ───────────────────────────────────────────────
export interface SolanaTransaction {
  signature: string;
  timestamp: number;
  type: string;
  tokenTransfers: {
    mint: string;
    fromUserAccount: string;
    toUserAccount: string;
    tokenAmount: number;
  }[];
  nativeTransfers: {
    fromUserAccount: string;
    toUserAccount: string;
    amount: number;
  }[];
}

export interface WalletBalance {
  nativeBalance: number; // in lamports
  tokens: {
    mint: string;
    amount: number;
    decimals: number;
  }[];
}

// ─── Get parsed transaction history for a wallet ─────────
export async function getWalletTransactions(
  walletAddress: string,
  limit = 100
): Promise<SolanaTransaction[]> {
  const apiKey = process.env.HELIUS_API_KEY;
  if (!apiKey) throw new Error("HELIUS_API_KEY is not set");

  try {
    const res = await fetch(
      `${HELIUS_BASE}/addresses/${walletAddress}/transactions?api-key=${apiKey}&limit=${limit}&type=SWAP`,
      { next: { revalidate: 60 } }
    );

    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

// ─── Get wallet token balances ────────────────────────────
export async function getWalletBalances(
  walletAddress: string
): Promise<WalletBalance | null> {
  const apiKey = process.env.HELIUS_API_KEY;
  if (!apiKey) throw new Error("HELIUS_API_KEY is not set");

  try {
    const res = await fetch(
      `${HELIUS_BASE}/addresses/${walletAddress}/balances?api-key=${apiKey}`
    );

    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

// ─── Resolve wallet's token holdings via RPC ─────────────
export async function getTokenAccounts(
  walletAddress: string
): Promise<any[]> {
  const apiKey = process.env.HELIUS_API_KEY;
  if (!apiKey) throw new Error("HELIUS_API_KEY is not set");

  try {
    const res = await fetch(`${HELIUS_RPC}/?api-key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: "alpha-panel",
        method: "getTokenAccountsByOwner",
        params: [
          walletAddress,
          { programId: "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA" },
          { encoding: "jsonParsed" },
        ],
      }),
    });

    if (!res.ok) return [];
    const data = await res.json();
    return data.result?.value ?? [];
  } catch {
    return [];
  }
}