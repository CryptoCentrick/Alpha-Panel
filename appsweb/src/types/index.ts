// The user object stored after Telegram login
export interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  auth_date: number;
  hash: string;
}

// Subscription tiers
export type SubscriptionTier = "free" | "basic" | "pro";

export interface UserSubscription {
  userId: number;
  tier: SubscriptionTier;
  expiresAt: Date | null;
  referralCode: string;
}

// Token data shape from DexScreener
export interface TokenData {
  address: string;
  name: string;
  symbol: string;
  priceUsd: string;
  volume24h: number;
  priceChange24h: number;
  liquidity: number;
  marketCap: number;
  chainId: string;
}

// Wallet PnL shape
export interface WalletPnL {
  address: string;
  totalPnl: number;
  winRate: number;
  totalTrades: number;
  bestTrade: number;
  worstTrade: number;
}