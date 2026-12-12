import { getTranslations } from "next-intl/server";
import CustomerSummaryCard from "@/components/custom/feature/dashboard/CustomerSummaryCard";
import CustomerTopProductsCard from "@/components/custom/feature/dashboard/CustomerTopProductsCard";

export default async function CustomerDashboardPage() {
  const t = await getTranslations("roles.customer");

  return (
    <main className="flex flex-1 flex-col gap-6 p-6">
      <h1 className="text-2xl font-bold text-foreground">{t("dashboardTitle")}</h1>

      <CustomerSummaryCard storageKey="customer-dash-summary-period" />
      <CustomerTopProductsCard storageKey="customer-dash-top-products-period" />
    </main>
  );
}
