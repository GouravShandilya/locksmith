import { useQuery } from "@tanstack/react-query";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  RiBankCardLine,
  RiLockLine,
  RiPieChartLine,
  RiServerLine,
  RiTeamLine,
  RiVipCrownLine,
} from "@remixicon/react";
import { getDashboardStats, listActivity } from "@/api/stats";
import { Card, CardHeader } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { StatCard } from "@/components/ui/StatCard";
import { formatMoney } from "@/lib/format";
import { ActivityFeed } from "../activity/ActivityFeed";

const tooltipStyle = {
  background: "var(--surface)",
  border: "1px solid var(--border)",
  borderRadius: 12,
  fontSize: 13,
};

export default function DashboardPage() {
  const stats = useQuery({ queryKey: ["stats"], queryFn: getDashboardStats });
  const activity = useQuery({
    queryKey: ["activity", "recent"],
    queryFn: () => listActivity({ limit: 7 }),
  });
  const s = stats.data;

  return (
    <>
      <PageHeader title="Dashboard" description="How the network is doing right now." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Revenue, 30 days"
          value={s ? formatMoney(s.monthlyRevenue) : ""}
          icon={<RiBankCardLine size={16} />}
          loading={!s}
        />
        <StatCard
          label="Active subscriptions"
          value={s?.activeSubscriptions}
          icon={<RiVipCrownLine size={16} />}
          loading={!s}
        />
        <StatCard
          label="Customers"
          value={s?.totalUsers}
          icon={<RiTeamLine size={16} />}
          loading={!s}
        />
        <StatCard
          label="Occupancy"
          value={s ? `${s.occupancyRate}%` : ""}
          icon={<RiPieChartLine size={16} />}
          hint={s ? `${s.totalLockers} lockers in total` : undefined}
          loading={!s}
        />
        <StatCard
          label="Devices online"
          value={s ? `${s.devicesOnline}/${s.devicesTotal}` : ""}
          icon={<RiServerLine size={16} />}
          loading={!s}
        />
        <StatCard
          label="Total lockers"
          value={s?.totalLockers}
          icon={<RiLockLine size={16} />}
          loading={!s}
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader title="Revenue" description="Paid invoices, last 14 days" />
          <div className="h-64 p-4">
            {!s ? (
              <Skeleton className="h-full" />
            ) : (
              <ResponsiveContainer>
                <AreaChart data={s.revenueByDay}>
                  <defs>
                    <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="var(--border)" />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "var(--muted)", fontSize: 12 }}
                    interval={2}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    width={40}
                    tick={{ fill: "var(--muted)", fontSize: 12 }}
                  />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => formatMoney(Number(v))} />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="var(--accent)"
                    strokeWidth={2}
                    fill="url(#rev)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card>
          <CardHeader title="Occupancy by building" description="Occupied vs free lockers" />
          <div className="h-64 p-4">
            {!s ? (
              <Skeleton className="h-full" />
            ) : (
              <ResponsiveContainer>
                <BarChart data={s.occupancy}>
                  <CartesianGrid vertical={false} stroke="var(--border)" />
                  <XAxis
                    dataKey="name"
                    tickLine={false}
                    axisLine={false}
                    interval={0}
                    tick={{ fill: "var(--muted)", fontSize: 10 }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    width={30}
                    tick={{ fill: "var(--muted)", fontSize: 12 }}
                  />
                  <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--surface-2)" }} />
                  <Bar dataKey="occupied" stackId="a" fill="var(--accent)" radius={[0, 0, 4, 4]} />
                  <Bar dataKey="free" stackId="a" fill="var(--border)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader title="Recent activity" description="Latest door events across all buildings" />
        <ActivityFeed entries={activity.data} loading={activity.isLoading} />
      </Card>
    </>
  );
}
