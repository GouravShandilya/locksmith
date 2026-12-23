import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { RiArrowLeftLine } from "@remixicon/react";
import { getDevice, setDeviceStatus } from "@/api/lockers";
import { requestOpen } from "@/api/lockSimulator";
import { Badge } from "@/components/ui/Badge";
import { Card, CardHeader } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { Select } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { LockDoor } from "@/components/LockDoor";
import { useLockPhase } from "@/hooks/useLockPhase";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";
import { useAuth } from "@/stores/auth";
import { toast } from "@/stores/toast";
import type { DeviceStatus } from "@/types/domain";
import { deviceTone } from "./deviceTone";

type LockerRow = NonNullable<Awaited<ReturnType<typeof getDevice>>>["lockers"][number];

function LockerTile({ locker }: { locker: LockerRow }) {
  const user = useAuth((s) => s.user)!;
  const phase = useLockPhase(locker.id);
  const shown = locker.state === "open" && phase === "idle" ? "open" : phase;

  const open = () => {
    try {
      requestOpen(locker.id, user.id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not open");
    }
  };

  return (
    <button
      onClick={open}
      title={locker.ownerName ? `Rented by ${locker.ownerName}` : "Free, click to test the door"}
      className={cn(
        "flex cursor-pointer flex-col items-center gap-2 rounded-xl p-2 transition hover:bg-surface-2",
        !locker.subscriptionId && "opacity-60",
      )}
    >
      <LockDoor number={locker.number} phase={shown} />
      <span className="max-w-20 truncate text-[11px] text-muted">{locker.ownerName ?? "Free"}</span>
    </button>
  );
}

export default function DeviceDetailPage() {
  const { deviceId = "" } = useParams();
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["device", deviceId],
    queryFn: () => getDevice(deviceId),
  });

  const setStatus = useMutation({
    mutationFn: (status: DeviceStatus) => setDeviceStatus(deviceId, status),
    onSuccess: () => {
      queryClient.invalidateQueries();
      toast.success("Status updated");
    },
  });

  if (isLoading || !data) return <Skeleton className="h-96 w-full rounded-2xl" />;
  const { device, lockers } = data;

  return (
    <>
      <Link
        to="/admin/lockers"
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-fg"
      >
        <RiArrowLeftLine size={16} /> All lockers
      </Link>
      <PageHeader
        title={device.label}
        description={`${device.buildingName} · ${device.protocol.toUpperCase()} · registered ${formatDate(device.createdAt)}`}
        action={
          <div className="flex items-end gap-3">
            <Badge tone={deviceTone[device.status]} dot>
              {device.status}
            </Badge>
            <Select
              value={device.status}
              onChange={(e) => setStatus.mutate(e.target.value as DeviceStatus)}
              className="h-9 w-32"
            >
              <option value="online">Online</option>
              <option value="offline">Offline</option>
              <option value="inactive">Inactive</option>
            </Select>
          </div>
        }
      />
      <Card>
        <CardHeader
          title="Locker wall"
          description={`${device.occupied} of ${device.lockerCount} rented. Click a door to send a test open.`}
        />
        <div className="grid grid-cols-3 gap-2 p-5 sm:grid-cols-4 md:grid-cols-6">
          {lockers.map((l) => (
            <LockerTile key={l.id} locker={l} />
          ))}
        </div>
      </Card>
    </>
  );
}
