import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { RiBuilding2Line, RiMapPinLine } from "@remixicon/react";
import { listBuildings, type BuildingWithStats } from "@/api/buildings";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { CardGridSkeleton } from "@/components/ui/Skeleton";

function BuildingCard({ building }: { building: BuildingWithStats }) {
  const inactive = building.status === "inactive";
  const usedPct = building.totalLockers
    ? Math.round(((building.totalLockers - building.freeLockers) / building.totalLockers) * 100)
    : 0;

  return (
    <Card className="flex flex-col p-5 transition hover:border-accent/50">
      <div className="flex items-start justify-between">
        <span className="flex size-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
          <RiBuilding2Line size={20} />
        </span>
        <Badge tone={inactive ? "neutral" : building.freeLockers > 0 ? "success" : "warning"} dot>
          {inactive ? "Unavailable" : building.freeLockers > 0 ? "Available" : "Full"}
        </Badge>
      </div>
      <h3 className="mt-4 text-lg font-semibold">{building.name}</h3>
      <p className="mt-1 flex items-center gap-1 text-[13px] text-muted">
        <RiMapPinLine size={14} />
        {building.address}, {building.city}
      </p>

      <div className="mt-5">
        <div className="mb-1.5 flex justify-between text-xs text-muted">
          <span>{building.freeLockers} free</span>
          <span>{building.totalLockers} total</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
          <div className="h-full rounded-full bg-accent" style={{ width: `${usedPct}%` }} />
        </div>
      </div>

      <div className="mt-5 flex-1" />
      <Link
        to={`/app/buildings/${building.id}/plans`}
        className={inactive ? "pointer-events-none" : ""}
      >
        <Button
          className="w-full"
          variant="secondary"
          disabled={inactive || building.freeLockers === 0}
        >
          View plans
        </Button>
      </Link>
    </Card>
  );
}

export default function BuildingsPage() {
  const { data, isLoading } = useQuery({ queryKey: ["buildings"], queryFn: listBuildings });

  return (
    <>
      <PageHeader title="Buildings" description="Pick a building to rent a locker in." />
      {isLoading || !data ? (
        <CardGridSkeleton count={6} height="h-64" />
      ) : data.length === 0 ? (
        <EmptyState icon={<RiBuilding2Line size={22} />} title="No buildings yet" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {data.map((b) => (
            <BuildingCard key={b.id} building={b} />
          ))}
        </div>
      )}
    </>
  );
}
