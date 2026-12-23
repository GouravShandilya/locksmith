import { RiLockFill } from "@remixicon/react";

export function Logo({ className }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-2 font-semibold tracking-tight ${className ?? ""}`}
    >
      <span className="flex size-7 items-center justify-center rounded-lg bg-accent text-accent-fg">
        <RiLockFill size={14} />
      </span>
      Locksmith
    </span>
  );
}
