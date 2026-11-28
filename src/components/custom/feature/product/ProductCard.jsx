"use client";

import { useTranslations } from "next-intl";
import { Pencil } from "lucide-react";
import { useRouter } from "@/lib/i18n/navigation";
import { truncate } from "@/lib/helper";
import ConfirmButton from "@/components/custom/shared/ConfirmButton";
import { deleteProduct } from "@/lib/api/product";

export default function ProductCard({ product, basePath, isAdmin = false, onDeleted }) {
  const t = useTranslations("products");
  const router = useRouter();

  const productId = product?.id ?? product?._id ?? product?.productId;
  const name = product?.name ?? product?.title ?? t("unknownProduct");
  const description = product?.description;
  const price = product?.price ?? product?.unitPrice;
  const stock = product?.quantity ?? product?.stock ?? product?.stockQuantity;
  const categoryValue = product?.category?.name ?? product?.category;
  const category = typeof categoryValue === "string" ? categoryValue : null;
  const sku = product?.sku ?? product?.reference;

  const openProduct = () => {
    if (!productId) return;
    router.push(`${basePath}/${productId}`);
  };

  const openEdit = (event) => {
    event.stopPropagation();
    if (!productId) return;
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
      className="flex cursor-pointer flex-col rounded-2xl border border-border bg-surface p-5 shadow-sm transition-all hover:border-primary hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate text-base font-bold text-foreground">{name}</h2>
          {description && (
            <p className="mt-1 text-sm text-muted-foreground">
              {truncate(description, 80)}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={openEdit}
            disabled={!productId}
            aria-label={t("edit")}
            className="rounded-lg p-2 text-secondary transition-colors hover:bg-surface-muted disabled:opacity-40"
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
        {price !== undefined && price !== null && (
          <div>
            <dt className="text-xs text-muted-foreground">{t("price")}</dt>
            <dd className="font-semibold text-foreground">{price}</dd>
          </div>
        )}
        {stock !== undefined && stock !== null && (
          <div>
            <dt className="text-xs text-muted-foreground">{t("stock")}</dt>
            <dd className="font-semibold text-foreground">{stock}</dd>
          </div>
        )}
        {category && (
          <div>
            <dt className="text-xs text-muted-foreground">{t("category")}</dt>
            <dd className="font-semibold text-foreground">{category}</dd>
          </div>
        )}
        {sku && (
          <div>
            <dt className="text-xs text-muted-foreground">{t("sku")}</dt>
            <dd className="font-semibold text-foreground">{sku}</dd>
          </div>
        )}
      </dl>
    </article>
  );
}
