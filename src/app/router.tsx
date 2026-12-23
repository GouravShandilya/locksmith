import type { ComponentType } from "react";
import { createBrowserRouter } from "react-router-dom";
import AppShell from "@/layouts/AppShell";
import { GuestOnly, RequireRole } from "./guards";

// every page is code split, pages just need a default export
const page = (load: () => Promise<{ default: ComponentType }>) => ({
  lazy: async () => ({ Component: (await load()).default }),
});

export const router = createBrowserRouter([
  { path: "/", ...page(() => import("@/features/landing")) },
  {
    element: <GuestOnly />,
    children: [{ path: "/login", ...page(() => import("@/features/auth")) }],
  },
  {
    path: "/app",
    element: <RequireRole role="customer" />,
    children: [
      {
        element: <AppShell />,
        children: [
          { index: true, ...page(() => import("@/features/customer/BuildingsPage")) },
          {
            path: "buildings/:buildingId/plans",
            ...page(() => import("@/features/customer/PricingPage")),
          },
          {
            path: "checkout/:buildingId/:planId",
            ...page(() => import("@/features/customer/CheckoutPage")),
          },
          { path: "lockers", ...page(() => import("@/features/customer/MyLockersPage")) },
          {
            path: "lockers/:lockerId",
            ...page(() => import("@/features/customer/LockerControlPage")),
          },
          { path: "invoices", ...page(() => import("@/features/billing/InvoicesPage")) },
        ],
      },
    ],
  },
  {
    path: "/manager",
    element: <RequireRole role="manager" />,
    children: [
      {
        element: <AppShell />,
        children: [
          { index: true, ...page(() => import("@/features/manager/SubscribersPage")) },
          { path: "activity", ...page(() => import("@/features/manager/ActivityPage")) },
        ],
      },
    ],
  },
  {
    path: "/admin",
    element: <RequireRole role="admin" />,
    children: [
      {
        element: <AppShell />,
        children: [
          { index: true, ...page(() => import("@/features/admin/DashboardPage")) },
          { path: "buildings", ...page(() => import("@/features/admin/BuildingsAdminPage")) },
          { path: "managers", ...page(() => import("@/features/admin/ManagersPage")) },
          { path: "lockers", ...page(() => import("@/features/admin/DevicesPage")) },
          { path: "lockers/:deviceId", ...page(() => import("@/features/admin/DeviceDetailPage")) },
          { path: "users", ...page(() => import("@/features/admin/UsersPage")) },
          { path: "users/:userId", ...page(() => import("@/features/admin/UserDetailPage")) },
          { path: "payments", ...page(() => import("@/features/billing/PaymentsPage")) },
        ],
      },
    ],
  },
  { path: "*", ...page(() => import("@/pages/NotFound")) },
]);
