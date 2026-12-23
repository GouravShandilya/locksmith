import type { ReactNode } from "react";
import {
  RiBankCardLine,
  RiBuilding2Line,
  RiDashboardLine,
  RiHistoryLine,
  RiLockLine,
  RiReceiptLine,
  RiServerLine,
  RiTeamLine,
  RiUserStarLine,
} from "@remixicon/react";
import type { Role } from "@/types/domain";

export interface NavItem {
  to: string;
  label: string;
  icon: ReactNode;
  end?: boolean;
}

const size = 18;

export const navByRole: Record<Role, NavItem[]> = {
  customer: [
    { to: "/app", label: "Buildings", icon: <RiBuilding2Line size={size} />, end: true },
    { to: "/app/lockers", label: "My lockers", icon: <RiLockLine size={size} /> },
    { to: "/app/invoices", label: "Invoices", icon: <RiReceiptLine size={size} /> },
  ],
  manager: [
    { to: "/manager", label: "Subscribers", icon: <RiTeamLine size={size} />, end: true },
    { to: "/manager/activity", label: "Activity", icon: <RiHistoryLine size={size} /> },
  ],
  admin: [
    { to: "/admin", label: "Dashboard", icon: <RiDashboardLine size={size} />, end: true },
    { to: "/admin/buildings", label: "Buildings", icon: <RiBuilding2Line size={size} /> },
    { to: "/admin/managers", label: "Managers", icon: <RiUserStarLine size={size} /> },
    { to: "/admin/lockers", label: "Lockers", icon: <RiServerLine size={size} /> },
    { to: "/admin/users", label: "Users", icon: <RiTeamLine size={size} /> },
    { to: "/admin/payments", label: "Payments", icon: <RiBankCardLine size={size} /> },
  ],
};
