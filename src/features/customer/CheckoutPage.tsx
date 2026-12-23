import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { RiArrowLeftLine, RiCheckboxCircleFill, RiLockPasswordLine } from "@remixicon/react";
import { checkout, getPlan } from "@/api/billing";
import { getBuilding } from "@/api/buildings";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatMoney } from "@/lib/format";
import { useAuth } from "@/stores/auth";
import { toast } from "@/stores/toast";
import { checkoutSchema, type CheckoutInput } from "@/types/schemas";

const formatCard = (v: string) =>
  v
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(.{4})/g, "$1 ")
    .trim();

const formatExpiry = (v: string) => {
  const digits = v.replace(/\D/g, "").slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
};

export default function CheckoutPage() {
  const { buildingId = "", planId = "" } = useParams();
  const user = useAuth((s) => s.user)!;
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const plan = useQuery({ queryKey: ["plan", planId], queryFn: () => getPlan(planId) });
  const building = useQuery({
    queryKey: ["building", buildingId],
    queryFn: () => getBuilding(buildingId),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutInput>({ resolver: zodResolver(checkoutSchema) });

  const pay = useMutation({
    mutationFn: () => checkout(user.id, buildingId, planId),
    onSuccess: ({ locker }) => {
      queryClient.invalidateQueries();
      toast.success(`Locker #${locker.number} is yours`);
      navigate("/app/lockers");
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Payment failed"),
  });

  return (
    <>
      <Link
        to={`/app/buildings/${buildingId}/plans`}
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-fg"
      >
        <RiArrowLeftLine size={16} /> Back to plans
      </Link>
      <PageHeader
        title="Checkout"
        description="This is a demo, no card is charged. Use any 16 digits."
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Card className="p-6">
          <form onSubmit={handleSubmit(() => pay.mutate())} className="space-y-4" noValidate>
            <Input
              label="Name on card"
              placeholder="Aarav Mehta"
              error={errors.cardName?.message}
              {...register("cardName")}
            />
            <Input
              label="Card number"
              inputMode="numeric"
              placeholder="4242 4242 4242 4242"
              error={errors.cardNumber?.message}
              {...register("cardNumber", {
                onChange: (e) => (e.target.value = formatCard(e.target.value)),
              })}
            />
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Expiry"
                inputMode="numeric"
                placeholder="MM/YY"
                error={errors.expiry?.message}
                {...register("expiry", {
                  onChange: (e) => (e.target.value = formatExpiry(e.target.value)),
                })}
              />
              <Input
                label="CVC"
                inputMode="numeric"
                placeholder="123"
                error={errors.cvc?.message}
                {...register("cvc")}
              />
            </div>
            <Button type="submit" className="mt-2 h-11 w-full" loading={pay.isPending}>
              <RiLockPasswordLine size={16} />
              Pay {plan.data ? formatMoney(plan.data.price) : ""}
            </Button>
          </form>
        </Card>

        <Card className="h-fit p-6">
          <h3 className="font-semibold">Order summary</h3>
          {!plan.data || !building.data ? (
            <Skeleton className="mt-4 h-28" />
          ) : (
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Building</dt>
                <dd className="font-medium">{building.data.name}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Plan</dt>
                <dd className="font-medium">{plan.data.name}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Locker</dt>
                <dd className="font-medium capitalize">{plan.data.size}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Duration</dt>
                <dd className="font-medium">{plan.data.durationDays} days</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-3 text-base">
                <dt className="font-medium">Total</dt>
                <dd className="font-semibold">{formatMoney(plan.data.price)}</dd>
              </div>
            </dl>
          )}
          <p className="mt-4 flex items-center gap-1.5 text-xs text-muted">
            <RiCheckboxCircleFill size={14} className="text-success" />A free locker is assigned as
            soon as you pay.
          </p>
        </Card>
      </div>
    </>
  );
}
