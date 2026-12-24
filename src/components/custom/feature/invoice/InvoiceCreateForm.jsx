"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import ConfirmButton from "@/components/custom/shared/ConfirmButton";
import ProductCombobox from "@/components/custom/feature/product/ProductCombobox";
import DeliveryCompanySelect from "@/components/custom/feature/deliveryCompany/DeliveryCompanySelect";
import { createInvoice } from "@/lib/api/invoice";
import { computeInvoiceStats } from "@/lib/helper";
import { invoiceSchema } from "@/lib/schema";

const INPUT_CLASS =
  "w-full rounded-xl border border-border bg-surface-muted px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-ring focus:bg-surface placeholder:text-muted-foreground disabled:opacity-60";

const LABEL_CLASS =
  "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground";

export default function InvoiceCreateForm({
  deliveryCompanies = null,
  onCreated,
}) {
  const t = useTranslations("invoices");

  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [phone, setPhone] = useState("");
  const [deliveryCompanyId, setDeliveryCompanyId] = useState(null);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [items, setItems] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const stats = useMemo(() => computeInvoiceStats(items), [items]);

  const handleSelectProduct = (product) => {
    const prodId = product?.id ?? product?.productId;
    if (!prodId) return;
    setSelectedProductId(String(prodId));

    const sellPrice = Number(product?.sellPrice ?? product?.price ?? 0);
    const productName = product?.productName ?? product?.name ?? "";
    const barCode = product?.barCode ?? product?.barcode ?? "";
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
          barCode,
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
    if (parsed !== "" && Number.isFinite(maxQty) && parsed > maxQty) {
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
    const parsed = invoiceSchema.safeParse({
      name,
      location,
      phone,
      deliveryCompanyId,
      items,
    });
    if (!parsed.success) {
      const firstErr = parsed.error.issues[0]?.message || "itemsRequired";
      const knownKey = [
        "nameRequired",
        "locationRequired",
        "phoneRequired",
        "invalidPhone",
        "invalidQuantity",
        "itemsRequired",
      ].includes(firstErr)
        ? `errors.${firstErr}`
        : "errors.itemsRequired";
      const msg = t(knownKey);
      toast.error(msg);
      throw new Error(msg);
    }

    const payload = {
      name: parsed.data.name,
      location: parsed.data.location,
      phone: parsed.data.phone,
      deliveryCompanyId: parsed.data.deliveryCompanyId ?? null,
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
        id: res?.id ?? Date.now(),
        publicId: res?.publicId ?? res?.public_id ?? String(res?.id ?? Date.now()),
        name: payload.name,
        location: payload.location,
        phone: payload.phone,
        deliveryCompanyId: payload.deliveryCompanyId,
        isPaid: Boolean(res?.isPaid ?? false),
        items,
        totalPrice: stats.totalPrice,
        createdAt: new Date().toISOString(),
      };

      toast.dismiss(toastId);
      toast.success(t("toast.createSuccess"));
      onCreated?.(created);

      setName("");
      setLocation("");
      setPhone("");
      setDeliveryCompanyId(null);
      setSelectedProductId("");
      setItems([]);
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

  return (
    <section className="w-full rounded-2xl border border-border bg-surface p-6 shadow-sm">
      <h2 className="mb-4 text-lg font-bold text-foreground">{t("createTitle")}</h2>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div>
          <label htmlFor="invoice-create-name" className={LABEL_CLASS}>
            {t("nameLabel")}
          </label>
          <input
            id="invoice-create-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t("namePlaceholder")}
            disabled={submitting}
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label htmlFor="invoice-create-location" className={LABEL_CLASS}>
            {t("locationLabel")}
          </label>
          <input
            id="invoice-create-location"
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder={t("locationPlaceholder")}
            disabled={submitting}
            className={INPUT_CLASS}
          />
        </div>

        <div>
          <label htmlFor="invoice-create-phone" className={LABEL_CLASS}>
            {t("phoneLabel")}
          </label>
          <input
            id="invoice-create-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={t("phonePlaceholder")}
            disabled={submitting}
            className={INPUT_CLASS}
            maxLength={10}
          />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className={LABEL_CLASS}>{t("productLabel")}</label>
          <ProductCombobox
            value={selectedProductId}
            onChange={handleSelectProduct}
            disabled={submitting}
          />
        </div>

        <div>
          <label className={LABEL_CLASS}>{t("deliveryCompanyLabel")}</label>
          <DeliveryCompanySelect
            value={deliveryCompanyId}
            onChange={setDeliveryCompanyId}
            companies={deliveryCompanies}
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
