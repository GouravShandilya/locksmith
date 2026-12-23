import { RiLockFill, RiLockUnlockFill } from "@remixicon/react";
import { cn } from "@/lib/cn";

// purely decorative grid for the hero, a few doors are "open"
const doors = Array.from({ length: 24 }, (_, i) => ({
  n: i + 1,
  open: [3, 8, 14, 19].includes(i),
  taken: [0, 1, 4, 6, 7, 10, 11, 13, 16, 18, 20, 22].includes(i),
}));

export function LockerWallArt() {
  return (
    <div
      aria-hidden
      className="grid grid-cols-6 gap-2.5 rounded-3xl border border-line bg-surface p-4 shadow-card"
    >
      {doors.map((d) => (
        <div
          key={d.n}
          className={cn(
            "flex aspect-[3/4] flex-col items-center justify-between rounded-lg border p-1.5 text-[10px]",
            d.open
              ? "animate-pulse-ring border-success/60 bg-success-soft text-success"
              : d.taken
                ? "border-line bg-surface-2 text-muted"
                : "border-dashed border-line text-muted/60",
          )}
        >
          <span className="tabular-nums">{String(d.n).padStart(2, "0")}</span>
          {d.open ? <RiLockUnlockFill size={14} /> : <RiLockFill size={14} />}
        </div>
      ))}
    </div>
  );
}
