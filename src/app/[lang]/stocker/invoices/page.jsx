import { Suspense } from "react";
import InvoicePage from "@/components/custom/feature/invoice/InvoicePage";

export default function StockerInvoicesPage() {
  return (
    <Suspense fallback={null}>
      <InvoicePage
        basePath="/stocker/invoices"
        storageKey="stocker-invoices-page"
        isAdmin={false}
      />
    </Suspense>
  );
}
