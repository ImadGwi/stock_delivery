"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import LinkedPagination from "@/components/custom/shared/LinkedPagination";
import SortSelect from "@/components/custom/shared/SortSelect";
import InvoiceCard from "@/components/custom/feature/invoice/InvoiceCard";
import CustomerCombobox from "@/components/custom/feature/customer/CustomerCombobox";

export default function InvoiceList({
  invoices,
  setInvoices,
  basePath,
  storageKey,
}) {
  const t = useTranslations("invoices");
  const tSort = useTranslations("sort");
  const [loading, setLoading] = useState(false);
  const [filterCustomerId, setFilterCustomerId] = useState(null);

  const baseEndPoint = filterCustomerId
    ? `/api/invoices?customerId=${encodeURIComponent(filterCustomerId)}`
    : "/api/invoices";
  const [endPoint, setEndPoint] = useState(baseEndPoint);

  const sortOptions = [
    { label: tSort("createdAt"), value: "createdAt" },
    { label: tSort("updatedAt"), value: "updatedAt" },
  ];

  const handleDeleted = (deletedId) => {
    setInvoices((prev) =>
      prev.filter((inv) => String(inv.id) !== String(deletedId))
    );
  };

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-foreground">{t("title")}</h2>

        <div className="flex flex-wrap items-center gap-3">
          <SortSelect
            endPoint={baseEndPoint}
            options={sortOptions}
            onEndpointChange={setEndPoint}
          />
          <div className="w-full sm:w-72">
            <CustomerCombobox
              value={filterCustomerId ?? ""}
              allowClear
              placeholder={t("filterByCustomer")}
              onChange={(customer) =>
                setFilterCustomerId(
                  customer ? String(customer.customerId ?? customer.id) : null
                )
              }
            />
          </div>
        </div>
      </div>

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

      <LinkedPagination
        endPoint={endPoint}
        setList={setInvoices}
        storageKey={storageKey}
        setLoading={setLoading}
      />
    </section>
  );
}
