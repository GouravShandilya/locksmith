import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { RiAddLine, RiDeleteBinLine } from "@remixicon/react";
import { listBuildings } from "@/api/buildings";
import { createDevice, deleteDevice, listDevices, type DeviceWithMeta } from "@/api/lockers";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { Input, Select } from "@/components/ui/Input";
import { ConfirmDialog, Modal } from "@/components/ui/Modal";
import { PageHeader } from "@/components/ui/PageHeader";
import { formatDate } from "@/lib/format";
import { deviceTone } from "./deviceTone";
import { toast } from "@/stores/toast";
import { deviceSchema, type DeviceInput } from "@/types/schemas";

function AddDeviceModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const queryClient = useQueryClient();
  const buildings = useQuery({ queryKey: ["buildings"], queryFn: listBuildings });
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(deviceSchema),
    defaultValues: { protocol: "mqtt" as const, lockerCount: 12 },
  });

  const create = useMutation({
    mutationFn: (input: DeviceInput) => createDevice(input),
    onSuccess: (d) => {
      queryClient.invalidateQueries();
      toast.success(`${d.label} registered`);
      reset();
      onClose();
    },
  });

  return (
    <Modal open={open} title="Register locker bank" onClose={onClose}>
      <form
        onSubmit={handleSubmit((v) => create.mutate(v as DeviceInput))}
        className="space-y-4"
        noValidate
      >
        <Input
          label="Label"
          placeholder="Lobby bank A"
          error={errors.label?.message}
          {...register("label")}
        />
        <Select label="Building" error={errors.buildingId?.message} {...register("buildingId")}>
          <option value="">Select a building</option>
          {buildings.data?.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </Select>
        <div className="grid grid-cols-2 gap-4">
          <Select label="Protocol" {...register("protocol")}>
            <option value="mqtt">MQTT</option>
            <option value="ble">BLE</option>
            <option value="serial">Serial</option>
          </Select>
          <Input
            label="Number of lockers"
            type="number"
            error={errors.lockerCount?.message}
            {...register("lockerCount")}
          />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={create.isPending}>
            Register
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default function DevicesPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [adding, setAdding] = useState(false);
  const [toDelete, setToDelete] = useState<DeviceWithMeta | null>(null);
  const { data, isLoading } = useQuery({ queryKey: ["devices"], queryFn: listDevices });

  const remove = useMutation({
    mutationFn: (id: string) => deleteDevice(id),
    onSuccess: () => {
      queryClient.invalidateQueries();
      toast.success("Device removed");
      setToDelete(null);
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Could not remove the device");
      setToDelete(null);
    },
  });

  const columns: Column<DeviceWithMeta>[] = [
    { key: "label", header: "Device", cell: (d) => <span className="font-medium">{d.label}</span> },
    { key: "building", header: "Building", cell: (d) => d.buildingName },
    {
      key: "status",
      header: "Status",
      cell: (d) => (
        <Badge tone={deviceTone[d.status]} dot>
          {d.status}
        </Badge>
      ),
    },
    {
      key: "lockers",
      header: "Occupied",
      cell: (d) => (
        <span className="tabular-nums">
          {d.occupied} / {d.lockerCount}
        </span>
      ),
    },
    {
      key: "protocol",
      header: "Protocol",
      cell: (d) => <span className="uppercase text-muted">{d.protocol}</span>,
    },
    { key: "created", header: "Registered", cell: (d) => formatDate(d.createdAt) },
    {
      key: "actions",
      header: "",
      className: "text-right",
      cell: (d) => (
        <Button
          variant="ghost"
          size="sm"
          aria-label="Remove device"
          onClick={(e) => {
            e.stopPropagation();
            setToDelete(d);
          }}
        >
          <RiDeleteBinLine size={16} />
        </Button>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Lockers"
        description="Locker banks and their connection status."
        action={
          <Button onClick={() => setAdding(true)}>
            <RiAddLine size={16} /> Register bank
          </Button>
        }
      />
      <Card>
        <DataTable
          columns={columns}
          rows={data}
          loading={isLoading}
          rowKey={(d) => d.id}
          searchable={(d) => `${d.label} ${d.buildingName} ${d.protocol}`}
          searchPlaceholder="Search devices..."
          onRowClick={(d) => navigate(`/admin/lockers/${d.id}`)}
        />
      </Card>
      <AddDeviceModal open={adding} onClose={() => setAdding(false)} />
      <ConfirmDialog
        open={toDelete !== null}
        danger
        title={`Remove ${toDelete?.label}?`}
        description="All lockers in this bank are removed with it."
        confirmLabel="Remove"
        loading={remove.isPending}
        onConfirm={() => toDelete && remove.mutate(toDelete.id)}
        onClose={() => setToDelete(null)}
      />
    </>
  );
}
