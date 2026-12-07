"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { FileText } from "lucide-react";
import LinkedPagination from "@/components/custom/shared/LinkedPagination";
import { openInvoicePdf } from "@/lib/api/invoice";
import { formatDateTime } from "@/lib/helper";

export default function CustomerInvoiceList({ storageKey = "customer-invoices-page" }) {
  const t = useTranslations("invoices");
  const locale = useLocale();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(false);

  return (
    <main className="flex flex-1 flex-col gap-4 p-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-foreground">{t("title")}</h1>
      </div>

      {loading && invoices.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("loading")}</p>
      ) : invoices.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("empty")}</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {invoices.map((invoice, index) => {
            const invoiceId = invoice?.id;
            const totalPrice = invoice?.totalPrice ?? 0;
            const itemsCount = Array.isArray(invoice?.items)
              ? invoice.items.length
              : 0;
            const createdAt = invoice?.createdAt;

            return (
              <article
                key={invoiceId ?? index}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-surface-muted px-2.5 py-1 font-mono text-xs font-bold text-foreground">
                        #{String(invoiceId ?? "")}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-muted-foreground">
                      {t("createdAt")}: {formatDateTime(createdAt, locale)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => openInvoicePdf(invoiceId)}
                    title={t("viewPdf")}
                    aria-label={t("viewPdf")}
                    className="flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-2 text-xs font-semibold text-secondary transition-colors hover:bg-surface-muted"
                  >
                    <FileText size={15} />
                    {t("viewPdf")}
                  </button>
                </div>

                <dl className="grid grid-cols-2 gap-3 border-t border-border pt-3 text-sm">
                  <div>
                    <dt className="text-xs text-muted-foreground">
                      {t("stats.nbProducts")}
                    </dt>
                    <dd className="font-semibold text-foreground">{itemsCount}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">
                      {t("totalPrice")}
                    </dt>
                    <dd className="font-bold text-foreground">
                      {Number(totalPrice).toLocaleString()} DZD
                    </dd>
                  </div>
                </dl>
              </article>
            );
          })}
        </div>
      )}

      <LinkedPagination
        endPoint="/api/invoices/me"
        setList={setInvoices}
        storageKey={storageKey}
        setLoading={setLoading}
      />
    </main>
  );
}
