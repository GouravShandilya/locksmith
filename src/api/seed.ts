import type {
  Activity,
  ActivityAction,
  Building,
  Device,
  Invoice,
  Locker,
  LockerSize,
  Plan,
  Subscription,
  User,
} from "@/types/domain";

export interface Database {
  users: User[];
  buildings: Building[];
  plans: Plan[];
  devices: Device[];
  lockers: Locker[];
  subscriptions: Subscription[];
  invoices: Invoice[];
  activity: Activity[];
}

export const DEMO_IDS = {
  customer: "u-customer",
  manager: "u-manager",
  admin: "u-admin",
} as const;

// small deterministic prng so the seed looks the same on every fresh load
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const DAY = 86_400_000;
const daysAgo = (n: number) => new Date(Date.now() - n * DAY).toISOString();

const firstNames = [
  "Aarav",
  "Diya",
  "Kabir",
  "Meera",
  "Rohan",
  "Isha",
  "Vihaan",
  "Ananya",
  "Arjun",
  "Kiara",
  "Dev",
  "Naina",
  "Reyansh",
  "Tara",
  "Yash",
  "Sana",
  "Ishaan",
  "Pooja",
  "Neil",
  "Zoya",
];
const lastNames = [
  "Mehta",
  "Sharma",
  "Kapoor",
  "Iyer",
  "Nair",
  "Singh",
  "Verma",
  "Rao",
  "Gupta",
  "Joshi",
  "Khanna",
  "Bose",
];

const buildingSeeds: [string, string, string][] = [
  ["Orchid Tower", "12 MG Road", "Bengaluru"],
  ["Harbour Point", "48 Marine Drive", "Mumbai"],
  ["Cyber Hub Annex", "Sector 24", "Gurugram"],
  ["Lakeview Residency", "7 Jubilee Hills", "Hyderabad"],
  ["Central Plaza", "3 Park Street", "Kolkata"],
  ["Techpark One", "Hinjewadi Phase 2", "Pune"],
];

export const plans: Plan[] = [
  {
    id: "plan-small",
    name: "Compact",
    size: "small",
    durationDays: 30,
    price: 19,
    features: ["Small locker", "30 days access", "Unlimited opens", "Email receipts"],
  },
  {
    id: "plan-medium",
    name: "Standard",
    size: "medium",
    durationDays: 30,
    price: 39,
    popular: true,
    features: [
      "Medium locker",
      "30 days access",
      "Unlimited opens",
      "One-time access codes",
      "Priority support",
    ],
  },
  {
    id: "plan-large",
    name: "Spacious",
    size: "large",
    durationDays: 30,
    price: 69,
    features: [
      "Large locker",
      "30 days access",
      "Unlimited opens",
      "One-time access codes",
      "Priority support",
    ],
  },
  {
    id: "plan-quarter",
    name: "Standard Quarterly",
    size: "medium",
    durationDays: 90,
    price: 99,
    features: [
      "Medium locker",
      "90 days access",
      "Save 15%",
      "One-time access codes",
      "Priority support",
    ],
  },
];

