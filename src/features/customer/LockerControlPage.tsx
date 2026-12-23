import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { RiArrowLeftLine, RiKey2Line, RiLockUnlockLine } from "@remixicon/react";
import { cancelSubscription } from "@/api/billing";
import { getLockerDetail } from "@/api/lockers";
import { generateAccessCode, requestOpen } from "@/api/lockSimulator";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { ConfirmDialog, Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
import { LockDoor } from "@/components/LockDoor";
import { phaseLabel } from "@/components/lockPhase";
import { useLockPhase } from "@/hooks/useLockPhase";
import { formatDate, timeAgo } from "@/lib/format";
import { useAuth } from "@/stores/auth";
import { toast } from "@/stores/toast";

const actionLabel = {
  opened: "Door opened",
  locked: "Door locked",
  failed: "Open request failed",
  code_generated: "Access code created",
  subscribed: "Locker rented",
} as const;

export default function LockerControlPage() {
  const { lockerId = "" } = useParams();
  const user = useAuth((s) => s.user)!;
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const phase = useLockPhase(lockerId);
  const [code, setCode] = useState<string | null>(null);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const lastPhase = useRef(phase);

  const { data, isLoading } = useQuery({
    queryKey: ["locker", lockerId],
    queryFn: () => getLockerDetail(lockerId),
  });

  // react to the simulated hardware: toast on result, refresh the history
  useEffect(() => {
    if (lastPhase.current === phase) return;
    if (phase === "open") toast.success("Locker opened");
    if (phase === "timeout") toast.error("The locker didn't respond, try again");
    queryClient.invalidateQueries({ queryKey: ["locker", lockerId] });
    lastPhase.current = phase;
  }, [phase, lockerId, queryClient]);

  const cancel = useMutation({
    mutationFn: () => cancelSubscription(data!.subscription!.id),
    onSuccess: () => {
      queryClient.invalidateQueries();
      toast.success("Subscription cancelled");
      navigate("/app/lockers");
    },
  });

  const handleOpen = () => {
    try {
      requestOpen(lockerId, user.id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not open the locker");
    }
  };

  const handleCode = () => {
    setCode(generateAccessCode(lockerId, user.id));
    queryClient.invalidateQueries({ queryKey: ["locker", lockerId] });
  };

  if (isLoading || !data) return <Skeleton className="h-96 w-full rounded-2xl" />;

  const { locker, device, subscription, plan } = data;
  const displayPhase = locker.state === "open" && phase === "idle" ? "open" : phase;

  return (
    <>
      <Link
        to="/app/lockers"
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-fg"
      >
        <RiArrowLeftLine size={16} /> My lockers
      </Link>

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <Card className="flex flex-col items-center p-8">
          <LockDoor number={locker.number} phase={displayPhase} large />
          <p className="mt-5 text-sm text-muted">{phaseLabel[displayPhase]}</p>
          <Button className="mt-4 h-11 w-full" onClick={handleOpen} loading={phase === "opening"}>
            <RiLockUnlockLine size={16} />
            Open locker
          </Button>
          <Button variant="secondary" className="mt-2 w-full" onClick={handleCode}>
            <RiKey2Line size={16} />
            One-time code
          </Button>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader
              title={data.buildingName}
              description={`${device.label} · locker #${locker.number}`}
              action={
                <Badge tone={device.status === "online" ? "success" : "danger"} dot>
                  {device.status}
                </Badge>
              }
            />
            <dl className="grid gap-4 p-5 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-muted">Plan</dt>
                <dd className="mt-0.5 font-medium">{plan?.name}</dd>
              </div>
              <div>
                <dt className="text-muted">Size</dt>
                <dd className="mt-0.5 font-medium capitalize">{locker.size}</dd>
              </div>
              <div>
                <dt className="text-muted">Expires</dt>
                <dd className="mt-0.5 font-medium">
                  {subscription ? formatDate(subscription.endsAt) : "-"}
                </dd>
              </div>
            </dl>
            {subscription && (
              <div className="border-t border-line px-5 py-3">
                <Button variant="danger" size="sm" onClick={() => setConfirmCancel(true)}>
                  Cancel subscription
                </Button>
              </div>
            )}
          </Card>

          <Card>
            <CardHeader title="Recent activity" />
            {data.activity.length === 0 ? (
              <p className="p-5 text-sm text-muted">Nothing yet.</p>
            ) : (
              <ul className="divide-y divide-line">
                {data.activity.map((a) => (
                  <li key={a.id} className="flex items-center justify-between px-5 py-3 text-sm">
                    <span>{actionLabel[a.action]}</span>
                    <span className="text-muted">{timeAgo(a.at)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>

      <Modal
        open={code !== null}
        title="Your one-time code"
        description="Enter it on the keypad next to the locker. It works once."
        onClose={() => setCode(null)}
        footer={<Button onClick={() => setCode(null)}>Done</Button>}
      >
        <div className="rounded-xl bg-surface-2 py-6 text-center text-4xl font-semibold tracking-[0.3em] tabular-nums">
          {code}
        </div>
      </Modal>

      <ConfirmDialog
        open={confirmCancel}
        danger
        title="Cancel this subscription?"
        description="You'll lose access to the locker straight away. Make sure it's empty."
        confirmLabel="Cancel subscription"
        loading={cancel.isPending}
        onConfirm={() => cancel.mutate()}
        onClose={() => setConfirmCancel(false)}
      />
    </>
  );
}
