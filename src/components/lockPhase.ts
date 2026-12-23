import type { LockPhase } from "@/api/lockSimulator";

export const phaseLabel: Record<LockPhase, string> = {
  idle: "Locked",
  opening: "Opening...",
  open: "Open",
  timeout: "No response",
};
