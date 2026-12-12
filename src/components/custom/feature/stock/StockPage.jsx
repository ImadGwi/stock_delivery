"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import ConfirmButton from "@/components/custom/shared/ConfirmButton";
import LinkedPagination from "@/components/custom/shared/LinkedPagination";
import ProductCombobox from "@/components/custom/feature/product/ProductCombobox";
import {
  addStock,
  canDeleteStockEntry,
  deleteStock,
} from "@/lib/api/stock";
import { formatDateTime } from "@/lib/helper";

const LABEL_CLASS =
  "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground";

export default function StockPage({ storageKey, isAdmin = false }) {
  const t = useTranslations("stock");
  const locale = useLocale();

  const [selectedProductId, setSelectedProductId] = useState("");
  const [items, setItems] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refresh, setRefresh] = useState(0);

  const handleSelectProduct = (product) => {
    const prodId = product?.id ?? product?.productId;
    if (!prodId) return;
    setSelectedProductId(String(prodId));

    const productName = product?.productName ?? product?.name ?? "";
    setItems((prev) => {
      const exists = prev.some((it) => String(it.productId) === String(prodId));
      if (exists) {
        return prev.map((it) =>
          String(it.productId) === String(prodId)
            ? { ...it, addedQuantity: Number(it.addedQuantity || 0) + 1 }
            : it
        );
      }
      return [...prev, { productId: prodId, productName, addedQuantity: 1 }];
    });
  };

  const handleQtyChange = (productId, rawValue) => {
    const parsed = rawValue === "" ? "" : Math.max(0, parseInt(rawValue, 10) || 0);
    setItems((prev) =>
      prev.map((it) =>
        String(it.productId) === String(productId)
          ? { ...it, addedQuantity: parsed }
          : it
      )
    );
  };

  const handleRemoveRow = (productId) => {
    setItems((prev) => prev.filter((it) => String(it.productId) !== String(productId)));
  };

  const handleConfirmAdd = async () => {
    if (items.length === 0) {
      const msg = t("errors.itemsRequired");
      toast.error(msg);
      throw new Error(msg);
    }

    const hasInvalid = items.some(
      (it) => !Number.isInteger(Number(it.addedQuantity)) || Number(it.addedQuantity) <= 0
    );
    if (hasInvalid) {
      const msg = t("errors.invalidQuantity");
      toast.error(msg);
      throw new Error(msg);
    }

    const payload = items.map((it) => ({
      productId: it.productId,
      addedQuantity: Number(it.addedQuantity),
    }));

    const toastId = toast.loading(t("toast.saving"));
    setSubmitting(true);
    try {
      const res = await addStock(payload);
      const rawCreated = Array.isArray(res)
        ? res
        : Array.isArray(res?.items)
          ? res.items
          : Array.isArray(res?.data)
            ? res.data
            : null;

      const createdList = rawCreated
        ? rawCreated.map((entry, idx) => {
            const matched =
              items.find((it) => String(it.productId) === String(entry?.productId)) ??
              items[idx];
            return {
              ...entry,
              id: entry?.id ,
              productId: entry?.productId ?? matched?.productId,
              productName: matched?.productName ?? "",
              addedQuantity: Number(
                entry?.addedQuantity ?? matched?.addedQuantity ?? 0
              ),
              createdAt: entry?.createdAt ?? new Date().toISOString(),
            };
          })
        : items.map((it, idx) => ({
            id: `${Date.now()}-${idx}`,
            productId: it.productId,
            productName: it.productName,
            addedQuantity: Number(it.addedQuantity),
            createdAt: new Date().toISOString(),
          }));

      toast.dismiss(toastId);
      toast.success(t("toast.saveSuccess"));
      setEntries((prev) => [...createdList, ...prev]);
      setItems([]);
      setSelectedProductId("");
    } catch (err) {
      toast.dismiss(toastId);
      const message =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        err?.message ||
        t("toast.errorFallback");
      toast.error(message);
      throw new Error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async (entry) => {
    const stockId = entry?.id ?? entry?._id;
    if (!stockId) return;
    const toastId = toast.loading(t("toast.deleting"));
    try {
      await deleteStock(stockId, entry?.productId, entry?.addedQuantity);
      toast.dismiss(toastId);
      toast.success(t("toast.deleteSuccess"));
      setEntries((prev) => prev.filter((e) => String(e.id ?? e._id) !== String(stockId)));
    } catch (err) {
      toast.dismiss(toastId);
      const message =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        err?.message ||
        t("toast.errorFallback");
      toast.error(message);
      throw new Error(message);
    }
  };

  return (
    <main data-is-admin={isAdmin} className="flex flex-1 flex-col gap-6 p-6">
      <h1 className="text-2xl font-bold text-foreground">{t("title")}</h1>

      {/* Add Stock Form */}
      <section className="w-full rounded-2xl border border-border bg-surface p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-bold text-foreground">{t("addTitle")}</h2>

        <div className="max-w-md">
          <label className={LABEL_CLASS}>{t("productLabel")}</label>
          <ProductCombobox
            value={selectedProductId}
            onChange={handleSelectProduct}
            disabled={submitting}
            priceField="buyPrice"
          />
        </div>

        <div className="mt-5">
          {items.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border bg-surface-muted/50 px-4 py-4 text-center text-xs text-muted-foreground">
              {t("noItems")}
            </p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-start text-sm">
                <thead className="border-b border-border bg-surface-muted text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-2.5 text-start font-semibold">
                      {t("productLabel")}
                    </th>
                    <th className="px-4 py-2.5 text-start font-semibold">
                      {t("addedQuantityLabel")}
                    </th>
                    <th className="px-4 py-2.5 text-end font-semibold">
                      {t("removeRow")}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {items.map((item) => (
                    <tr key={item.productId} className="bg-surface">
                      <td className="px-4 py-2.5 font-medium text-foreground">
                        {item.productName || item.productId}
                      </td>
                      <td className="px-4 py-2.5">
                        <input
                          type="number"
                          min="1"
                          step="1"
                          value={item.addedQuantity}
                          disabled={submitting}
                          onChange={(e) =>
                            handleQtyChange(item.productId, e.target.value)
                          }
                          className="w-28 rounded-lg border border-border bg-surface-muted px-3 py-1.5 text-sm text-foreground outline-none focus:border-ring focus:bg-surface"
                        />
                      </td>
                      <td className="px-4 py-2.5 text-end">
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => handleRemoveRow(item.productId)}
                          aria-label={t("removeRow")}
                          className="inline-flex rounded-lg p-1.5 text-danger transition-colors hover:bg-danger-surface disabled:opacity-40"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="mt-5 flex justify-end border-t border-border pt-4">
          <ConfirmButton
            type="button"
            variant="primary"
            title={t("confirmTitle")}
            description={t("confirmDescription")}
            confirmLabel={t("submit")}
            disabled={submitting}
            onConfirm={handleConfirmAdd}
            className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
          >
            <Plus size={16} />
            {t("submit")}
          </ConfirmButton>
        </div>
      </section>

      {/* Stock Additions History */}
      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-bold text-foreground">{t("historyTitle")}</h2>

        {loading && entries.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("loading")}</p>
        ) : entries.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("empty")}</p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {entries.map((entry, idx) => {
              const entryId = entry?.id ?? entry?._id;
              const deletable = canDeleteStockEntry(entry?.createdAt);
              return (
                <article
                  key={entryId ?? idx}
                  className="flex items-start justify-between gap-3 rounded-2xl border border-border bg-surface p-5 shadow-sm"
                >
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-bold text-foreground">
                      {entry?.productName ?? entry?.product?.productName ?? entry?.productId}
                    </h3>
                    <p className="mt-1 text-sm font-semibold text-success">
                      +{entry?.addedQuantity ?? 0}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {t("createdAt")}: {formatDateTime(entry?.createdAt, locale)}
                    </p>
                  </div>

                  <ConfirmButton
                    type="icon"
                    icon="Trash2"
                    title={t("deleteTitle")}
                    description={t("deleteDescription")}
                    confirmLabel={t("delete")}
                    variant="danger"
                    disabled={!deletable || !entryId}
                    onConfirm={() => handleConfirmDelete(entry)}
                  />
                </article>
              );
            })}
          </div>
        )}

        <LinkedPagination
          endPoint="/api/stock"
          setList={setEntries}
          storageKey={storageKey}
          setLoading={setLoading}
          refresh={refresh}
        />
      </section>
    </main>
  );
}
