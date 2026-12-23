import { useQuery } from "@tanstack/react-query";
import { listInvoices } from "@/api/billing";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { InvoiceTable } from "./InvoiceTable";

export default function PaymentsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["invoices", "all"],
    queryFn: () => listInvoices(),
  });

  return (
    <>
      <PageHeader title="Payments" description="All invoices across every building." />
      <Card>
        <InvoiceTable invoices={data} loading={isLoading} showUser />
      </Card>
    </>
  );
}
