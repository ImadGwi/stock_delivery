"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useRouter } from "@/lib/i18n/navigation";
import InvoiceCreateForm from "@/components/custom/feature/invoice/InvoiceCreateForm";
import InvoiceEditForm from "@/components/custom/feature/invoice/InvoiceEditForm";
import InvoiceList from "@/components/custom/feature/invoice/InvoiceList";
import { getAllDeliveryCompanies } from "@/lib/api/deliveryCompany";

export default function InvoicePage({ basePath, storageKey, isAdmin = false }) {
  const t = useTranslations("invoices");
  const searchParams = useSearchParams();
  const router = useRouter();
  const invoiceId = searchParams.get("invoiceId");

  const [invoices, setInvoices] = useState([]);
  const [deliveryCompanies, setDeliveryCompanies] = useState([]);

  // Fetch delivery companies ONCE for both the form and the invoice list cards
  useEffect(() => {
    let active = true;
    async function loadCompanies() {
      try {
        const list = await getAllDeliveryCompanies();
        if (!active) return;
        setDeliveryCompanies(Array.isArray(list) ? list : []);
      } catch {
        // Leave empty if unavailable
      }
    }
    loadCompanies();
    return () => {
      active = false;
    };
  }, []);

  const companyNameById = useMemo(() => {
    const map = {};
    for (const c of deliveryCompanies) {
      if (c?.id !== undefined && c?.id !== null) {
        map[String(c.id)] = c.name;
      }
    }
    return map;
  }, [deliveryCompanies]);

  const handleCreated = (newInvoice) => {
    setInvoices((prev) => [newInvoice, ...prev]);
  };

  const handleUpdated = (updatedInvoice) => {
    setInvoices((prev) =>
      prev.map((inv) =>
        String(inv.id) === String(updatedInvoice.id) ? updatedInvoice : inv
      )
    );
    router.push(basePath);
  };

  return (
    <main data-is-admin={isAdmin} className="flex flex-1 flex-col gap-6 p-6">
      <h1 className="text-2xl font-bold text-foreground">{t("title")}</h1>

      {invoiceId ? (
        <InvoiceEditForm
          invoiceId={invoiceId}
          basePath={basePath}
          deliveryCompanies={deliveryCompanies}
          onUpdated={handleUpdated}
        />
      ) : (
        <InvoiceCreateForm
          deliveryCompanies={deliveryCompanies}
          onCreated={handleCreated}
        />
      )}

      <InvoiceList
        invoices={invoices}
        setInvoices={setInvoices}
        basePath={basePath}
        storageKey={storageKey}
        deliveryCompanies={deliveryCompanies}
        companyNameById={companyNameById}
      />
    </main>
  );
}
