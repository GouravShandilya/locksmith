import type { Device, Locker } from "@/types/domain";
import type { DeviceInput } from "@/types/schemas";
import { ApiError, getDb, newId, persist, wait } from "./db";

export interface DeviceWithMeta extends Device {
  buildingName: string;
  lockerCount: number;
  occupied: number;
}

const withMeta = (d: Device): DeviceWithMeta => {
  const db = getDb();
  const lockers = db.lockers.filter((l) => l.deviceId === d.id);
  return {
    ...d,
    buildingName: db.buildings.find((b) => b.id === d.buildingId)?.name ?? "Unknown",
    lockerCount: lockers.length,
    occupied: lockers.filter((l) => l.subscriptionId).length,
  };
};

export async function listDevices(): Promise<DeviceWithMeta[]> {
  await wait();
  return getDb().devices.map(withMeta);
}

export async function getDevice(id: string) {
  await wait(150);
  const db = getDb();
  const device = db.devices.find((d) => d.id === id);
  if (!device) throw new ApiError("Device not found");
  const lockers = db.lockers
    .filter((l) => l.deviceId === id)
    .sort((a, b) => a.number - b.number)
    .map((l) => {
      const sub = db.subscriptions.find((s) => s.id === l.subscriptionId);
      const owner = db.users.find((u) => u.id === sub?.userId);
      return { ...l, ownerName: owner?.name, endsAt: sub?.endsAt };
    });
  return { device: withMeta(device), lockers };
}

export async function createDevice(input: DeviceInput): Promise<Device> {
  await wait();
  const db = getDb();
  const device: Device = {
    id: newId("dev"),
    buildingId: input.buildingId,
    label: input.label,
    protocol: input.protocol,
    status: "online",
    createdAt: new Date().toISOString(),
  };
  const sizes = ["small", "medium", "medium", "large"] as const;
  const lockers: Locker[] = Array.from({ length: input.lockerCount }, (_, i) => ({
    id: `${device.id}-l${i + 1}`,
    deviceId: device.id,
    buildingId: input.buildingId,
    number: i + 1,
    size: sizes[i % sizes.length]!,
    state: "locked",
  }));
  db.devices.push(device);
  db.lockers.push(...lockers);
  persist();
  return device;
}

export async function deleteDevice(id: string): Promise<void> {
  await wait();
  const db = getDb();
  if (db.lockers.some((l) => l.deviceId === id && l.subscriptionId)) {
    throw new ApiError("Unassign the occupied lockers before removing this device");
  }
  db.devices = db.devices.filter((d) => d.id !== id);
  db.lockers = db.lockers.filter((l) => l.deviceId !== id);
  persist();
}

export async function setDeviceStatus(id: string, status: Device["status"]) {
  await wait(150);
  const device = getDb().devices.find((d) => d.id === id);
  if (!device) throw new ApiError("Device not found");
  device.status = status;
  persist();
}

export async function getLockerDetail(lockerId: string) {
  await wait(150);
  const db = getDb();
  const locker = db.lockers.find((l) => l.id === lockerId);
  if (!locker) throw new ApiError("Locker not found");
  const sub = db.subscriptions.find((s) => s.id === locker.subscriptionId);
  const device = db.devices.find((d) => d.id === locker.deviceId)!;
  return {
    locker,
    device,
    subscription: sub,
    plan: db.plans.find((p) => p.id === sub?.planId),
    buildingName: db.buildings.find((b) => b.id === locker.buildingId)?.name ?? "",
    activity: db.activity.filter((a) => a.lockerId === lockerId).slice(0, 10),
  };
}
