// Format large numbers: 1400000 → $1.4M
export function formatUsd(value: number): string {
  if (!value) return "$0";
  if (value >= 1_000_000_000) return `$${(value / 1_000_000_000).toFixed(2)}B`;
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(2)}K`;
  return `$${value.toFixed(2)}`;
}

// Format token price with enough decimals
export function formatPrice(value: string | number): string {
  const n = Number(value);
  if (!n) return "$0";
  if (n >= 1) return `$${n.toFixed(2)}`;
  if (n >= 0.01) return `$${n.toFixed(4)}`;
  // Count leading zeros after decimal
  const str = n.toFixed(20);
  const match = str.match(/^0\.(0+)/);
  const zeros = match ? match[1].length : 0;
  return `$${n.toFixed(zeros + 4)}`;
}

// Format percent change with sign
export function formatChange(value: number): string {
  if (!value && value !== 0) return "—";
  const sign = value >= 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}%`;
}

// Shorten a wallet address: 0x1234...5678
export function shortenAddress(address: string, chars = 4): string {
  if (!address) return "";
  return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`;
}

// Chain ID → display name
export function chainName(chainId: string): string {
  const map: Record<string, string> = {
    solana: "Solana",
    ethereum: "Ethereum",
    base: "Base",
    bsc: "BSC",
    arbitrum: "Arbitrum",
    polygon: "Polygon",
    avalanche: "Avalanche",
  };
  return map[chainId] ?? chainId;
}

// Chain ID → color
export function chainColor(chainId: string): "cyan" | "green" | "yellow" | "gray" {
  const map: Record<string, "cyan" | "green" | "yellow" | "gray"> = {
    solana: "cyan",
    ethereum: "gray",
    base: "cyan",
    bsc: "yellow",
    arbitrum: "green",
  };
  return map[chainId] ?? "gray";
}