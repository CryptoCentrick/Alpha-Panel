import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string;
  sub?: string;
  positive?: boolean;
  negative?: boolean;
  className?: string;
}

export function StatCard({ label, value, sub, positive, negative, className }: StatCardProps) {
  return (
    <div className={cn("rounded-xl border border-white/8 bg-zinc-900/60 p-4", className)}>
      <p className="mb-1 text-[11px] uppercase tracking-widest text-zinc-500">{label}</p>
      <p
        className={cn(
          "text-2xl font-bold tabular-nums",
          positive && "text-emerald-400",
          negative && "text-red-400",
          !positive && !negative && "text-white"
        )}
      >
        {value}
      </p>
      {sub && <p className="mt-0.5 text-xs text-zinc-500">{sub}</p>}
    </div>
  );
}