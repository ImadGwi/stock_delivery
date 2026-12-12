"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import ConfirmButton from "@/components/custom/shared/ConfirmButton";
import CustomerCombobox from "@/components/custom/feature/customer/CustomerCombobox";
import ProductCombobox from "@/components/custom/feature/product/ProductCombobox";
import { createInvoice } from "@/lib/api/invoice";
import { computeInvoiceStats } from "@/lib/helper";
import { invoiceSchema } from "@/lib/schema";

const LABEL_CLASS =
  "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground";

export default function InvoiceCreateForm({ onCreated }) {
  const t = useTranslations("invoices");

  const [customerId, setCustomerId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [selectedProductId, setSelectedProductId] = useState("");
  const [items, setItems] = useState([]);
  const [submitting, setSubmitting] = useState(false);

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

  const handleConfirmedCreate = async () => {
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

    const toastId = toast.loading(t("toast.creating"));
    setSubmitting(true);
    try {
      const res = await createInvoice(payload);
      const created = res?.invoice ?? res?.data ?? {
        id: res?.id ?? `INV-${Date.now()}`,
        customerId: payload.customerId,
        customerName: customerName || t("unknownCustomer"),
        items,
        totalPrice: stats.totalPrice,
        updateDeadline: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        createdAt: new Date().toISOString(),
      };

      toast.dismiss(toastId);
      toast.success(t("toast.createSuccess"));
      onCreated?.(created);

      // Reset form for next invoice
      setCustomerId("");
      setCustomerName("");
      setSelectedProductId("");
      setItems([]);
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
    <section className="w-full rounded-2xl border border-border bg-surface p-6 shadow-sm">
      <h2 className="mb-4 text-lg font-bold text-foreground">{t("createTitle")}</h2>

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

      {/* Selected Products List */}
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
                  <th className="px-4 py-2.5 text-start font-semibold">{t("productLabel")}</th>
                  <th className="px-4 py-2.5 text-start font-semibold">{t("unitPriceLabel")}</th>
                  <th className="px-4 py-2.5 text-start font-semibold">{t("quantityLabel")}</th>
                  <th className="px-4 py-2.5 text-start font-semibold">{t("lineTotal")}</th>
                  <th className="px-4 py-2.5 text-end font-semibold">{t("removeProduct")}</th>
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

      {/* Client-side Stats Box + Submit */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
        <div className="flex flex-wrap items-center gap-4 rounded-xl border border-border bg-surface-muted px-4 py-2.5 text-xs">
          <div>
            <span className="text-muted-foreground">{t("stats.nbProducts")}: </span>
            <span className="font-bold text-foreground">{stats.nbProducts}</span>
          </div>
          <div>
            <span className="text-muted-foreground">{t("stats.totalQuantity")}: </span>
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
          title={t("createConfirmTitle")}
          description={t("createConfirmDescription")}
          confirmLabel={t("saveCreate")}
          disabled={submitting}
          onConfirm={handleConfirmedCreate}
          className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
        >
          <Save size={16} />
          {t("saveCreate")}
        </ConfirmButton>
      </div>
    </section>
  );
}
