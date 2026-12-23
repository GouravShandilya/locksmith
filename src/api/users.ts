import type { User } from "@/types/domain";
import type { ManagerInput } from "@/types/schemas";
import { ApiError, getDb, newId, persist, wait } from "./db";

export async function listUsers(role: User["role"]) {
  await wait();
  const db = getDb();
  return db.users
    .filter((u) => u.role === role)
    .map((u) => ({
      ...u,
      buildingName: db.buildings.find((b) => b.id === u.buildingId)?.name,
      activeLockers: db.subscriptions.filter((s) => s.userId === u.id && s.status === "active")
        .length,
    }));
}

export async function getUserDetail(id: string) {
  await wait(150);
  const db = getDb();
  const user = db.users.find((u) => u.id === id);
  if (!user) throw new ApiError("User not found");
  const subscriptions = db.subscriptions
    .filter((s) => s.userId === id)
    .map((s) => ({
      ...s,
      planName: db.plans.find((p) => p.id === s.planId)?.name ?? "",
      buildingName: db.buildings.find((b) => b.id === s.buildingId)?.name ?? "",
      lockerNumber: db.lockers.find((l) => l.id === s.lockerId)?.number,
    }));
  const invoices = db.invoices.filter((i) => i.userId === id);
  const activity = db.activity.filter((a) => a.userId === id).slice(0, 8);
  return { user, subscriptions, invoices, activity };
}

export async function setUserStatus(id: string, status: User["status"]) {
  await wait(200);
  const user = getDb().users.find((u) => u.id === id);
  if (!user) throw new ApiError("User not found");
  user.status = status;
  persist();
}

export async function createManager(input: ManagerInput): Promise<User> {
  await wait();
  const db = getDb();
  if (db.users.some((u) => u.email.toLowerCase() === input.email.toLowerCase())) {
    throw new ApiError("A user with this email already exists");
  }
  const manager: User = {
    id: newId("u-mgr"),
    name: input.name,
    email: input.email,
    phone: input.phone,
    role: "manager",
    status: "active",
    createdAt: new Date().toISOString(),
    buildingId: input.buildingId || undefined,
  };
  db.users.push(manager);
  if (input.buildingId) {
    const building = db.buildings.find((b) => b.id === input.buildingId);
    if (building) building.managerId = manager.id;
  }
  persist();
  return manager;
}

export async function assignManager(managerId: string, buildingId: string | null) {
  await wait(200);
  const db = getDb();
  const manager = db.users.find((u) => u.id === managerId);
  if (!manager) throw new ApiError("Manager not found");
  db.buildings.forEach((b) => {
    if (b.managerId === managerId) b.managerId = undefined;
  });
  manager.buildingId = buildingId ?? undefined;
  if (buildingId) {
    const building = db.buildings.find((b) => b.id === buildingId);
    if (building) building.managerId = managerId;
  }
  persist();
}

export async function deleteManager(id: string) {
  await wait();
  const db = getDb();
  db.users = db.users.filter((u) => u.id !== id);
  db.buildings.forEach((b) => {
    if (b.managerId === id) b.managerId = undefined;
  });
  persist();
}
