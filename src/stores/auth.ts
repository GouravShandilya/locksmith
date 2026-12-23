import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Role, User } from "@/types/domain";

interface AuthState {
  user: User | null;
  signIn: (user: User) => void;
  signOut: () => void;
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      signIn: (user) => set({ user }),
      signOut: () => set({ user: null }),
    }),
    { name: "locksmith-session" },
  ),
);

export const homeFor = (role: Role) =>
  ({ customer: "/app", manager: "/manager", admin: "/admin" })[role];
