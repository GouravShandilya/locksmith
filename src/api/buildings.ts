import type { Building, User } from "@/types/domain";
import type { BuildingInput } from "@/types/schemas";
import { ApiError, getDb, newId, persist, wait } from "./db";

export interface BuildingWithStats extends Building {
  managerName?: string;
  totalLockers: number;
  freeLockers: number;
}

const withStats = (b: Building): BuildingWithStats => {
  const db = getDb();
  const lockers = db.lockers.filter((l) => l.buildingId === b.id);
  return {
    ...b,
    managerName: db.users.find((u) => u.id === b.managerId)?.name,
    totalLockers: lockers.length,
    freeLockers: lockers.filter((l) => !l.subscriptionId).length,
  };
};

export async function listBuildings(): Promise<BuildingWithStats[]> {
  await wait();
  return getDb().buildings.map(withStats);
}

export async function getBuilding(id: string): Promise<BuildingWithStats> {
  await wait(150);
  const b = getDb().buildings.find((x) => x.id === id);
  if (!b) throw new ApiError("Building not found");
  return withStats(b);
}

export async function createBuilding(input: BuildingInput): Promise<Building> {
  await wait();
  const db = getDb();
  const building: Building = {
    id: newId("b"),
    name: input.name,
    address: input.address,
    city: input.city,
    status: "active",
    managerId: input.managerId || undefined,
    createdAt: new Date().toISOString(),
  };
  db.buildings.push(building);
  persist();
  return building;
}

export async function updateBuilding(id: string, patch: Partial<Building>): Promise<void> {
  await wait();
  const b = getDb().buildings.find((x) => x.id === id);
  if (!b) throw new ApiError("Building not found");
  Object.assign(b, patch);
  persist();
}

export async function deleteBuilding(id: string): Promise<void> {
  await wait();
  const db = getDb();
  if (db.subscriptions.some((s) => s.buildingId === id && s.status === "active")) {
    throw new ApiError("This building still has active subscriptions");
  }
  db.buildings = db.buildings.filter((b) => b.id !== id);
  db.devices = db.devices.filter((d) => d.buildingId !== id);
  db.lockers = db.lockers.filter((l) => l.buildingId !== id);
  db.users.forEach((u: User) => {
    if (u.buildingId === id) u.buildingId = undefined;
  });
  persist();
}
