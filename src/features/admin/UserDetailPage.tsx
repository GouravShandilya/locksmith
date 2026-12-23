import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { RiArrowLeftLine, RiMailLine, RiPhoneLine } from "@remixicon/react";
import { getUserDetail, setUserStatus } from "@/api/users";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatDate, formatMoney, timeAgo } from "@/lib/format";
import { toast } from "@/stores/toast";
import { activityMeta } from "../activity/activity";

export default function UserDetailPage() {
  const { userId = "" } = useParams();
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["user", userId],
    queryFn: () => getUserDetail(userId),
  });

  const toggle = useMutation({
    mutationFn: () =>
      setUserStatus(userId, data!.user.status === "active" ? "suspended" : "active"),
    onSuccess: () => {
      queryClient.invalidateQueries();
      toast.success("User updated");
    },
  });

  if (isLoading || !data) return <Skeleton className="h-96 w-full rounded-2xl" />;
  const { user, subscriptions, invoices, activity } = data;
  const suspended = user.status === "suspended";

  return (
    <>
      <Link
        to="/admin/users"
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-fg"
      >
        <RiArrowLeftLine size={16} /> All users
      </Link>

      <Card className="flex flex-wrap items-center gap-5 p-6">
        <Avatar name={user.name} size={56} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-semibold">{user.name}</h1>
            <Badge tone={suspended ? "danger" : "success"} dot>
              {user.status}
            </Badge>
          </div>
          <div className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
            <span className="inline-flex items-center gap-1.5">
              <RiMailLine size={14} /> {user.email}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <RiPhoneLine size={14} /> {user.phone}
            </span>
            <span>Joined {formatDate(user.createdAt)}</span>
          </div>
        </div>
        <Button
          variant={suspended ? "primary" : "danger"}
          loading={toggle.isPending}
          onClick={() => toggle.mutate()}
        >
          {suspended ? "Reactivate" : "Suspend"}
        </Button>
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Subscriptions" />
          {subscriptions.length === 0 ? (
            <p className="p-5 text-sm text-muted">No subscriptions.</p>
          ) : (
            <ul className="divide-y divide-line">
              {subscriptions.map((s) => (
                <li
                  key={s.id}
                  className="flex items-center justify-between gap-3 px-5 py-3 text-sm"
                >
                  <div>
                    <div className="font-medium">
                      {s.buildingName}, locker {s.lockerNumber}
                    </div>
                    <div className="text-xs text-muted">
                      {s.planName} · until {formatDate(s.endsAt)}
                    </div>
                  </div>
                  <Badge tone={s.status === "active" ? "success" : "neutral"}>{s.status}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader title="Invoices" />
          {invoices.length === 0 ? (
            <p className="p-5 text-sm text-muted">No invoices.</p>
          ) : (
            <ul className="divide-y divide-line">
              {invoices.map((i) => (
                <li key={i.id} className="flex items-center justify-between px-5 py-3 text-sm">
                  <div>
                    <div className="font-medium">{i.number}</div>
                    <div className="text-xs text-muted">{formatDate(i.issuedAt)}</div>
                  </div>
                  <span className="tabular-nums">{formatMoney(i.amount)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader title="Latest activity" />
        {activity.length === 0 ? (
          <p className="p-5 text-sm text-muted">No activity yet.</p>
        ) : (
          <ul className="divide-y divide-line">
            {activity.map((a) => (
              <li key={a.id} className="flex items-center justify-between px-5 py-3 text-sm">
                <Badge tone={activityMeta[a.action].tone}>{activityMeta[a.action].label}</Badge>
                <span className="text-muted">{timeAgo(a.at)}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
