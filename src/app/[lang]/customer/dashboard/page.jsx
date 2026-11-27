import { getTranslations } from "next-intl/server";

export default async function CustomerDashboardPage() {
  const t = await getTranslations("roles.customer");

  return (
    <main className="flex flex-1 flex-col gap-4 p-6">
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-foreground">{t("dashboardTitle")}</h1>
      </div>
    </main>
  );
}
