import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { RiArrowLeftLine, RiCheckLine } from "@remixicon/react";
import { getBuilding } from "@/api/buildings";
import { listPlans } from "@/api/billing";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { CardGridSkeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/format";

export default function PricingPage() {
  const { buildingId = "" } = useParams();
  const building = useQuery({
    queryKey: ["building", buildingId],
    queryFn: () => getBuilding(buildingId),
  });
  const plans = useQuery({ queryKey: ["plans"], queryFn: listPlans });

  return (
    <>
      <Link
        to="/app"
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-fg"
      >
        <RiArrowLeftLine size={16} /> All buildings
      </Link>
      <PageHeader
        title={building.data ? building.data.name : "Choose a plan"}
        description="Pick the locker size and duration that fits you. Cancel any time."
      />

      {plans.isLoading || !plans.data ? (
        <CardGridSkeleton count={4} height="h-96" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {plans.data.map((plan) => (
            <Card
              key={plan.id}
              className={cn(
                "relative flex flex-col p-5",
                plan.popular && "border-accent ring-1 ring-accent/40",
              )}
            >
              {plan.popular && (
                <span className="absolute right-4 top-4">
                  <Badge tone="accent">Most popular</Badge>
                </span>
              )}
              <h3 className="font-semibold">{plan.name}</h3>
              <p className="mt-0.5 text-[13px] capitalize text-muted">{plan.size} locker</p>
              <div className="mt-5 flex items-baseline gap-1">
                <span className="text-4xl font-semibold tabular-nums">
                  {formatMoney(plan.price)}
                </span>
                <span className="text-sm text-muted">/ {plan.durationDays} days</span>
              </div>
              <ul className="mt-5 flex-1 space-y-2.5 text-sm">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <RiCheckLine size={16} className="mt-0.5 shrink-0 text-accent" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link to={`/app/checkout/${buildingId}/${plan.id}`} className="mt-6">
                <Button className="w-full" variant={plan.popular ? "primary" : "secondary"}>
                  Choose {plan.name}
                </Button>
              </Link>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
