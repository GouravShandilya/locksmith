import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { RiBuilding2Line } from "@remixicon/react";
import { listSubscribers } from "@/api/stats";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { Tabs } from "@/components/ui/Tabs";
import { daysUntil, formatDate } from "@/lib/format";
import { useAuth } from "@/stores/auth";

type Subscriber = Awaited<ReturnType<typeof listSubscribers>>[number];
type Filter = "all" | "active" | "expired" | "cancelled";

const tone = { active: "success", expired: "warning", cancelled: "neutral" } as const;

const columns: Column<Subscriber>[] = [
  {
    key: "user",
    header: "Subscriber",
    cell: (s) => (
      <div className="flex items-center gap-3">
        <Avatar name={s.userName} />
        <div>
          <div className="font-medium">{s.userName}</div>
          <div className="text-xs text-muted">{s.userEmail}</div>
        </div>
      </div>
    ),
  },
  { key: "locker", header: "Locker", cell: (s) => `#${s.lockerNumber}` },
  { key: "plan", header: "Plan", cell: (s) => s.planName },
  { key: "started", header: "Started", cell: (s) => formatDate(s.startedAt) },
  {
    key: "ends",
    header: "Ends",
    cell: (s) => (
      <span>
        {formatDate(s.endsAt)}
        {s.status === "active" && (
          <span className="text-muted"> · {daysUntil(s.endsAt)}d left</span>
        )}
      </span>
    ),
  },
  {
    key: "status",
    header: "Status",
    cell: (s) => (
      <Badge tone={tone[s.status]} dot>
        {s.status}
      </Badge>
    ),
  },
];

export default function SubscribersPage() {
  const user = useAuth((s) => s.user)!;
  const [filter, setFilter] = useState<Filter>("all");
  const { data, isLoading } = useQuery({
    queryKey: ["subscribers", user.buildingId],
    queryFn: () => listSubscribers(user.buildingId!),
    enabled: !!user.buildingId,
  });

  if (!user.buildingId) {
    return (
      <Card>
        <EmptyState
          icon={<RiBuilding2Line size={22} />}
          title="No building assigned"
          description="Ask an admin to assign you to a building and your subscribers will show up here."
        />
      </Card>
    );
  }

  const count = (f: Filter) =>
    f === "all" ? data?.length : data?.filter((s) => s.status === f).length;
  const rows = filter === "all" ? data : data?.filter((s) => s.status === filter);

  return (
    <>
      <PageHeader title="Subscribers" description="Everyone renting a locker in your building." />
      <Card>
        <DataTable
          columns={columns}
          rows={rows}
          loading={isLoading}
          rowKey={(s) => s.id}
          searchable={(s) => `${s.userName} ${s.userEmail} ${s.planName}`}
          searchPlaceholder="Search subscribers..."
          toolbar={
            <Tabs
              value={filter}
              onChange={setFilter}
              options={(["all", "active", "expired", "cancelled"] as const).map((f) => ({
                value: f,
                label: f[0]!.toUpperCase() + f.slice(1),
                count: count(f),
              }))}
            />
          }
          emptyTitle="No subscribers"
        />
      </Card>
    </>
  );
}
