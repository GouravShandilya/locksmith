import { RiAlarmWarningLine, RiLockFill, RiLockUnlockFill } from "@remixicon/react";
import { cn } from "@/lib/cn";
import type { LockPhase } from "@/api/lockSimulator";

export const phaseLabel: Record<LockPhase, string> = {
  idle: "Locked",
  opening: "Opening...",
  open: "Open",
  timeout: "No response",
};

export function LockDoor({ number, phase, large }: { number: number; phase: LockPhase; large?: boolean }) {
  const open = phase === "open";
  const failed = phase === "timeout";

  return (
    <div
      className={cn(
        "relative flex flex-col items-center justify-between rounded-2xl border-2 transition-colors duration-300",
        large ? "h-72 w-52 p-5" : "h-28 w-20 p-2.5",
        open && "animate-pulse-ring border-success bg-success-soft text-success",
        failed && "border-danger bg-danger-soft text-danger",
        phase === "opening" && "border-accent bg-accent-soft text-accent",
        phase === "idle" && "border-line bg-surface-2 text-muted",
      )}
    >
      <span className={cn("font-semibold tabular-nums", large ? "text-2xl" : "text-sm")}>
        {String(number).padStart(2, "0")}
      </span>
      <span className={cn(phase === "opening" && "animate-pulse")}>
        {failed ? (
          <RiAlarmWarningLine size={large ? 48 : 20} />
        ) : open ? (
          <RiLockUnlockFill size={large ? 48 : 20} />
        ) : (
          <RiLockFill size={large ? 48 : 20} />
        )}
      </span>
      <span className={cn("rounded-full bg-black/10 px-2 py-0.5 text-[10px]", large && "text-xs")}>
        {phaseLabel[phase]}
      </span>
    </div>
  );
}
