import { StatCard } from "../../components/ui/StatCard";

const data = {
  pnl: {
    total_trades: 0,
    total_buys: 0,
    total_sells: 0,
    total_pnl_usd: null,
    win_rate: null,
    sol_balance: "0",
    token_count: 0,
    total_bought_usd: 0,
    total_sold_usd: 0,
    best_trade_usd: 0,
    total_fees_usd: 0,
    first_trade_at: null,
    last_trade_at: null,
  },
};

export default function Page() {
  return (
    <>
      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard
          label="Total Trades"
          value={data.pnl.total_trades?.toString() ?? "—"}
          sub={`${data.pnl.total_buys ?? 0} buys · ${data.pnl.total_sells ?? 0} sells`}
        />
        <StatCard
          label="Net PnL"
          value={
            data.pnl.total_pnl_usd != null
              ? `${data.pnl.total_pnl_usd >= 0 ? "+" : ""}$${Math.abs(data.pnl.total_pnl_usd).toLocaleString()}`
              : "Pending"
          }
          sub="last 30 days"
          positive={data.pnl.total_pnl_usd != null && data.pnl.total_pnl_usd > 0}
          negative={data.pnl.total_pnl_usd != null && data.pnl.total_pnl_usd < 0}
        />
        <StatCard
          label="Win Rate"
          value={
            data.pnl.win_rate != null
              ? `${(data.pnl.win_rate * 100).toFixed(1)}%`
              : "—"
          }
          positive={data.pnl.win_rate != null && data.pnl.win_rate >= 0.5}
          negative={data.pnl.win_rate != null && data.pnl.win_rate < 0.5}
        />
        <StatCard
          label="SOL Balance"
          value={`◎ ${data.pnl.sol_balance ?? "0"}`}
          sub={`${data.pnl.token_count ?? 0} tokens held`}
        />
      </div>

      {/* Extra Dune stats — only shown when Dune data is available */}
      {data.pnl.total_pnl_usd != null && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard
            label="Total Bought"
            value={`$${(data.pnl.total_bought_usd ?? 0).toLocaleString()}`}
          />
          <StatCard
            label="Total Sold"
            value={`$${(data.pnl.total_sold_usd ?? 0).toLocaleString()}`}
          />
          <StatCard
            label="Best Trade"
            value={`$${(data.pnl.best_trade_usd ?? 0).toLocaleString()}`}
            positive
          />
          <StatCard
            label="Fees Paid"
            value={`$${(data.pnl.total_fees_usd ?? 0).toLocaleString()}`}
            negative
          />
        </div>
      )}

      {/* Activity period */}
      {data.pnl.first_trade_at && data.pnl.last_trade_at && (
        <div className="rounded-xl border border-white/8 bg-zinc-900/60 px-5 py-4">
          <p className="mb-2 text-[11px] uppercase tracking-widest text-zinc-500">
            Activity Window
          </p>
          <div className="flex items-center gap-3 text-sm text-zinc-300">
            <span>
              First trade: <span className="text-white">{new Date(data.pnl.first_trade_at).toLocaleDateString()}</span>
            </span>
            <span className="text-zinc-600">→</span>
            <span>
              Last trade: <span className="text-white">{new Date(data.pnl.last_trade_at).toLocaleDateString()}</span>
            </span>
          </div>
        </div>
      )}
    </>
  );
}