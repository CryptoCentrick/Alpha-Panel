const DUNE_BASE = "https://api.dune.com/api/v1";

// ─── Types ───────────────────────────────────────────────
export interface WalletPnLResult {
  wallet_address: string;
  total_pnl_usd: number;
  realized_pnl_usd: number;
  unrealized_pnl_usd: number;
  win_rate: number;
  total_trades: number;
  winning_trades: number;
  losing_trades: number;
  best_trade_usd: number;
  worst_trade_usd: number;
}

export interface CabalTrader {
  wallet_address: string;
  total_pnl_usd: number;
  win_rate: number;
  total_trades: number;
  tokens_traded: number;
}

// ─── Execute a Dune query and wait for results ────────────
async function executeDuneQuery(
  queryId: number,
  parameters: Record<string, string | number> = {}
): Promise<any[]> {
  const apiKey = process.env.DUNE_API_KEY;
  if (!apiKey) throw new Error("DUNE_API_KEY is not set");

  // 1. Trigger execution
  const execRes = await fetch(`${DUNE_BASE}/query/${queryId}/execute`, {
    method: "POST",
    headers: {
      "X-Dune-API-Key": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query_parameters: parameters }),
  });

  if (!execRes.ok) throw new Error("Dune execution failed");
  const { execution_id } = await execRes.json();

  // 2. Poll for completion (max 30 seconds)
  for (let i = 0; i < 15; i++) {
    await new Promise((r) => setTimeout(r, 2000)); // wait 2s between polls

    const statusRes = await fetch(
      `${DUNE_BASE}/execution/${execution_id}/results`,
      { headers: { "X-Dune-API-Key": apiKey } }
    );

    if (!statusRes.ok) continue;
    const result = await statusRes.json();

    if (result.state === "QUERY_STATE_COMPLETED") {
      return result.result?.rows ?? [];
    }

    if (result.state === "QUERY_STATE_FAILED") {
      throw new Error("Dune query failed");
    }
  }

  throw new Error("Dune query timed out");
}

// ─── Wallet PnL (last 30 days) ────────────────────────────
// Uses Dune query #3457052 — top Solana wallet PnL
export async function getWalletPnL(
  walletAddress: string
): Promise<WalletPnLResult | null> {
  try {
    const rows = await executeDuneQuery(3457052, {
      wallet_address: walletAddress,
    });

    if (rows.length === 0) return null;
    return rows[0] as WalletPnLResult;
  } catch {
    return null;
  }
}

// ─── Cabal Finder — top traders for given token(s) ───────
// Uses Dune query #2848388 — top traders by token
export async function getTopTraders(
  tokenAddresses: string[]
): Promise<CabalTrader[]> {
  try {
    const rows = await executeDuneQuery(2848388, {
      token_address: tokenAddresses[0], // start with first token
    });

    return rows.slice(0, 50) as CabalTrader[];
  } catch {
    return [];
  }
}