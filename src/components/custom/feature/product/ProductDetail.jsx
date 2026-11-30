"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { Link, useRouter } from "@/lib/i18n/navigation";
import ConfirmButton from "@/components/custom/shared/ConfirmButton";
import { deleteProduct, getProduct } from "@/lib/api/product";
import { formatDateTime } from "@/lib/helper";

export default function ProductDetail({ productId, basePath, isAdmin = false }) {
  const t = useTranslations("products");
  const router = useRouter();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchProduct() {
      if (!productId) return;
      setLoading(true);
      setError("");
      try {
        const res = await getProduct(productId);
        if (!active) return;
        const data = res?.product ?? res?.data ?? res;
        setProduct(data);
      } catch (err) {
        if (!active) return;
        setError(err?.response?.data?.message || t("form.loadError"));
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchProduct();
    return () => {
      active = false;
    };
  }, [productId, t]);

  const handleDelete = async () => {
    if (!productId) return;
    await deleteProduct(productId);
    router.push(basePath);
    router.refresh();
  };

  const productName = product?.productName ?? product?.name ?? t("unknownProduct");
  const idValue = product?.id ?? product?.productId ?? productId;
  const sellPrice = product?.sellPrice ?? product?.price;
  const buyPrice = product?.buyPrice;
  const quantity = product?.quantity ?? product?.stock;
  const selledQuantity = product?.selledQuantity ?? 0;
  const createdAt = product?.createdAt;
  const updatedAt = product?.updatedAt;

  return (
    <main data-is-admin={isAdmin} className="flex flex-1 flex-col items-center p-6 w-full">
      <div className="w-full max-w-2xl flex flex-col gap-6">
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
              href={`${basePath}/add?productId=${encodeURIComponent(productId)}`}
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
              <h2 className="text-xl font-bold text-foreground">{productName}</h2>
              <p className="mt-1 font-mono text-xs text-muted-foreground">{idValue}</p>
            </div>

            <dl className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {t("sellPrice")}
                </dt>
                <dd className="mt-1 text-base font-bold text-foreground">
                  {sellPrice !== undefined && sellPrice !== null
                    ? `${Number(sellPrice).toLocaleString()} DZD`
                    : "—"}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {t("buyPrice")}
                </dt>
                <dd className="mt-1 text-base font-bold text-foreground">
                  {buyPrice !== undefined && buyPrice !== null
                    ? `${Number(buyPrice).toLocaleString()} DZD`
                    : "—"}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {t("quantity")}
                </dt>
                <dd className="mt-1 text-sm font-semibold text-foreground">
                  {quantity !== undefined && quantity !== null ? quantity : "—"}
                </dd>
              </div>

              <div>
                <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {t("selledQuantity")}
                </dt>
                <dd className="mt-1 text-sm font-semibold text-foreground">
                  {selledQuantity !== undefined && selledQuantity !== null
                    ? selledQuantity
                    : "—"}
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
      </div>
    </main>
  );
}
