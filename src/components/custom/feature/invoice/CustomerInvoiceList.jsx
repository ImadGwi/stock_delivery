"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { FileText, Pencil } from "lucide-react";
import { useRouter } from "@/lib/i18n/navigation";
import LinkedPagination from "@/components/custom/shared/LinkedPagination";
import SortSelect from "@/components/custom/shared/SortSelect";
import { openInvoicePdf } from "@/lib/api/invoice";
import { copyToClipboard, formatDateTime, isDeadlinePassed } from "@/lib/helper";

export default function CustomerInvoiceList({
  endPoint = "/api/invoices/me",
  storageKey = "customer-invoices-page",
  embedded = false,
  invoiceBasePath = null,
}) {
  const t = useTranslations("invoices");
  const tSort = useTranslations("sort");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const router = useRouter();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [resolvedEndPoint, setResolvedEndPoint] = useState(endPoint);

  const sortOptions = [
    { label: tSort("createdAt"), value: "createdAt" },
    { label: tSort("updatedAt"), value: "updatedAt" },
  ];

  const Wrapper = embedded ? "section" : "main";
  const wrapperClass = embedded
    ? "flex w-full flex-col gap-4"
    : "flex flex-1 flex-col gap-4 p-6";

  return (
    <Wrapper className={wrapperClass}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {embedded ? (
          <h2 className="text-lg font-bold text-foreground">{t("title")}</h2>
        ) : (
          <h1 className="text-2xl font-bold text-foreground">{t("title")}</h1>
        )}
        <SortSelect
          endPoint={endPoint}
          options={sortOptions}
          onEndpointChange={setResolvedEndPoint}
        />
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
            const updateDeadline = invoice?.updateDeadline;
            const deadlineExpired = isDeadlinePassed(updateDeadline);

            return (
              <article
                key={invoiceId ?? index}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className="cursor-pointer rounded-md bg-surface-muted px-2.5 py-1 font-mono text-xs font-bold text-foreground"
                        title={tCommon("copy")}
                        onClick={() =>
                          copyToClipboard(String(invoiceId ?? ""), tCommon("copied"))
                        }
                      >
                        {String(invoiceId ?? "")}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-muted-foreground">
                      {t("createdAt")}: {formatDateTime(createdAt, locale)}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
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

                    {invoiceBasePath && (
                      <button
                        type="button"
                        disabled={deadlineExpired || invoiceId === undefined || invoiceId === null}
                        onClick={() =>
                          router.push(
                            `${invoiceBasePath}?invoiceId=${encodeURIComponent(
                              String(invoiceId)
                            )}`
                          )
                        }
                        title={deadlineExpired ? t("deadlineExpired") : t("edit")}
                        aria-label={t("edit")}
                        className="rounded-xl border border-border bg-surface p-2 text-secondary transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Pencil size={15} />
                      </button>
                    )}
                  </div>
                </div>

                <dl className="grid grid-cols-2 gap-3 border-t border-border pt-3 text-sm sm:grid-cols-3">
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
                  {updateDeadline && (
                    <div className="col-span-2 sm:col-span-1">
                      <dt className="text-xs text-muted-foreground">
                        {t("updateDeadline")}
                      </dt>
                      <dd
                        className={`text-xs font-semibold ${
                          deadlineExpired ? "text-danger" : "text-foreground"
                        }`}
                      >
                        {formatDateTime(updateDeadline, locale)}
                      </dd>
                    </div>
                  )}
                </dl>
              </article>
            );
          })}
        </div>
      )}

      <LinkedPagination
        endPoint={resolvedEndPoint}
        setList={setInvoices}
        storageKey={storageKey}
        setLoading={setLoading}
      />
    </Wrapper>
  );
}
