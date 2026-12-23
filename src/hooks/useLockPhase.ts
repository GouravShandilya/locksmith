import { useCallback, useSyncExternalStore } from "react";
import { getPhase, subscribeToLocks, type LockPhase } from "@/api/lockSimulator";

export function useLockPhase(lockerId: string): LockPhase {
  const subscribe = useCallback((cb: () => void) => subscribeToLocks(cb), []);
  return useSyncExternalStore(subscribe, () => getPhase(lockerId));
}
