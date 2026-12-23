import type { ActivityAction } from "@/types/domain";
import { ApiError, getDb, newId, persist } from "./db";

// Stands in for the socket connection the real hardware used.
// A request goes "opening" -> "open" (or "timeout"), and the door relocks on its own later.

export type LockPhase = "idle" | "opening" | "open" | "timeout";

export interface LockEvent {
  lockerId: string;
  phase: LockPhase;
  at: number;
}

type Listener = (event: LockEvent) => void;

const listeners = new Set<Listener>();
const phases = new Map<string, LockPhase>();

const OPEN_DELAY = [900, 1800];
const RELOCK_AFTER = 9000;
const FAILURE_RATE = 0.12;

export const subscribeToLocks = (fn: Listener) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};

export const getPhase = (lockerId: string): LockPhase => phases.get(lockerId) ?? "idle";

function emit(lockerId: string, phase: LockPhase) {
  phases.set(lockerId, phase);
  const event: LockEvent = { lockerId, phase, at: Date.now() };
  listeners.forEach((fn) => fn(event));
}

function log(lockerId: string, userId: string, action: ActivityAction) {
  const db = getDb();
  const locker = db.lockers.find((l) => l.id === lockerId);
  if (!locker) return;
  db.activity.unshift({
    id: newId("act"),
    userId,
    lockerId,
    buildingId: locker.buildingId,
    action,
    at: new Date().toISOString(),
  });
  persist();
}

export function requestOpen(lockerId: string, userId: string) {
  const db = getDb();
  const locker = db.lockers.find((l) => l.id === lockerId);
  if (!locker) throw new ApiError("Locker not found");
  const device = db.devices.find((d) => d.id === locker.deviceId);
  if (device?.status !== "online") throw new ApiError("This locker bank is offline right now");
  if (getPhase(lockerId) === "opening") return;

  emit(lockerId, "opening");
  const delay = OPEN_DELAY[0]! + Math.random() * (OPEN_DELAY[1]! - OPEN_DELAY[0]!);

  setTimeout(() => {
    if (Math.random() < FAILURE_RATE) {
      emit(lockerId, "timeout");
      log(lockerId, userId, "failed");
      setTimeout(() => emit(lockerId, "idle"), 4000);
      return;
    }
    locker.state = "open";
    persist();
    emit(lockerId, "open");
    log(lockerId, userId, "opened");

    setTimeout(() => {
      locker.state = "locked";
      persist();
      emit(lockerId, "idle");
      log(lockerId, userId, "locked");
    }, RELOCK_AFTER);
  }, delay);
}

export function generateAccessCode(lockerId: string, userId: string): string {
  log(lockerId, userId, "code_generated");
  return String(Math.floor(100000 + Math.random() * 900000));
}
