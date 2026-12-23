import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { listUsers } from "@/api/users";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/ui/PageHeader";
import { formatDate } from "@/lib/format";

type Customer = Awaited<ReturnType<typeof listUsers>>[number];

const columns: Column<Customer>[] = [
  {
    key: "name",
    header: "Customer",
    cell: (u) => (
      <div className="flex items-center gap-3">
        <Avatar name={u.name} />
        <div>
          <div className="font-medium">{u.name}</div>
          <div className="text-xs text-muted">{u.email}</div>
        </div>
      </div>
    ),
  },
  { key: "phone", header: "Phone", cell: (u) => u.phone },
  {
    key: "lockers",
    header: "Active lockers",
    cell: (u) => <span className="tabular-nums">{u.activeLockers}</span>,
  },
  { key: "joined", header: "Joined", cell: (u) => formatDate(u.createdAt) },
  {
    key: "status",
    header: "Status",
    cell: (u) => (
      <Badge tone={u.status === "active" ? "success" : "danger"} dot>
        {u.status}
      </Badge>
    ),
  },
];

export default function UsersPage() {
  const navigate = useNavigate();
  const { data, isLoading } = useQuery({
    queryKey: ["users", "customer"],
    queryFn: () => listUsers("customer"),
  });

  return (
    <>
      <PageHeader title="Users" description="Everyone renting a locker." />
      <Card>
        <DataTable
          columns={columns}
          rows={data}
          loading={isLoading}
          rowKey={(u) => u.id}
          searchable={(u) => `${u.name} ${u.email} ${u.phone}`}
          searchPlaceholder="Search by name or email..."
          onRowClick={(u) => navigate(`/admin/users/${u.id}`)}
        />
      </Card>
    </>
  );
}