export function buildSeed(): Database {
  const rand = mulberry32(42);
  const pick = <T>(list: T[]) => list[Math.floor(rand() * list.length)] as T;

  const users: User[] = [
    {
      id: DEMO_IDS.admin,
      name: "Riya Kapoor",
      email: "admin@locksmith.dev",
      phone: "+91 98100 00001",
      role: "admin",
      status: "active",
      createdAt: daysAgo(400),
    },
    {
      id: DEMO_IDS.manager,
      name: "Sameer Iyer",
      email: "manager@locksmith.dev",
      phone: "+91 98100 00002",
      role: "manager",
      status: "active",
      createdAt: daysAgo(300),
      buildingId: "b-1",
    },
    {
      id: DEMO_IDS.customer,
      name: "Aarav Mehta",
      email: "customer@locksmith.dev",
      phone: "+91 98100 00003",
      role: "customer",
      status: "active",
      createdAt: daysAgo(120),
    },
  ];

  const buildings: Building[] = buildingSeeds.map(([name, address, city], i) => ({
    id: `b-${i + 1}`,
    name,
    address,
    city,
    status: i === 5 ? "inactive" : "active",
    managerId: i === 0 ? DEMO_IDS.manager : undefined,
    createdAt: daysAgo(380 - i * 40),
  }));

  // a few more managers, each taking one of the remaining buildings
  ["Nisha Rao", "Karan Joshi", "Leela Bose"].forEach((name, i) => {
    const building = buildings[i + 1]!;
    const id = `u-mgr-${i + 1}`;
    users.push({
      id,
      name,
      email: `${name.split(" ")[0]!.toLowerCase()}@locksmith.dev`,
      phone: `+91 98200 0010${i}`,
      role: "manager",
      status: "active",
      createdAt: daysAgo(250 - i * 30),
      buildingId: building.id,
    });
    building.managerId = id;
  });

  for (let i = 0; i < 24; i++) {
    const first = pick(firstNames);
    const last = pick(lastNames);
    users.push({
      id: `u-${i + 1}`,
      name: `${first} ${last}`,
      email: `${first}.${last}${i}@mail.com`.toLowerCase(),
      phone: `+91 99${Math.floor(rand() * 90000000 + 10000000)}`,
      role: "customer",
      status: i % 11 === 10 ? "suspended" : "active",
      createdAt: daysAgo(Math.floor(rand() * 100) + 5),
    });
  }

  const devices: Device[] = [];
  const lockers: Locker[] = [];
  const sizes: LockerSize[] = ["small", "medium", "medium", "large"];

  buildings.forEach((b, bi) => {
    for (let d = 0; d < 2; d++) {
      const deviceId = `dev-${bi + 1}${d + 1}`;
      const status = bi === 5 ? "inactive" : bi === 3 && d === 1 ? "offline" : "online";
      devices.push({
        id: deviceId,
        buildingId: b.id,
        label: `${b.name.split(" ")[0]} bank ${String.fromCharCode(65 + d)}`,
        status,
        protocol: pick(["mqtt", "ble", "serial"] as const),
        createdAt: daysAgo(300 - bi * 20 - d * 5),
      });
      for (let n = 1; n <= 12; n++) {
        lockers.push({
          id: `${deviceId}-l${n}`,
          deviceId,
          buildingId: b.id,
          number: n,
          size: sizes[(n - 1) % sizes.length]!,
          state: "locked",
        });
      }
    }
  });

  const subscriptions: Subscription[] = [];
  const invoices: Invoice[] = [];
  let invoiceNo = 1040;

  const subscribe = (userId: string, locker: Locker, plan: Plan, startedDaysAgo: number) => {
    const id = `sub-${subscriptions.length + 1}`;
    const startedAt = daysAgo(startedDaysAgo);
    const endsAt = new Date(new Date(startedAt).getTime() + plan.durationDays * DAY).toISOString();
    const expired = new Date(endsAt).getTime() < Date.now();
    subscriptions.push({
      id,
      userId,
      lockerId: locker.id,
      buildingId: locker.buildingId,
      planId: plan.id,
      startedAt,
      endsAt,
      status: expired ? "expired" : "active",
    });
    if (!expired) locker.subscriptionId = id;
    invoices.push({
      id: `inv-${invoices.length + 1}`,
      number: `INV-${invoiceNo++}`,
      userId,
      subscriptionId: id,
      description: `${plan.name} locker, ${plan.durationDays} days`,
      amount: plan.price,
      status: rand() > 0.9 ? "pending" : "paid",
      issuedAt: startedAt,
    });
  };

  const fits = (size: LockerSize) => plans.find((p) => p.size === size)!;
  const free = (buildingId: string, size?: LockerSize) =>
    lockers.find(
      (l) => l.buildingId === buildingId && !l.subscriptionId && (!size || l.size === size),
    );

  // the demo customer gets two lockers in different buildings
  const demoA = free("b-1", "medium")!;
  subscribe(DEMO_IDS.customer, demoA, plans[1]!, 9);
  const demoB = free("b-2", "small")!;
  subscribe(DEMO_IDS.customer, demoB, plans[0]!, 4);
  subscribe(
    DEMO_IDS.customer,
    lockers.find((l) => l.buildingId === "b-3" && l.size === "large")!,
    plans[2]!,
    62,
  );

  users
    .filter((u) => u.role === "customer" && u.id !== DEMO_IDS.customer)
    .forEach((u, i) => {
      if (i % 5 === 4) return;
      // most people rent once, a few rent a second locker in another building
      const rentals = i % 3 === 0 ? 2 : 1;
      for (let r = 0; r < rentals; r++) {
        const building = buildings[(i + r * 2) % 5]!;
        const size = pick(sizes);
        const locker = free(building.id, size);
        if (!locker) continue;
        subscribe(u.id, locker, fits(size), Math.floor(rand() * 34) + 1);
      }
    });

  const activity: Activity[] = [];
  const actions: ActivityAction[] = [
    "opened",
    "locked",
    "opened",
    "locked",
    "code_generated",
    "failed",
  ];
  const active = subscriptions.filter((s) => s.status === "active");
  for (let i = 0; i < 90; i++) {
    const sub = pick(active);
    activity.push({
      id: `act-${i + 1}`,
      userId: sub.userId,
      lockerId: sub.lockerId,
      buildingId: sub.buildingId,
      action: pick(actions),
      at: new Date(Date.now() - Math.floor(rand() * 14 * DAY)).toISOString(),
    });
  }
  activity.sort((a, b) => b.at.localeCompare(a.at));

  return { users, buildings, plans, devices, lockers, subscriptions, invoices, activity };
}
