import type { ReactNode } from "react";
import { Card } from "./Card";
import { Skeleton } from "./Skeleton";

export function StatCard({
  label,
  value,
  icon,
  hint,
  loading,
}: {
  label: string;
  value: ReactNode;
  icon: ReactNode;
  hint?: string;
  loading?: boolean;
}) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <span className="text-[13px] text-muted">{label}</span>
        <span className="flex size-8 items-center justify-center rounded-lg bg-accent-soft text-accent">
          {icon}
        </span>
      </div>
      {loading ? (
        <Skeleton className="mt-3 h-8 w-24" />
      ) : (
        <div className="mt-3 text-3xl font-semibold tabular-nums">{value}</div>
      )}
      {hint && <div className="mt-1 text-xs text-muted">{hint}</div>}
    </Card>
  );
}
