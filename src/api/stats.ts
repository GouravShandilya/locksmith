import { getDb, wait } from "./db";

const DAY = 86_400_000;

export async function getDashboardStats() {
  await wait();
  const db = getDb();
  const activeSubs = db.subscriptions.filter((s) => s.status === "active");

  const revenueByDay = Array.from({ length: 14 }, (_, i) => {
    const day = new Date(Date.now() - (13 - i) * DAY);
    const key = day.toDateString();
    const total = db.invoices
      .filter((inv) => inv.status === "paid" && new Date(inv.issuedAt).toDateString() === key)
      .reduce((sum, inv) => sum + inv.amount, 0);
    return {
      label: day.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      revenue: total,
    };
  });

  const occupancy = db.buildings
    .filter((b) => b.status === "active")
    .map((b) => {
      const lockers = db.lockers.filter((l) => l.buildingId === b.id);
      return {
        name: b.name.split(" ")[0]!,
        occupied: lockers.filter((l) => l.subscriptionId).length,
        free: lockers.filter((l) => !l.subscriptionId).length,
      };
    });

  const monthStart = Date.now() - 30 * DAY;
  return {
    totalUsers: db.users.filter((u) => u.role === "customer").length,
    activeSubscriptions: activeSubs.length,
    totalLockers: db.lockers.length,
    occupancyRate: Math.round(
      (db.lockers.filter((l) => l.subscriptionId).length / db.lockers.length) * 100,
    ),
    monthlyRevenue: db.invoices
      .filter((i) => i.status === "paid" && new Date(i.issuedAt).getTime() > monthStart)
      .reduce((sum, i) => sum + i.amount, 0),
    devicesOnline: db.devices.filter((d) => d.status === "online").length,
    devicesTotal: db.devices.length,
    revenueByDay,
    occupancy,
  };
}

export async function listActivity(
  opts: { buildingId?: string; userId?: string; limit?: number } = {},
) {
  await wait(200);
  const db = getDb();
  return db.activity
    .filter(
      (a) =>
        (!opts.buildingId || a.buildingId === opts.buildingId) &&
        (!opts.userId || a.userId === opts.userId),
    )
    .slice(0, opts.limit ?? 200)
    .map((a) => {
      const locker = db.lockers.find((l) => l.id === a.lockerId);
      return {
        ...a,
        userName: db.users.find((u) => u.id === a.userId)?.name ?? "Unknown",
        buildingName: db.buildings.find((b) => b.id === a.buildingId)?.name ?? "Unknown",
        lockerNumber: locker?.number,
      };
    });
}

export async function listSubscribers(buildingId: string) {
  await wait();
  const db = getDb();
  return db.subscriptions
    .filter((s) => s.buildingId === buildingId)
    .map((s) => {
      const user = db.users.find((u) => u.id === s.userId);
      return {
        ...s,
        userName: user?.name ?? "Unknown",
        userEmail: user?.email ?? "",
        planName: db.plans.find((p) => p.id === s.planId)?.name ?? "",
        lockerNumber: db.lockers.find((l) => l.id === s.lockerId)?.number,
      };
    })
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt));
}
