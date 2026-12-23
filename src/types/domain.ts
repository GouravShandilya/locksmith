export type Role = "customer" | "manager" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  status: "active" | "suspended";
  createdAt: string;
  buildingId?: string;
}

export interface Building {
  id: string;
  name: string;
  address: string;
  city: string;
  status: "active" | "inactive";
  managerId?: string;
  createdAt: string;
}

export type LockerSize = "small" | "medium" | "large";

export interface Plan {
  id: string;
  name: string;
  size: LockerSize;
  durationDays: number;
  price: number;
  features: string[];
  popular?: boolean;
}

export type DeviceStatus = "online" | "offline" | "inactive";

export interface Device {
  id: string;
  buildingId: string;
  label: string;
  status: DeviceStatus;
  protocol: "mqtt" | "ble" | "serial";
  createdAt: string;
}

export type LockState = "locked" | "open";

export interface Locker {
  id: string;
  deviceId: string;
  buildingId: string;
  number: number;
  size: LockerSize;
  state: LockState;
  subscriptionId?: string;
}

export interface Subscription {
  id: string;
  userId: string;
  lockerId: string;
  buildingId: string;
  planId: string;
  startedAt: string;
  endsAt: string;
  status: "active" | "expired" | "cancelled";
}

export interface Invoice {
  id: string;
  number: string;
  userId: string;
  subscriptionId: string;
  description: string;
  amount: number;
  status: "paid" | "pending" | "refunded";
  issuedAt: string;
}

export type ActivityAction = "opened" | "locked" | "failed" | "code_generated" | "subscribed";

export interface Activity {
  id: string;
  userId: string;
  lockerId: string;
  buildingId: string;
  action: ActivityAction;
  at: string;
}
