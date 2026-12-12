"use client";

import { useTranslations } from "next-intl";
import { FileText, Pencil } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "@/lib/i18n/navigation";
import ConfirmButton from "@/components/custom/shared/ConfirmButton";
import { deleteInvoice, openInvoicePdf } from "@/lib/api/invoice";
import { copyToClipboard, formatDateTime, isDeadlinePassed } from "@/lib/helper";

export default function InvoiceCard({ invoice, basePath, onDeleted }) {
  const t = useTranslations("invoices");
  const router = useRouter();

  const invoiceId = invoice?.id;
  const customerName = invoice?.customerName ?? t("unknownCustomer");
  const totalPrice = invoice?.totalPrice ?? 0;
  const itemsCount = Array.isArray(invoice?.items) ? invoice.items.length : 0;
  const createdAt = invoice?.createdAt;
  const updateDeadline = invoice?.updateDeadline;

  const deadlineExpired = isDeadlinePassed(updateDeadline);

  const handleEdit = () => {
    if (deadlineExpired || invoiceId === undefined || invoiceId === null) return;
    router.push(`${basePath}?invoiceId=${encodeURIComponent(String(invoiceId))}`);
  };

  const handlePdf = () => {
    openInvoicePdf(invoiceId);
  };

  const handleDelete = async () => {
    if (deadlineExpired || invoiceId === undefined || invoiceId === null) return;
    const toastId = toast.loading(t("toast.deleting"));
    try {
      await deleteInvoice(invoiceId);
      toast.dismiss(toastId);
      toast.success(t("toast.deleteSuccess"));
      onDeleted?.(invoiceId);
    } catch (err) {
      toast.dismiss(toastId);
      const message =
        err?.response?.data?.message || err?.message || t("toast.errorFallback");
      toast.error(message);
      throw new Error(message);
    }
  };

  return (
    <article className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-5 shadow-sm transition-all hover:border-primary/60">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-base font-bold text-foreground">
              {customerName}
            </h3>
            <span className="shrink-0 rounded-md bg-surface-muted px-2 py-0.5 font-mono text-xs font-semibold text-muted-foreground cursor-pointer"
            onClick={() => copyToClipboard(String(invoiceId))}
            title="copy"
            >
              {String(invoiceId ?? "")}
            </span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {t("createdAt")}: {formatDateTime(createdAt)}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={handlePdf}
            title={t("viewPdf")}
            aria-label={t("viewPdf")}
            className="rounded-lg p-2 text-secondary transition-colors hover:bg-surface-muted"
          >
            <FileText size={16} />
          </button>

          <button
            type="button"
            onClick={handleEdit}
            disabled={deadlineExpired}
            title={deadlineExpired ? t("deadlineExpired") : t("edit")}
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
            disabled={deadlineExpired}
            onConfirm={handleDelete}
          />
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-3 border-t border-border pt-3 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-xs text-muted-foreground">{t("stats.nbProducts")}</dt>
          <dd className="font-semibold text-foreground">{itemsCount}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">{t("totalPrice")}</dt>
          <dd className="font-bold text-foreground">
            {Number(totalPrice).toLocaleString()} DZD
          </dd>
        </div>
        {updateDeadline && (
          <div className="col-span-2 sm:col-span-1">
            <dt className="text-xs text-muted-foreground">{t("updateDeadline")}</dt>
            <dd
              className={`text-xs font-semibold ${
                deadlineExpired ? "text-danger" : "text-foreground"
              }`}
            >
              {formatDateTime(updateDeadline)}
            </dd>
          </div>
        )}
      </dl>
    </article>
  );
}
