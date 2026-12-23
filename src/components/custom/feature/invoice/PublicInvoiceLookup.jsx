"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { FileText } from "lucide-react";
import { toast } from "sonner";
import { openInvoicePdf } from "@/lib/api/invoice";

export default function PublicInvoiceLookup() {
  const t = useTranslations("landing.invoiceLookup");
  const searchParams = useSearchParams();
  const invoiceIdParam = searchParams.get("invoiceId") ?? "";
  const [publicId, setPublicId] = useState(invoiceIdParam);

  useEffect(() => {
    if (invoiceIdParam) {
      setPublicId(invoiceIdParam);
    }
  }, [invoiceIdParam]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = publicId.trim();
    if (!cleaned) {
      toast.error(t("required"));
      return;
    }
    openInvoicePdf(cleaned);
  };

  return (
    <section className="rounded-3xl border border-border bg-surface p-6 shadow-sm sm:p-8">
      <div className="mb-4">
        <h2 className="text-lg font-bold text-foreground">{t("title")}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{t("subtitle")}</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          value={publicId}
          onChange={(e) => setPublicId(e.target.value)}
          placeholder={t("placeholder")}
          className="flex-1 rounded-xl border border-border bg-surface-muted px-4 py-3 font-mono text-sm text-foreground outline-none transition-colors focus:border-ring focus:bg-surface placeholder:text-muted-foreground"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-secondary px-6 py-3 text-sm font-semibold text-secondary-foreground transition-colors hover:bg-secondary-hover cursor-pointer"
        >
          <FileText size={16} />
          {t("button")}
        </button>
      </form>
    </section>
  );
}
