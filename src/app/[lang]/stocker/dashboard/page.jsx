import { getTranslations } from "next-intl/server";
import SelledQuantityChart from "@/components/custom/feature/dashboard/SelledQuantityChart";
import TopProductsChart from "@/components/custom/feature/dashboard/TopProductsChart";
import TopCustomersChart from "@/components/custom/feature/dashboard/TopCustomersChart";
import LowStockAlertCard from "@/components/custom/feature/dashboard/LowStockAlertCard";

export default async function StockerDashboardPage() {
  const t = await getTranslations("roles.stocker");

  return (
    <main className="flex flex-1 flex-col gap-6 p-6">
      <h1 className="text-2xl font-bold text-foreground">{t("dashboardTitle")}</h1>

      <SelledQuantityChart />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <TopProductsChart storageKey="stocker-dash-top-products-period" />
        <TopCustomersChart
          storageKey="stocker-dash-top-customers-period"
          allowPriceSwitch={false}
        />
      </div>

      {/* <LowStockAlertCard /> */}
    </main>
  );
}
