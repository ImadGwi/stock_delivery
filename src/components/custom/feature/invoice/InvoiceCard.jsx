"use client";

import { useLocale, useTranslations } from "next-intl";
import { CheckCircle2, FileText, MapPin, Pencil, Phone, Truck } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "@/lib/i18n/navigation";
import ConfirmButton from "@/components/custom/shared/ConfirmButton";
import {
  deleteInvoice,
  markInvoicePaid,
  openInvoicePdf,
} from "@/lib/api/invoice";
import { getPaymentStatus } from "@/lib/enums";
import { copyToClipboard, formatDateTime } from "@/lib/helper";

export default function InvoiceCard({
  invoice,
  basePath,
  deliveryCompanyName = null,
  onDeleted,
  onPaid,
}) {
  const t = useTranslations("invoices");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const router = useRouter();

  const invoiceId = invoice?.id;
  const publicId =
    invoice?.publicId ?? invoice?.public_id ?? String(invoiceId ?? "");
  const recipientName =
    invoice?.name ?? invoice?.customerName ?? t("unknownCustomer");
  const location = invoice?.location ?? invoice?.wilaya;
  const phone = invoice?.phone;
  const totalPrice = invoice?.totalPrice ?? 0;
  const itemsCount = Array.isArray(invoice?.items) ? invoice.items.length : 0;
  const createdAt = invoice?.createdAt;
  const isPaid = Boolean(invoice?.isPaid);
  const paymentStatus = getPaymentStatus(isPaid);

  const handleEdit = () => {
    if (invoiceId === undefined || invoiceId === null) return;
    router.push(`${basePath}?invoiceId=${encodeURIComponent(String(invoiceId))}`);
  };

  const handlePdf = () => {
    openInvoicePdf(publicId || invoiceId);
  };

  const handleMarkPaid = async () => {
    if (invoiceId === undefined || invoiceId === null || isPaid) return;
    const toastId = toast.loading(t("toast.markingPaid"));
    try {
      await markInvoicePaid(invoiceId);
      toast.dismiss(toastId);
      toast.success(t("toast.markPaidSuccess"));
      onPaid?.(invoiceId);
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

  const handleDelete = async () => {
    if (invoiceId === undefined || invoiceId === null) return;
    const toastId = toast.loading(t("toast.deleting"));
    try {
      await deleteInvoice(invoiceId);
      toast.dismiss(toastId);
      toast.success(t("toast.deleteSuccess"));
      onDeleted?.(invoiceId);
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
    <article className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-5 shadow-sm transition-all hover:border-primary/60">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="break-words text-lg font-bold leading-snug text-foreground">
            {recipientName}
          </h3>

          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            {publicId && (
              <span
                className="shrink-0 cursor-pointer rounded-md bg-surface-muted px-2 py-0.5 font-mono text-lg font-semibold text-muted-foreground transition-colors hover:text-foreground"
                onClick={() => copyToClipboard(publicId, tCommon("copied"))}
                title={tCommon("copy")}
              >
                {publicId}
              </span>
            )}

            <span
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${paymentStatus.badgeClass}`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${paymentStatus.dotClass}`}
              />
              {t(paymentStatus.key)}
            </span>
          </div>

          <p className="mt-1 text-xs text-muted-foreground">
            {t("createdAt")}: {formatDateTime(createdAt, locale)}
          </p>

          {(location || phone || deliveryCompanyName) && (
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              {location && (
                <span className="inline-flex items-center gap-1">
                  <MapPin size={12} />
                  {location}
                </span>
              )}
              {phone && (
                <span className="inline-flex items-center gap-1">
                  <Phone size={12} />
                  {phone}
                </span>
              )}
              {deliveryCompanyName && (
                <span className="inline-flex items-center gap-1 font-medium text-secondary">
                  <Truck size={12} />
                  {deliveryCompanyName}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={handlePdf}
            title={t("viewPdf")}
            aria-label={t("viewPdf")}
            className="rounded-lg p-2 text-secondary transition-colors hover:bg-surface-muted cursor-pointer"
          >
            <FileText size={16} />
          </button>

          <button
            type="button"
            onClick={handleEdit}
            title={t("edit")}
            aria-label={t("edit")}
            className="rounded-lg p-2 text-secondary transition-colors hover:bg-surface-muted cursor-pointer"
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
            onConfirm={handleDelete}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
        <dl className="flex flex-wrap items-center gap-5 text-sm">
          <div>
            <dt className="text-xs text-muted-foreground">
              {t("stats.nbProducts")}
            </dt>
            <dd className="font-semibold text-foreground">{itemsCount}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">{t("totalPrice")}</dt>
            <dd className="font-bold text-foreground">
              {Number(totalPrice).toLocaleString()} DZD
            </dd>
          </div>
        </dl>

        {!isPaid && (
          <ConfirmButton
            type="button"
            variant="primary"
            title={t("markAsPaidTitle")}
            description={t("markAsPaidDescription")}
            confirmLabel={t("markAsPaid")}
            onConfirm={handleMarkPaid}
            className="rounded-xl border border-success/30 bg-success/10 px-3 py-1.5 text-xs font-semibold text-success hover:bg-success/20"
          >
            <CheckCircle2 size={14} />
            {t("markAsPaid")}
          </ConfirmButton>
        )}
      </div>
    </article>
  );
}