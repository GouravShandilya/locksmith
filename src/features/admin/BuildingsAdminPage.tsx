import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { RiAddLine, RiDeleteBinLine } from "@remixicon/react";
import {
  createBuilding,
  deleteBuilding,
  listBuildings,
  updateBuilding,
  type BuildingWithStats,
} from "@/api/buildings";
import { listUsers } from "@/api/users";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { Input, Select } from "@/components/ui/Input";
import { ConfirmDialog, Modal } from "@/components/ui/Modal";
import { PageHeader } from "@/components/ui/PageHeader";
import { formatDate } from "@/lib/format";
import { toast } from "@/stores/toast";
import { buildingSchema, type BuildingInput } from "@/types/schemas";

function AddBuildingModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const queryClient = useQueryClient();
  const managers = useQuery({
    queryKey: ["users", "manager"],
    queryFn: () => listUsers("manager"),
  });
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BuildingInput>({ resolver: zodResolver(buildingSchema) });

  const create = useMutation({
    mutationFn: createBuilding,
    onSuccess: (b) => {
      queryClient.invalidateQueries();
      toast.success(`${b.name} added`);
      reset();
      onClose();
    },
    onError: () => toast.error("Could not add the building"),
  });

  return (
    <Modal open={open} title="Add building" onClose={onClose}>
      <form onSubmit={handleSubmit((v) => create.mutate(v))} className="space-y-4" noValidate>
        <Input
          label="Name"
          placeholder="Orchid Tower"
          error={errors.name?.message}
          {...register("name")}
        />
        <Input
          label="Address"
          placeholder="12 MG Road"
          error={errors.address?.message}
          {...register("address")}
        />
        <Input
          label="City"
          placeholder="Bengaluru"
          error={errors.city?.message}
          {...register("city")}
        />
        <Select label="Manager (optional)" {...register("managerId")}>
          <option value="">Unassigned</option>
          {managers.data?.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </Select>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={create.isPending}>
            Add building
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default function BuildingsAdminPage() {
  const queryClient = useQueryClient();
  const [adding, setAdding] = useState(false);
  const [toDelete, setToDelete] = useState<BuildingWithStats | null>(null);
  const { data, isLoading } = useQuery({ queryKey: ["buildings"], queryFn: listBuildings });

  const toggle = useMutation({
    mutationFn: (b: BuildingWithStats) =>
      updateBuilding(b.id, { status: b.status === "active" ? "inactive" : "active" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["buildings"] }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteBuilding(id),
    onSuccess: () => {
      queryClient.invalidateQueries();
      toast.success("Building removed");
      setToDelete(null);
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Could not remove the building");
      setToDelete(null);
    },
  });

  const columns: Column<BuildingWithStats>[] = [
    {
      key: "name",
      header: "Building",
      cell: (b) => (
        <div>
          <div className="font-medium">{b.name}</div>
          <div className="text-xs text-muted">
            {b.address}, {b.city}
          </div>
        </div>
      ),
    },
    {
      key: "manager",
      header: "Manager",
      cell: (b) => b.managerName ?? <span className="text-muted">Unassigned</span>,
    },
    {
      key: "lockers",
      header: "Free / total",
      cell: (b) => (
        <span className="tabular-nums">
          {b.freeLockers} / {b.totalLockers}
        </span>
      ),
    },
    { key: "created", header: "Added", cell: (b) => formatDate(b.createdAt) },
    {
      key: "status",
      header: "Status",
      cell: (b) => (
        <button onClick={() => toggle.mutate(b)} className="cursor-pointer" title="Click to toggle">
          <Badge tone={b.status === "active" ? "success" : "neutral"} dot>
            {b.status}
          </Badge>
        </button>
      ),
    },
    {
      key: "actions",
      header: "",
      className: "text-right",
      cell: (b) => (
        <Button
          variant="ghost"
          size="sm"
          aria-label="Delete building"
          onClick={() => setToDelete(b)}
        >
          <RiDeleteBinLine size={16} />
        </Button>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Buildings"
        description="Locations that host locker banks."
        action={
          <Button onClick={() => setAdding(true)}>
            <RiAddLine size={16} /> Add building
          </Button>
        }
      />
      <Card>
        <DataTable
          columns={columns}
          rows={data}
          loading={isLoading}
          rowKey={(b) => b.id}
          searchable={(b) => `${b.name} ${b.city} ${b.address}`}
          searchPlaceholder="Search buildings..."
        />
      </Card>

      <AddBuildingModal open={adding} onClose={() => setAdding(false)} />
      <ConfirmDialog
        open={toDelete !== null}
        danger
        title={`Remove ${toDelete?.name}?`}
        description="Its devices and lockers are removed too. This can't be undone."
        confirmLabel="Remove"
        loading={remove.isPending}
        onConfirm={() => toDelete && remove.mutate(toDelete.id)}
        onClose={() => setToDelete(null)}
      />
    </>
  );
}
