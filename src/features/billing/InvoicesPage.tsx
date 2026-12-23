import { useQuery } from "@tanstack/react-query";
import { listInvoices } from "@/api/billing";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { useAuth } from "@/stores/auth";
import { InvoiceTable } from "./InvoiceTable";

export default function InvoicesPage() {
  const user = useAuth((s) => s.user)!;
  const { data, isLoading } = useQuery({
    queryKey: ["invoices", user.id],
    queryFn: () => listInvoices(user.id),
  });

  return (
    <>
      <PageHeader title="Invoices" description="Every payment you've made, newest first." />
      <Card>
        <InvoiceTable invoices={data} loading={isLoading} />
      </Card>
    </>
  );
}
