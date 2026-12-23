import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { RiAddLine, RiDeleteBinLine } from "@remixicon/react";
import { listBuildings } from "@/api/buildings";
import { assignManager, createManager, deleteManager, listUsers } from "@/api/users";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { Input, Select } from "@/components/ui/Input";
import { ConfirmDialog, Modal } from "@/components/ui/Modal";
import { PageHeader } from "@/components/ui/PageHeader";
import { toast } from "@/stores/toast";
import { managerSchema, type ManagerInput } from "@/types/schemas";

type Manager = Awaited<ReturnType<typeof listUsers>>[number];

function AddManagerModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const queryClient = useQueryClient();
  const buildings = useQuery({ queryKey: ["buildings"], queryFn: listBuildings });
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ManagerInput>({ resolver: zodResolver(managerSchema) });

  const create = useMutation({
    mutationFn: createManager,
    onSuccess: (m) => {
      queryClient.invalidateQueries();
      toast.success(`${m.name} added as manager`);
      reset();
      onClose();
    },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Could not add manager"),
  });

  return (
    <Modal open={open} title="Add manager" onClose={onClose}>
      <form onSubmit={handleSubmit((v) => create.mutate(v))} className="space-y-4" noValidate>
        <Input label="Full name" error={errors.name?.message} {...register("name")} />
        <Input label="Email" type="email" error={errors.email?.message} {...register("email")} />
        <Input
          label="Phone"
          placeholder="+91 98765 43210"
          error={errors.phone?.message}
          {...register("phone")}
        />
        <Select label="Building (optional)" {...register("buildingId")}>
          <option value="">Assign later</option>
          {buildings.data?.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </Select>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={create.isPending}>
            Add manager
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default function ManagersPage() {
  const queryClient = useQueryClient();
  const [adding, setAdding] = useState(false);
  const [toDelete, setToDelete] = useState<Manager | null>(null);
  const managers = useQuery({
    queryKey: ["users", "manager"],
    queryFn: () => listUsers("manager"),
  });
  const buildings = useQuery({ queryKey: ["buildings"], queryFn: listBuildings });

  const assign = useMutation({
    mutationFn: ({ id, buildingId }: { id: string; buildingId: string }) =>
      assignManager(id, buildingId || null),
    onSuccess: () => {
      queryClient.invalidateQueries();
      toast.success("Assignment updated");
    },
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteManager(id),
    onSuccess: () => {
      queryClient.invalidateQueries();
      toast.success("Manager removed");
      setToDelete(null);
    },
  });

  const columns: Column<Manager>[] = [
    {
      key: "name",
      header: "Manager",
      cell: (m) => (
        <div className="flex items-center gap-3">
          <Avatar name={m.name} />
          <div>
            <div className="font-medium">{m.name}</div>
            <div className="text-xs text-muted">{m.email}</div>
          </div>
        </div>
      ),
    },
    { key: "phone", header: "Phone", cell: (m) => m.phone },
    {
      key: "building",
      header: "Building",
      cell: (m) => (
        <select
          value={m.buildingId ?? ""}
          onChange={(e) => assign.mutate({ id: m.id, buildingId: e.target.value })}
          className="h-8 cursor-pointer rounded-lg border border-line bg-surface-2 px-2 text-[13px]"
        >
          <option value="">Unassigned</option>
          {buildings.data?.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
      ),
    },
    {
      key: "actions",
      header: "",
      className: "text-right",
      cell: (m) => (
        <Button
          variant="ghost"
          size="sm"
          aria-label="Remove manager"
          onClick={() => setToDelete(m)}
        >
          <RiDeleteBinLine size={16} />
        </Button>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Managers"
        description="People who look after a building."
        action={
          <Button onClick={() => setAdding(true)}>
            <RiAddLine size={16} /> Add manager
          </Button>
        }
      />
      <Card>
        <DataTable
          columns={columns}
          rows={managers.data}
          loading={managers.isLoading}
          rowKey={(m) => m.id}
          searchable={(m) => `${m.name} ${m.email}`}
          searchPlaceholder="Search managers..."
        />
      </Card>
      <AddManagerModal open={adding} onClose={() => setAdding(false)} />
      <ConfirmDialog
        open={toDelete !== null}
        danger
        title={`Remove ${toDelete?.name}?`}
        description="They'll lose access to their building straight away."
        confirmLabel="Remove"
        loading={remove.isPending}
        onConfirm={() => toDelete && remove.mutate(toDelete.id)}
        onClose={() => setToDelete(null)}
      />
    </>
  );
}
