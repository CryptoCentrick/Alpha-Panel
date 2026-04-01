const DEXSCREENER_BASE = "https://api.dexscreener.com";

// ─── Types ───────────────────────────────────────────────
export interface DexToken {
  chainId: string;
  dexId: string;
  url: string;
  pairAddress: string;
  baseToken: {
    address: string;
    name: string;
    symbol: string;
  };
  quoteToken: {
    symbol: string;
  };
  priceNative: string;
  priceUsd: string;
  volume: { h24: number; h6: number; h1: number; m5: number };
  priceChange: { h24: number; h6: number; h1: number; m5: number };
  liquidity: { usd: number };
  marketCap: number;
  fdv: number;
  txns: {
    h24: { buys: number; sells: number };
  };
}

export interface TrendingToken {
  chainId: string;
  tokenAddress: string;
  description?: string;
  icon?: string;
  links?: { url: string; type: string }[];
}

// ─── Fetch token data by contract address ────────────────
export async function getTokenByAddress(
  chainId: string,
  address: string
): Promise<DexToken | null> {
  try {
    const res = await fetch(
      `${DEXSCREENER_BASE}/latest/dex/tokens/${address}`,
      { next: { revalidate: 30 } } // cache for 30 seconds
    );

    if (!res.ok) return null;
    const data = await res.json();

    // DexScreener returns an array of pairs — return the most liquid one
    const pairs: DexToken[] = data.pairs ?? [];
    if (pairs.length === 0) return null;

    return pairs.sort((a, b) => (b.liquidity?.usd ?? 0) - (a.liquidity?.usd ?? 0))[0];
  } catch {
    return null;
  }
}

// ─── Search tokens by name or symbol ─────────────────────
export async function searchTokens(query: string): Promise<DexToken[]> {
  try {
    const res = await fetch(
      `${DEXSCREENER_BASE}/latest/dex/search?q=${encodeURIComponent(query)}`,
      { next: { revalidate: 30 } }
    );

    if (!res.ok) return [];
    const data = await res.json();
    return data.pairs ?? [];
  } catch {
    return [];
  }
}

// ─── Get trending tokens ──────────────────────────────────
export async function getTrendingTokens(): Promise<TrendingToken[]> {
  try {
    const res = await fetch(
      `${DEXSCREENER_BASE}/token-profiles/latest/v1`,
      { next: { revalidate: 60 } } // cache for 60 seconds
    );

    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data.slice(0, 20) : [];
  } catch {
    return [];
  }
}

// ─── Get multiple pairs by addresses ─────────────────────
export async function getPairsByAddresses(
  addresses: string[]
): Promise<DexToken[]> {
  try {
    const joined = addresses.slice(0, 30).join(","); // max 30
    const res = await fetch(
      `${DEXSCREENER_BASE}/latest/dex/pairs/solana/${joined}`,
      { next: { revalidate: 30 } }
    );

    if (!res.ok) return [];
    const data = await res.json();
    return data.pairs ?? [];
  } catch {
    return [];
  }
}