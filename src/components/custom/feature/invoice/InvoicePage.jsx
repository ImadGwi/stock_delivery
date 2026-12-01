"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useRouter } from "@/lib/i18n/navigation";
import InvoiceCreateForm from "@/components/custom/feature/invoice/InvoiceCreateForm";
import InvoiceEditForm from "@/components/custom/feature/invoice/InvoiceEditForm";
import InvoiceList from "@/components/custom/feature/invoice/InvoiceList";
import { MOCK_INVOICES } from "@/lib/api/invoice";

export default function InvoicePage({ basePath, storageKey, isAdmin = false }) {
  const t = useTranslations("invoices");
  const searchParams = useSearchParams();
  const router = useRouter();
  const invoiceId = searchParams.get("invoiceId");

  const [invoices, setInvoices] = useState(MOCK_INVOICES);

  const handleCreated = (newInvoice) => {
    setInvoices((prev) => [newInvoice, ...prev]);
  };

  const handleUpdated = (updatedInvoice) => {
    setInvoices((prev) =>
      prev.map((inv) =>
        String(inv.id) === String(updatedInvoice.id) ? updatedInvoice : inv
      )
    );
    router.push(basePath);
  };

  return (
    <main data-is-admin={isAdmin} className="flex flex-1 flex-col gap-6 p-6">
      <h1 className="text-2xl font-bold text-foreground">{t("title")}</h1>

      {invoiceId ? (
        <InvoiceEditForm
          invoiceId={invoiceId}
          basePath={basePath}
          onUpdated={handleUpdated}
        />
      ) : (
        <InvoiceCreateForm onCreated={handleCreated} />
      )}

      <InvoiceList
        invoices={invoices}
        setInvoices={setInvoices}
        basePath={basePath}
        storageKey={storageKey}
      />
    </main>
  );
}
