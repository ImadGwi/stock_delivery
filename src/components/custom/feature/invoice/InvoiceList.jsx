"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { FileDown } from "lucide-react";
import LinkedPagination from "@/components/custom/shared/LinkedPagination";
import SortSelect from "@/components/custom/shared/SortSelect";
import InvoiceCard from "@/components/custom/feature/invoice/InvoiceCard";
import DeliveryCompanySelect from "@/components/custom/feature/deliveryCompany/DeliveryCompanySelect";
import { getAllDeliveryCompanies } from "@/lib/api/deliveryCompany";
import { openUnpaidInvoicesPdf } from "@/lib/api/invoice";

export default function InvoiceList({
  invoices,
  setInvoices,
  basePath,
  storageKey,
}) {
  const t = useTranslations("invoices");
  const tSort = useTranslations("sort");
  const [loading, setLoading] = useState(false);
  const [companies, setCompanies] = useState([]);
  const [filterDeliveryCompanyId, setFilterDeliveryCompanyId] = useState(null);

  const baseEndPoint = filterDeliveryCompanyId
    ? `/api/invoices?deliveryCompanyId=${encodeURIComponent(
        String(filterDeliveryCompanyId)
      )}`
    : "/api/invoices";
  const [endPoint, setEndPoint] = useState(baseEndPoint);

  const sortOptions = [
    { label: tSort("createdAt"), value: "createdAt" },
    { label: tSort("updatedAt"), value: "updatedAt" },
  ];

  useEffect(() => {
    let active = true;
    async function loadCompanies() {
      try {
        const list = await getAllDeliveryCompanies();
        if (!active) return;
        setCompanies(Array.isArray(list) ? list : []);
      } catch {
        // Leave empty if unavailable
      }
    }
    loadCompanies();
    return () => {
      active = false;
    };
  }, [invoices.length]);

  const companyNameById = useMemo(() => {
    const map = {};
    for (const c of companies) {
      if (c?.id !== undefined && c?.id !== null) {
        map[String(c.id)] = c.name;
      }
    }
    return map;
  }, [companies]);

  const handleDeleted = (deletedId) => {
    setInvoices((prev) =>
      prev.filter((inv) => String(inv.id) !== String(deletedId))
    );
  };

  const handlePaid = (paidId) => {
    setInvoices((prev) =>
      prev.map((inv) =>
        String(inv.id) === String(paidId) ? { ...inv, isPaid: true } : inv
      )
    );
  };

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-foreground">{t("title")}</h2>

        <div className="flex flex-wrap items-center gap-3">
          <div className="w-56">
            <DeliveryCompanySelect
              value={filterDeliveryCompanyId}
              onChange={setFilterDeliveryCompanyId}
              className="py-2 text-xs"
            />
          </div>

          <SortSelect
            endPoint={baseEndPoint}
            options={sortOptions}
            onEndpointChange={setEndPoint}
          />

          <button
            type="button"
            onClick={() => openUnpaidInvoicesPdf(filterDeliveryCompanyId)}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-secondary shadow-xs transition-colors hover:bg-surface-muted cursor-pointer"
          >
            <FileDown size={15} />
            {t("unpaidPdf")}
          </button>
        </div>
      </div>

      {loading && invoices.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("loading")}</p>
      ) : invoices.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("empty")}</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {invoices.map((invoice, index) => {
            const dcId =
              invoice?.deliveryCompanyI;
            const deliveryCompanyName =
              dcId !== undefined && dcId !== null
                ? companyNameById[String(dcId)] ?? null
                : null;
            return (
              <InvoiceCard
                key={invoice?.id ?? index}
                invoice={invoice}
                basePath={basePath}
                deliveryCompanyName={deliveryCompanyName}
                onDeleted={handleDeleted}
                onPaid={handlePaid}
              />
            );
          })}
        </div>
      )}

      <LinkedPagination
        endPoint={endPoint}
        setList={setInvoices}
        storageKey={storageKey}
        setLoading={setLoading}
        itemsPerPage={30}

      />
    </section>
  );
}
