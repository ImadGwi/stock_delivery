"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { Link, useRouter } from "@/lib/i18n/navigation";
import ConfirmButton from "@/components/custom/shared/ConfirmButton";
import CustomerInvoiceList from "@/components/custom/feature/invoice/CustomerInvoiceList";
import { deleteCustomer, getCustomer } from "@/lib/api/customer";
import { formatDateTime } from "@/lib/helper";

export default function CustomerDetail({ customerId, basePath, isAdmin = false }) {
  const t = useTranslations("customers");
  const router = useRouter();

  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchCustomer() {
      if (!customerId) return;
      setLoading(true);
      setError("");
      try {
        const res = await getCustomer(customerId);
        if (!active) return;
        const data = res?.customer ?? res?.data ?? res;
        setCustomer(data);
      } catch (err) {
        if (!active) return;
        setError(err?.response?.data?.message || t("form.loadError"));
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchCustomer();
    return () => {
      active = false;
    };
  }, [customerId, t]);

  const handleDelete = async () => {
    if (!customerId) return;
    await deleteCustomer(customerId);
    router.push(basePath);
    router.refresh();
  };

  const name = customer?.name ?? t("unknownCustomer");
  const idValue = customer?.customerId ?? customer?.id ?? customerId;
  const username = customer?.username;
  const phone = customer?.phone;
  const location = customer?.location;
  const creditLimit = customer?.creditLimit;
  const totalAmount = customer?.totalAmount;
  const currentAmount = customer?.currentAmount;
  const orderCount = customer?.orderCount ?? 0;
  const createdAt = customer?.createdAt;
  const updatedAt = customer?.updatedAt;

  return (
    <main data-is-admin={isAdmin} className="flex flex-1 flex-col items-center p-6 w-full">
      <div className="w-full max-w-6xl flex flex-col gap-6">
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href={basePath}
              className="flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted"
            >
              <ArrowLeft size={16} className="rtl:rotate-180" />
              {t("back")}
            </Link>
            {/* <h1 className="text-2xl font-bold text-foreground">{t("detailTitle")}</h1> */}
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={`${basePath}/add?customerId=${encodeURIComponent(customerId)}`}
              className="flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-sm font-semibold text-secondary transition-colors hover:bg-surface-muted"
            >
              <Pencil size={16} />
              {t("edit")}
            </Link>

            <ConfirmButton
              type="button"
              variant="danger"
              title={t("deleteTitle")}
              description={t("deleteDescription")}
              confirmLabel={t("delete")}
              disabled={loading}
              onConfirm={handleDelete}
              className="flex items-center gap-2 rounded-xl bg-danger px-3 py-2 text-sm font-semibold text-secondary-foreground hover:opacity-90"
            >
              <Trash2 size={16} />
              {t("delete")}
            </ConfirmButton>
          </div>
        </div>

        {/* Content body */}
        {loading ? (
          <p className="text-sm text-muted-foreground">{t("loading")}</p>
        ) : error ? (
          <div className="rounded-xl border border-danger/30 bg-danger-surface px-4 py-3 text-sm text-danger">
            {error}
          </div>
        ) : (
          <section className="w-full rounded-2xl border border-border bg-surface p-6 shadow-sm">
            <div className="border-b border-border pb-4">
              <h2 className="text-xl font-bold text-foreground">{name}</h2>
              {username && (
                <p className="mt-1 text-sm text-muted-foreground">@{username}</p>
              )}
            </div>

            <dl className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {t("id")}
                </dt>
                <dd className="mt-1 font-mono text-sm font-semibold text-foreground">
                  {idValue}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {t("phone")}
                </dt>
                <dd className="mt-1 text-sm font-semibold text-foreground">
                  {phone || "—"}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {t("location")}
                </dt>
                <dd className="mt-1 text-sm font-semibold text-foreground">
                  {location || "—"}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {t("creditLimit")}
                </dt>
                <dd className="mt-1 text-sm font-semibold text-foreground">
                  {creditLimit !== undefined && creditLimit !== null
                    ? `${Number(creditLimit).toLocaleString()} DZD`
                    : "—"}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {t("currentAmount")}
                </dt>
                <dd className="mt-1 text-sm font-semibold text-foreground">
                  {currentAmount !== undefined && currentAmount !== null
                    ? `${Number(currentAmount).toLocaleString()} DZD`
                    : "—"}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {t("totalAmount")}
                </dt>
                <dd className="mt-1 text-sm font-semibold text-foreground">
                  {totalAmount !== undefined && totalAmount !== null
                    ? `${Number(totalAmount).toLocaleString()} DZD`
                    : "—"}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {t("orderCount")}
                </dt>
                <dd className="mt-1 text-sm font-semibold text-foreground">
                  {orderCount}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {t("createdAt")}
                </dt>
                <dd className="mt-1 text-sm font-semibold text-foreground">
                  {formatDateTime(createdAt)}
                </dd>
              </div>

              {updatedAt && (
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {t("updatedAt")}
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-foreground">
                    {formatDateTime(updatedAt)}
                  </dd>
                </div>
              )}
            </dl>
          </section>
        )}

        {!loading && !error && idValue && (
          <CustomerInvoiceList
            endPoint={`/api/invoices/${encodeURIComponent(String(idValue))}`}
            storageKey={`customer-${idValue}-invoices`}
            invoiceBasePath={isAdmin ? "/admin/invoices" : "/stocker/invoices"}
            embedded
          />
        )}
      </div>
    </main>
  );
}
