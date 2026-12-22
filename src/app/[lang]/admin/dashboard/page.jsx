import { getTranslations } from "next-intl/server";
import RevenueSummaryCard from "@/components/custom/feature/dashboard/RevenueSummaryCard";
import SalesTrendChart from "@/components/custom/feature/dashboard/SalesTrendChart";
import SelledQuantityChart from "@/components/custom/feature/dashboard/SelledQuantityChart";
import TopProductsChart from "@/components/custom/feature/dashboard/TopProductsChart";
import TopCustomersChart from "@/components/custom/feature/dashboard/TopCustomersChart";
import LowStockAlertCard from "@/components/custom/feature/dashboard/LowStockAlertCard";

export default async function AdminDashboardPage() {
  const t = await getTranslations("roles.admin");

  return (
    <main className="flex flex-1 flex-col gap-6 p-6">
      <h1 className="text-2xl font-bold text-foreground">{t("dashboardTitle")}</h1>

      <RevenueSummaryCard storageKey="admin-dash-revenue-period" />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <SalesTrendChart storageKey="admin-dash-sales-trend-period" />
        <SelledQuantityChart />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <TopProductsChart storageKey="admin-dash-top-products-period" />
        <TopCustomersChart
          storageKey="admin-dash-top-customers-period"
          metricStorageKey="admin-dash-top-customers-metric"
          allowPriceSwitch={true}
        />
      </div>

      {/* <LowStockAlertCard /> */}
    </main>
  );
}
