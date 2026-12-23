import type { Role, User } from "@/types/domain";
import { ApiError, getDb, wait } from "./db";
import { DEMO_IDS } from "./seed";

export async function login(email: string): Promise<User> {
  await wait();
  const user = getDb().users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) throw new ApiError("No account found for that email");
  if (user.status === "suspended") throw new ApiError("This account is suspended");
  return user;
}

export async function loginAsDemo(role: Role): Promise<User> {
  await wait(150);
  return getDb().users.find((u) => u.id === DEMO_IDS[role])!;
}
