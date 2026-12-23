import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { RiLockLine } from "@remixicon/react";
import { listMySubscriptions } from "@/api/billing";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { CardGridSkeleton } from "@/components/ui/Skeleton";
import { LockDoor } from "@/components/LockDoor";
import { useLockPhase } from "@/hooks/useLockPhase";
import { formatDate } from "@/lib/format";
import { useAuth } from "@/stores/auth";

type Sub = Awaited<ReturnType<typeof listMySubscriptions>>[number];

function LockerCard({ sub }: { sub: Sub }) {
  const phase = useLockPhase(sub.lockerId);
  const daysLeft = Math.max(0, Math.ceil((new Date(sub.endsAt).getTime() - Date.now()) / 86_400_000));

  return (
    <Card className="flex gap-5 p-5">
      <LockDoor number={sub.locker.number} phase={sub.locker.state === "open" && phase === "idle" ? "open" : phase} />
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate font-semibold">{sub.buildingName}</h3>
            <p className="text-[13px] text-muted">{sub.deviceLabel}</p>
          </div>
          <Badge tone={sub.deviceStatus === "online" ? "success" : "danger"} dot>
            {sub.deviceStatus}
          </Badge>
        </div>
        <dl className="mt-3 space-y-1 text-[13px]">
          <div className="flex justify-between">
            <dt className="text-muted">Plan</dt>
            <dd>{sub.plan.name}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Expires</dt>
            <dd>
              {formatDate(sub.endsAt)} <span className="text-muted">({daysLeft}d)</span>
            </dd>
          </div>
        </dl>
        <div className="flex-1" />
        <Link to={`/app/lockers/${sub.lockerId}`} className="mt-4">
          <Button className="w-full" size="sm">
            Manage locker
          </Button>
        </Link>
      </div>
    </Card>
  );
}

export default function MyLockersPage() {
  const user = useAuth((s) => s.user)!;
  const { data, isLoading } = useQuery({
    queryKey: ["my-subscriptions", user.id],
    queryFn: () => listMySubscriptions(user.id),
  });

  return (
    <>
      <PageHeader
        title="My lockers"
        description="Open a door, share a code or manage your plan."
        action={
          <Link to="/app">
            <Button variant="secondary">Rent another</Button>
          </Link>
        }
      />
      {isLoading || !data ? (
        <CardGridSkeleton count={2} height="h-52" />
      ) : data.length === 0 ? (
        <Card>
          <EmptyState
            icon={<RiLockLine size={22} />}
            title="No lockers yet"
            description="Pick a building and choose a plan to get your first locker."
            action={
              <Link to="/app">
                <Button>Browse buildings</Button>
              </Link>
            }
          />
        </Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {data.map((s) => (
            <LockerCard key={s.id} sub={s} />
          ))}
        </div>
      )}
    </>
  );
}
