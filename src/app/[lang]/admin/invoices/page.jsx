import { Suspense } from "react";
import InvoicePage from "@/components/custom/feature/invoice/InvoicePage";

export default function AdminInvoicesPage() {
  return (
    <Suspense fallback={null}>
      <InvoicePage
        basePath="/admin/invoices"
        storageKey="admin-invoices-page"
        isAdmin={true}
      />
    </Suspense>
  );
}
