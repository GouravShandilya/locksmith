import { useState } from "react";
import { RiPrinterLine, RiReceiptLine } from "@remixicon/react";
import type { listInvoices } from "@/api/billing";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { Modal } from "@/components/ui/Modal";
import { formatDate, formatMoney } from "@/lib/format";

type Invoice = Awaited<ReturnType<typeof listInvoices>>[number];

const tone = { paid: "success", pending: "warning", refunded: "neutral" } as const;

export function InvoiceTable({
  invoices,
  loading,
  showUser,
}: {
  invoices: Invoice[] | undefined;
  loading: boolean;
  showUser?: boolean;
}) {
  const [selected, setSelected] = useState<Invoice | null>(null);

  const columns: Column<Invoice>[] = [
    {
      key: "number",
      header: "Invoice",
      cell: (i) => <span className="font-medium">{i.number}</span>,
    },
    ...(showUser ? [{ key: "user", header: "Customer", cell: (i: Invoice) => i.userName }] : []),
    {
      key: "desc",
      header: "Description",
      cell: (i) => <span className="text-muted">{i.description}</span>,
    },
    { key: "date", header: "Date", cell: (i) => formatDate(i.issuedAt) },
    {
      key: "amount",
      header: "Amount",
      cell: (i) => <span className="tabular-nums">{formatMoney(i.amount)}</span>,
    },
    {
      key: "status",
      header: "Status",
      cell: (i) => (
        <Badge tone={tone[i.status]} dot>
          {i.status}
        </Badge>
      ),
    },
  ];

  return (
    <>
      <DataTable
        columns={columns}
        rows={invoices}
        loading={loading}
        rowKey={(i) => i.id}
        searchable={(i) => `${i.number} ${i.userName} ${i.description}`}
        searchPlaceholder="Search invoices..."
        onRowClick={setSelected}
        emptyTitle="No invoices yet"
        emptyDescription="Invoices show up here after your first purchase."
      />

      <Modal
        open={selected !== null}
        title={selected?.number ?? ""}
        description={selected ? `Issued ${formatDate(selected.issuedAt)}` : undefined}
        onClose={() => setSelected(null)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setSelected(null)}>
              Close
            </Button>
            <Button onClick={() => window.print()}>
              <RiPrinterLine size={16} /> Print
            </Button>
          </>
        }
      >
        {selected && (
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-2 text-muted">
              <RiReceiptLine size={16} /> Billed to {selected.userName}
            </div>
            <div className="rounded-xl bg-surface-2 p-4">
              <div className="flex justify-between">
                <span>{selected.description}</span>
                <span className="tabular-nums">{formatMoney(selected.amount)}</span>
              </div>
              <div className="mt-3 flex justify-between border-t border-line pt-3 font-semibold">
                <span>Total</span>
                <span className="tabular-nums">{formatMoney(selected.amount)}</span>
              </div>
            </div>
            <Badge tone={tone[selected.status]} dot>
              {selected.status}
            </Badge>
          </div>
        )}
      </Modal>
    </>
  );
}
