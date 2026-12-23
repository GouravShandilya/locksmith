import type { Invoice, Plan, Subscription } from "@/types/domain";
import { ApiError, getDb, newId, persist, wait } from "./db";

export async function listPlans(): Promise<Plan[]> {
  await wait(150);
  return getDb().plans;
}

export async function getPlan(id: string): Promise<Plan> {
  await wait(100);
  const plan = getDb().plans.find((p) => p.id === id);
  if (!plan) throw new ApiError("Plan not found");
  return plan;
}

export async function checkout(userId: string, buildingId: string, planId: string) {
  await wait(900);
  const db = getDb();
  const plan = db.plans.find((p) => p.id === planId);
  if (!plan) throw new ApiError("Plan not found");

  const locker = db.lockers.find(
    (l) =>
      l.buildingId === buildingId &&
      l.size === plan.size &&
      !l.subscriptionId &&
      db.devices.find((d) => d.id === l.deviceId)?.status === "online",
  );
  if (!locker) throw new ApiError(`No ${plan.size} lockers are free in this building`);

  const now = Date.now();
  const sub: Subscription = {
    id: newId("sub"),
    userId,
    lockerId: locker.id,
    buildingId,
    planId,
    startedAt: new Date(now).toISOString(),
    endsAt: new Date(now + plan.durationDays * 86_400_000).toISOString(),
    status: "active",
  };
  const invoice: Invoice = {
    id: newId("inv"),
    number: `INV-${1040 + db.invoices.length}`,
    userId,
    subscriptionId: sub.id,
    description: `${plan.name} locker, ${plan.durationDays} days`,
    amount: plan.price,
    status: "paid",
    issuedAt: sub.startedAt,
  };
  locker.subscriptionId = sub.id;
  db.subscriptions.push(sub);
  db.invoices.push(invoice);
  db.activity.unshift({
    id: newId("act"),
    userId,
    lockerId: locker.id,
    buildingId,
    action: "subscribed",
    at: sub.startedAt,
  });
  persist();
  return { subscription: sub, invoice, locker };
}

export async function cancelSubscription(subscriptionId: string): Promise<void> {
  await wait();
  const db = getDb();
  const sub = db.subscriptions.find((s) => s.id === subscriptionId);
  if (!sub) throw new ApiError("Subscription not found");
  sub.status = "cancelled";
  const locker = db.lockers.find((l) => l.id === sub.lockerId);
  if (locker) {
    locker.subscriptionId = undefined;
    locker.state = "locked";
  }
  persist();
}

export async function listInvoices(userId?: string) {
  await wait();
  const db = getDb();
  return db.invoices
    .filter((i) => !userId || i.userId === userId)
    .sort((a, b) => b.issuedAt.localeCompare(a.issuedAt))
    .map((i) => ({
      ...i,
      userName: db.users.find((u) => u.id === i.userId)?.name ?? "Unknown",
    }));
}

export async function listMySubscriptions(userId: string) {
  await wait();
  const db = getDb();
  return db.subscriptions
    .filter((s) => s.userId === userId && s.status === "active")
    .map((s) => {
      const locker = db.lockers.find((l) => l.id === s.lockerId)!;
      return {
        ...s,
        locker,
        plan: db.plans.find((p) => p.id === s.planId)!,
        buildingName: db.buildings.find((b) => b.id === s.buildingId)?.name ?? "Unknown",
        deviceLabel: db.devices.find((d) => d.id === locker.deviceId)?.label ?? "",
        deviceStatus: db.devices.find((d) => d.id === locker.deviceId)?.status ?? "offline",
      };
    });
}
