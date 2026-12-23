import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { timeAgo } from "@/lib/format";
import type { listActivity } from "@/api/stats";
import { activityMeta } from "./activity";

type Entry = Awaited<ReturnType<typeof listActivity>>[number];

export function ActivityFeed({
  entries,
  loading,
}: {
  entries: Entry[] | undefined;
  loading: boolean;
}) {
  if (loading || !entries) {
    return (
      <div className="space-y-3 p-5">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-10" />
        ))}
      </div>
    );
  }

  return (
    <ul className="divide-y divide-line">
      {entries.map((a) => (
        <li key={a.id} className="flex items-center gap-3 px-5 py-3">
          <Avatar name={a.userName} size={32} />
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm">
              <span className="font-medium">{a.userName}</span>
              <span className="text-muted">
                {" "}
                · {a.buildingName}, locker {a.lockerNumber}
              </span>
            </div>
            <div className="text-xs text-muted">{timeAgo(a.at)}</div>
          </div>
          <Badge tone={activityMeta[a.action].tone}>{activityMeta[a.action].label}</Badge>
        </li>
      ))}
    </ul>
  );
}
