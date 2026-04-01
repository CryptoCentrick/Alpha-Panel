import { cn } from "@/lib/utils";

export function Card({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-white/8 bg-zinc-900/60 backdrop-blur-sm",
        className
      )}
    >
      {children}
    </div>
  );
}