"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import LinkedPagination from "@/components/custom/shared/LinkedPagination";
import InvoiceCard from "@/components/custom/feature/invoice/InvoiceCard";

export default function InvoiceList({
  invoices,
  setInvoices,
  basePath,
  storageKey,
}) {
  const t = useTranslations("invoices");
  const [loading, setLoading] = useState(false);

  const handleDeleted = (deletedId) => {
    setInvoices((prev) =>
      prev.filter((inv) => String(inv.id) !== String(deletedId))
    );
  };

  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-lg font-bold text-foreground">{t("title")}</h2>

      {loading && invoices.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("loading")}</p>
      ) : invoices.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("empty")}</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {invoices.map((invoice, index) => (
            <InvoiceCard
              key={invoice?.id ?? index}
              invoice={invoice}
              basePath={basePath}
              onDeleted={handleDeleted}
            />
          ))}
        </div>
      )}

      {/* <LinkedPagination
        endPoint="/api/invoices"
        setList={setInvoices}
        storageKey={storageKey}
        setLoading={setLoading}
      /> */}
    </section>
  );
}
