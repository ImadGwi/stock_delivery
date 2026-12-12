"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Save, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Link } from "@/lib/i18n/navigation";
import ConfirmButton from "@/components/custom/shared/ConfirmButton";
import CustomerCombobox from "@/components/custom/feature/customer/CustomerCombobox";
import ProductCombobox from "@/components/custom/feature/product/ProductCombobox";
import { getInvoice, updateInvoice } from "@/lib/api/invoice";
import { getAllProducts } from "@/lib/api/product";
import { computeInvoiceStats } from "@/lib/helper";
import { invoiceSchema } from "@/lib/schema";

const LABEL_CLASS =
  "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground";

export default function InvoiceEditForm({ invoiceId, basePath, onUpdated }) {
  const t = useTranslations("invoices");

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [selectedProductId, setSelectedProductId] = useState("");
  const [items, setItems] = useState([]);
  const [updateDeadline, setUpdateDeadline] = useState(null);
  const [createdAt, setCreatedAt] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadInvoice() {
      setLoading(true);
      setLoadError("");
      try {
        const [res, allProdRes] = await Promise.all([
          getInvoice(invoiceId),
          getAllProducts().catch(() => null),
        ]);
        if (!active) return;
        const inv = res?.invoice ?? res?.data ?? res;
        const prodList = Array.isArray(allProdRes)
          ? allProdRes
          : allProdRes?.products ?? allProdRes?.items ?? allProdRes?.data ?? [];

        setCustomerId(String(inv?.customerId ?? ""));
        setCustomerName(inv?.customerName ?? "");
        setItems(
          Array.isArray(inv?.items)
            ? inv.items.map((it) => {
                const matched = prodList.find(
                  (p) => String(p?.id ?? p?.productId) === String(it.productId)
                );
                const stockQty = matched ? Number(matched.quantity ?? 0) : undefined;
                return {
                  productId: it.productId,
                  productName: it.productName ?? matched?.productName ?? "",
                  quantity: Number(it.quantity ?? 1),
                  maxQuantity: stockQty,
                  unitPrice: Number(it.unitPrice ?? it.sellPrice ?? 0),
                };
              })
            : []
        );
        setUpdateDeadline(inv?.updateDeadline ?? null);
        setCreatedAt(inv?.createdAt ?? null);
      } catch (err) {
        if (!active) return;
        setLoadError(err?.response?.data?.message || t("loadError"));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadInvoice();
    return () => {
      active = false;
    };
  }, [invoiceId, t]);

  const stats = useMemo(() => computeInvoiceStats(items), [items]);

  const handleSelectCustomer = (customer) => {
    setCustomerId(String(customer?.customerId ?? customer?.id ?? ""));
    setCustomerName(customer?.name ?? "");
  };

  const handleSelectProduct = (product) => {
    const prodId = product?.id ?? product?.productId;
    if (!prodId) return;
    setSelectedProductId(String(prodId));

    const sellPrice = Number(product?.sellPrice ?? product?.price ?? 0);
    const productName = product?.productName ?? product?.name ?? "";
    const maxQuantity = Number(product?.quantity ?? 0);

    if (maxQuantity <= 0) {
      toast.warning(t("errors.exceedsStock", { max: 0 }));
      return;
    }

    setItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) => String(item.productId) === String(prodId)
      );
      if (existingIndex !== -1) {
        const currentQty = Number(prev[existingIndex].quantity) || 0;
        if (currentQty >= maxQuantity) {
          toast.warning(t("errors.exceedsStock", { max: maxQuantity }));
          return prev;
        }
        return prev.map((item, idx) =>
          idx === existingIndex
            ? { ...item, quantity: currentQty + 1, maxQuantity }
            : item
        );
      }
      return [
        ...prev,
        {
          productId: prodId,
          productName,
          quantity: 1,
          maxQuantity,
          unitPrice: sellPrice,
        },
      ];
    });
  };

  const handleQuantityChange = (productId, rawValue) => {
    const target = items.find((it) => String(it.productId) === String(productId));
    const maxQty = target?.maxQuantity;
    let parsed = rawValue === "" ? "" : Math.max(0, parseInt(rawValue, 10) || 0);
    if (
      parsed !== "" &&
      Number.isFinite(maxQty) &&
      parsed > maxQty
    ) {
      toast.warning(t("errors.exceedsStock", { max: maxQty }));
      parsed = maxQty;
    }
    setItems((prev) =>
      prev.map((item) =>
        String(item.productId) === String(productId)
          ? { ...item, quantity: parsed }
          : item
      )
    );
  };

  const handleRemoveItem = (productId) => {
    setItems((prev) =>
      prev.filter((item) => String(item.productId) !== String(productId))
    );
  };

  const handleConfirmedUpdate = async () => {
    const parsed = invoiceSchema.safeParse({ customerId, items });
    if (!parsed.success) {
      const firstErr = parsed.error.issues[0]?.message || "itemsRequired";
      const key = firstErr.includes("customer")
        ? "errors.customerRequired"
        : firstErr.includes("Quantity")
          ? "errors.invalidQuantity"
          : "errors.itemsRequired";
      const msg = t(key);
      toast.error(msg);
      throw new Error(msg);
    }

    const payload = {
      customerId: parsed.data.customerId,
      items: parsed.data.items.map((it) => ({
        productId: it.productId,
        quantity: Number(it.quantity),
        unitPrice: Number(it.unitPrice),
      })),
    };

    const toastId = toast.loading(t("toast.updating"));
    setSubmitting(true);
    try {
      const res = await updateInvoice(invoiceId, payload);
      const updated = res?.invoice ?? res?.data ?? {
        id: invoiceId,
        customerId: payload.customerId,
        customerName: customerName || t("unknownCustomer"),
        items,
        totalPrice: stats.totalPrice,
        updateDeadline,
        createdAt,
      };

      toast.dismiss(toastId);
      toast.success(t("toast.updateSuccess"));
      onUpdated?.(updated);
    } catch (err) {
      toast.dismiss(toastId);
      const message =
        err?.response?.data?.message || err?.message || t("toast.errorFallback");
      toast.error(message);
      throw new Error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="w-full rounded-2xl border border-primary bg-surface p-6 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-bold text-foreground">{t("editTitle")}</h2>
          <span className="rounded-lg bg-surface-muted px-2.5 py-1 font-mono text-xs font-semibold text-muted-foreground">
            #{invoiceId}
          </span>
        </div>

        <Link
          href={basePath}
          className="flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-muted"
        >
          <X size={14} />
          {t("cancelEdit")}
        </Link>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">{t("loadingOne")}</p>
      ) : loadError ? (
        <div className="rounded-xl border border-danger/30 bg-danger-surface px-4 py-3 text-sm text-danger">
          {loadError}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className={LABEL_CLASS}>{t("customerLabel")}</label>
              <CustomerCombobox
                value={customerId}
                onChange={handleSelectCustomer}
                disabled={submitting}
              />
            </div>

            <div>
              <label className={LABEL_CLASS}>{t("productLabel")}</label>
              <ProductCombobox
                value={selectedProductId}
                onChange={handleSelectProduct}
                disabled={submitting}
              />
            </div>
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
                        {t("unitPriceLabel")}
                      </th>
                      <th className="px-4 py-2.5 text-start font-semibold">
                        {t("quantityLabel")}
                      </th>
                      <th className="px-4 py-2.5 text-start font-semibold">
                        {t("lineTotal")}
                      </th>
                      <th className="px-4 py-2.5 text-end font-semibold">
                        {t("removeProduct")}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {items.map((item) => {
                      const lineTotal =
                        (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0);
                      return (
                        <tr key={item.productId} className="bg-surface">
                          <td className="px-4 py-2.5 font-medium text-foreground">
                            {item.productName || item.productId}
                          </td>
                          <td className="px-4 py-2.5 text-muted-foreground">
                            {Number(item.unitPrice).toLocaleString()} DZD
                          </td>
                          <td className="px-4 py-2.5">
                            <input
                              type="number"
                              min="1"
                              max={item.maxQuantity}
                              step="1"
                              value={item.quantity}
                              disabled={submitting}
                              onChange={(e) =>
                                handleQuantityChange(item.productId, e.target.value)
                              }
                              className="w-24 rounded-lg border border-border bg-surface-muted px-3 py-1.5 text-sm text-foreground outline-none focus:border-ring focus:bg-surface"
                            />
                          </td>
                          <td className="px-4 py-2.5 font-semibold text-foreground">
                            {lineTotal.toLocaleString()} DZD
                          </td>
                          <td className="px-4 py-2.5 text-end">
                            <button
                              type="button"
                              disabled={submitting}
                              onClick={() => handleRemoveItem(item.productId)}
                              aria-label={t("removeProduct")}
                              className="inline-flex rounded-lg p-1.5 text-danger transition-colors hover:bg-danger-surface disabled:opacity-40"
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
            <div className="flex flex-wrap items-center gap-4 rounded-xl border border-border bg-surface-muted px-4 py-2.5 text-xs">
              <div>
                <span className="text-muted-foreground">{t("stats.nbProducts")}: </span>
                <span className="font-bold text-foreground">{stats.nbProducts}</span>
              </div>
              <div>
                <span className="text-muted-foreground">
                  {t("stats.totalQuantity")}:{" "}
                </span>
                <span className="font-bold text-foreground">{stats.totalQuantity}</span>
              </div>
              <div>
                <span className="text-muted-foreground">{t("stats.totalPrice")}: </span>
                <span className="font-bold text-foreground">
                  {stats.totalPrice.toLocaleString()} DZD
                </span>
              </div>
            </div>

            <ConfirmButton
              type="button"
              variant="primary"
              title={t("editConfirmTitle")}
              description={t("editConfirmDescription")}
              confirmLabel={t("saveEdit")}
              disabled={submitting}
              onConfirm={handleConfirmedUpdate}
              className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
            >
              <Save size={16} />
              {t("saveEdit")}
            </ConfirmButton>
          </div>
        </>
      )}
    </section>
  );
}
