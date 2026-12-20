"use client";

import { useTranslations } from "next-intl";
import { Pencil } from "lucide-react";
import { useRouter } from "@/lib/i18n/navigation";
import ConfirmButton from "@/components/custom/shared/ConfirmButton";
import { deleteProduct } from "@/lib/api/product";
import { PRODUCT_FALLBACK_IMAGE, validateImageUrl } from "@/lib/helper";

export default function ProductCard({ product, basePath, isAdmin = false, onDeleted }) {
  const t = useTranslations("products");
  const router = useRouter();

  const productId = product?.id;
  const name = product?.productName ?? product?.name ?? t("unknownProduct");
  const sellPrice = product?.sellPrice;
  const buyPrice = product?.buyPrice;
  const quantity = product?.quantity;
  const selledQuantity = product?.selledQuantity;
  const barCode = product?.barCode ?? "--";
  const rawImage = product?.image_url ?? product?.imageUrl;
  const imageSrc = validateImageUrl(rawImage)
    ? rawImage.trim()
    : PRODUCT_FALLBACK_IMAGE;
  const canEdit = Boolean(productId);

  const openProduct = () => {
    if (!productId) return;
    router.push(`${basePath}/${productId}`);
  };

  const openEdit = (event) => {
    event.stopPropagation();
    if (!canEdit) return;
    router.push(`${basePath}/add?productId=${encodeURIComponent(productId)}`);
  };

  const handleDelete = async () => {
    if (!productId) return;
    await deleteProduct(productId);
    onDeleted?.();
  };

  const handleKeyDown = (event) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openProduct();
    }
  };

  return (
    <article
      role="button"
      tabIndex={0}
      data-is-admin={isAdmin}
      onClick={openProduct}
      onKeyDown={handleKeyDown}
      className="flex cursor-pointer flex-row items-stretch overflow-hidden rounded-2xl border border-border bg-surface shadow-sm transition-all hover:border-primary hover:shadow-md"
    >
      <div className="w-28 shrink-0 overflow-hidden border-e border-border bg-surface-muted sm:w-36">
        <img
          src={imageSrc}
          alt={name}
          onError={(e) => {
            if (!e.currentTarget.src.endsWith(PRODUCT_FALLBACK_IMAGE)) {
              e.currentTarget.src = PRODUCT_FALLBACK_IMAGE;
            }
          }}
          className="h-full w-full object-cover"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate text-base font-bold text-foreground">{name}</h2>
          <div className="mt-0.5 flex flex-wrap items-center gap-2">
            {productId && (
              <p className="font-mono text-xs text-muted-foreground">{productId}</p>
            )}
            {barCode && (
              <span className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-[11px] font-semibold text-secondary">
                {barCode}
              </span>
            )}
          </div>
        </div>

        <div
          className="flex shrink-0 items-center gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={openEdit}
            disabled={!canEdit}
            aria-label={t("edit")}
            className="rounded-lg p-2 text-secondary transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Pencil size={16} />
          </button>

          <ConfirmButton
            type="icon"
            icon="Trash2"
            title={t("deleteTitle")}
            description={t("deleteDescription")}
            confirmLabel={t("delete")}
            variant="danger"
            disabled={!productId}
            onConfirm={handleDelete}
          />
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
        {sellPrice !== undefined && sellPrice !== null && (
          <div>
            <dt className="text-xs text-muted-foreground">{t("sellPrice")}</dt>
            <dd className="font-semibold text-foreground">
              {Number(sellPrice).toLocaleString()} DZD
            </dd>
          </div>
        )}
        {buyPrice !== undefined && buyPrice !== null && (
          <div>
            <dt className="text-xs text-muted-foreground">{t("buyPrice")}</dt>
            <dd className="font-semibold text-foreground">
              {Number(buyPrice).toLocaleString()} DZD
            </dd>
          </div>
        )}
        {quantity !== undefined && quantity !== null && (
          <div>
            <dt className="text-xs text-muted-foreground">{t("quantity")}</dt>
            <dd className="font-semibold text-foreground">{quantity}</dd>
          </div>
        )}
        {selledQuantity !== undefined && selledQuantity !== null && (
          <div>
            <dt className="text-xs text-muted-foreground">{t("selledQuantity")}</dt>
            <dd className="font-semibold text-foreground">{selledQuantity}</dd>
          </div>
        )}
      </dl>
      </div>
    </article>
  );
}
