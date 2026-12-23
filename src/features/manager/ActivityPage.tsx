import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { listActivity } from "@/api/stats";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/ui/PageHeader";
import { Tabs } from "@/components/ui/Tabs";
import { formatDateTime } from "@/lib/format";
import { useAuth } from "@/stores/auth";
import { activityMeta } from "../activity/activity";

type Entry = Awaited<ReturnType<typeof listActivity>>[number];
type Filter = "all" | "opened" | "failed" | "code_generated";

const columns: Column<Entry>[] = [
  { key: "when", header: "When", cell: (a) => formatDateTime(a.at) },
  {
    key: "user",
    header: "Resident",
    cell: (a) => <span className="font-medium">{a.userName}</span>,
  },
  { key: "locker", header: "Locker", cell: (a) => `#${a.lockerNumber}` },
  {
    key: "action",
    header: "Event",
    cell: (a) => <Badge tone={activityMeta[a.action].tone}>{activityMeta[a.action].label}</Badge>,
  },
];

export default function ActivityPage() {
  const user = useAuth((s) => s.user)!;
  const [filter, setFilter] = useState<Filter>("all");
  const { data, isLoading } = useQuery({
    queryKey: ["activity", user.buildingId],
    queryFn: () => listActivity({ buildingId: user.buildingId }),
  });

  const rows = filter === "all" ? data : data?.filter((a) => a.action === filter);

  return (
    <>
      <PageHeader title="Activity" description="Door events from your building, newest first." />
      <Card>
        <DataTable
          columns={columns}
          rows={rows}
          loading={isLoading}
          rowKey={(a) => a.id}
          pageSize={10}
          searchable={(a) => a.userName}
          searchPlaceholder="Search residents..."
          toolbar={
            <Tabs
              value={filter}
              onChange={setFilter}
              options={[
                { value: "all", label: "All" },
                { value: "opened", label: "Opened" },
                { value: "failed", label: "Failed" },
                { value: "code_generated", label: "Codes" },
              ]}
            />
          }
          emptyTitle="No activity yet"
        />
      </Card>
    </>
  );
}
