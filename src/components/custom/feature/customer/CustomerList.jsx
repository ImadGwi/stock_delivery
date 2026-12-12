"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Plus } from "lucide-react";
import { Link } from "@/lib/i18n/navigation";
import LinkedPagination from "@/components/custom/shared/LinkedPagination";
import SortSelect from "@/components/custom/shared/SortSelect";
import CustomerCard from "@/components/custom/feature/customer/CustomerCard";

export default function CustomerList({ basePath, storageKey, isAdmin = false }) {
  const t = useTranslations("customers");
  const tSort = useTranslations("sort");
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [endPoint, setEndPoint] = useState("/api/customers");

  const sortOptions = [
    { label: tSort("name"), value: "name" },
    { label: tSort("createdAt"), value: "createdAt" },
  ];

  const handleDeleted = () => {
    setRefresh((value) => value + 1);
  };

  return (
    <main className="flex flex-1 flex-col gap-4 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-foreground">{t("title")}</h1>
        <div className="flex flex-wrap items-center gap-3">
          <SortSelect
            endPoint="/api/customers"
            options={sortOptions}
            onEndpointChange={setEndPoint}
          />
          <Link
            href={`${basePath}/add`}
            className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            <Plus size={18} />
            {t("add")}
          </Link>
        </div>
      </div>

      {loading && customers.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("loading")}</p>
      ) : customers.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("empty")}</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {customers.map((customer, index) => (
            <CustomerCard
              key={customer?.customerId ?? customer?.id ?? customer?._id ?? index}
              customer={customer}
              basePath={basePath}
              isAdmin={isAdmin}
              onDeleted={handleDeleted}
            />
          ))}
        </div>
      )}

      <LinkedPagination
        endPoint={endPoint}
        setList={setCustomers}
        storageKey={storageKey}
        setLoading={setLoading}
        refresh={refresh}
      />
    </main>
  );
}
