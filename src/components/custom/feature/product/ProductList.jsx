"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Plus } from "lucide-react";
import { Link } from "@/lib/i18n/navigation";
import LinkedPagination from "@/components/custom/shared/LinkedPagination";
import SortSelect from "@/components/custom/shared/SortSelect";
import ProductCard from "@/components/custom/feature/product/ProductCard";

export default function ProductList({ basePath, storageKey, isAdmin = false }) {
  const t = useTranslations("products");
  const tSort = useTranslations("sort");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [endPoint, setEndPoint] = useState("/api/products");

  const sortOptions = [
    { label: tSort("productName"), value: "productName" },
    { label: tSort("createdAt"), value: "createdAt" },
    { label: tSort("updatedAt"), value: "updatedAt" },
    { label: tSort("sellPrice"), value: "sellPrice" },
    { label: tSort("buyPrice"), value: "buyPrice" },
    { label: tSort("quantity"), value: "quantity" },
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
            endPoint="/api/products"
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

      {loading && products.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("loading")}</p>
      ) : products.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("empty")}</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {products.map((product, index) => (
            <ProductCard
              key={product?.id ?? product?._id ?? product?.sku ?? index}
              product={product}
              basePath={basePath}
              isAdmin={isAdmin}
              onDeleted={handleDeleted}
            />
          ))}
        </div>
      )}

      <LinkedPagination
        endPoint={endPoint}
        setList={setProducts}
        storageKey={storageKey}
        setLoading={setLoading}
        refresh={refresh}
      />
    </main>
  );
}
