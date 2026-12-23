import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import {
  BarChart3,
  FileText,
  Layers,
  PackageCheck,
  Shirt,
  Sparkles,
  Tag,
} from "lucide-react";
import { Link } from "@/lib/i18n/navigation";
import LanguageSwitcher from "@/components/custom/shared/LanguageSwitcher";
import PublicInvoiceLookup from "@/components/custom/feature/invoice/PublicInvoiceLookup";

const HERO_WAREHOUSE_IMAGE =
  "https://i0.wp.com/globalpublishers.co.tz/wp-content/uploads/2018/01/Medical_Stores_Department_warehouse-1.jpg?fit=1400%2C933&ssl=1";

export default async function LandingPage() {
  const t = await getTranslations("landing");
  const tCommon = await getTranslations("common");

  const features = [
    {
      icon: PackageCheck,
      title: t("features.stockTitle"),
      desc: t("features.stockDesc"),
    },
    {
      icon: FileText,
      title: t("features.invoiceTitle"),
      desc: t("features.invoiceDesc"),
    },
    {
      icon: BarChart3,
      title: t("features.analyticsTitle"),
      desc: t("features.analyticsDesc"),
    },
  ];

  const categories = [
    { icon: Shirt, label: t("categories.tops") },
    { icon: Layers, label: t("categories.denim") },
    { icon: Tag, label: t("categories.outerwear") },
    { icon: Sparkles, label: t("categories.knitwear") },
  ];

  return (
    <div className="flex min-h-screen flex-1 flex-col bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-border bg-surface/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary font-bold text-primary-foreground shadow-xs">
              <Shirt size={18} />
            </div>
            <span className="text-base font-bold tracking-tight text-foreground">
              {tCommon("appName")}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-36 sm:w-44">
              <LanguageSwitcher compact />
            </div>
            <Link
              href="/login"
              className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground transition-colors hover:bg-primary-hover sm:px-5 sm:py-2.5 sm:text-sm"
            >
              {t("cta")}
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-12 px-6 py-10 lg:py-16">
        <section className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-12">
          <div className="flex flex-col items-start gap-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/20 px-3.5 py-1 text-xs font-semibold text-primary-foreground">
              <BarChart3 size={14} />
              {t("badge")}
            </span>

            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              {t("title")}
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
              {t("subtitle")}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/login"
                className="rounded-xl bg-primary px-6 py-3 text-sm font-bold text-primary-foreground shadow-sm transition-colors hover:bg-primary-hover"
              >
                {t("cta")}
              </Link>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-3xl border border-border bg-surface-muted shadow-md">
            <img
              src={HERO_WAREHOUSE_IMAGE}
              alt={t("imageAlt")}
              className="aspect-4/3 w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-transparent to-transparent" />
            <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-border/70 bg-surface/95 p-4 shadow-xl backdrop-blur sm:inset-x-6 sm:bottom-6 sm:p-5">
              <div className="mb-3 flex items-center justify-between gap-3">
                <div><p className="text-xs font-semibold text-muted-foreground">{t("preview.title")}</p><p className="mt-0.5 text-sm font-bold text-foreground">{t("preview.subtitle")}</p></div>
                <span className="rounded-full bg-success/15 px-2.5 py-1 text-[10px] font-bold text-success">{t("preview.live")}</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-surface-muted p-3"><p className="text-[10px] font-medium text-muted-foreground">{t("preview.stock")}</p><div className="mt-2 flex h-14 items-end gap-1.5" aria-label={t("preview.stockChartAlt")}>
                  {[38, 56, 45, 72, 61, 88, 76, 100, 82].map((height, index) => <span key={index} className="flex-1 rounded-t-sm bg-primary/80" style={{ height: `${height}%` }} />)}
                </div></div>
                <div className="rounded-xl bg-surface-muted p-3"><p className="text-[10px] font-medium text-muted-foreground">{t("preview.sales")}</p><svg viewBox="0 0 180 60" className="mt-2 h-14 w-full" role="img" aria-label={t("preview.salesChartAlt")}><path d="M2 48 C24 45 28 23 49 31 S76 45 94 27 S124 34 142 13 S163 18 178 5" fill="none" stroke="var(--secondary)" strokeWidth="3" strokeLinecap="round" /><path d="M2 58 C24 55 28 33 49 41 S76 55 94 37 S124 44 142 23 S163 28 178 15 L178 60 L2 60Z" fill="var(--secondary)" opacity=".12" /></svg></div>
              </div>
            </div>
          </div>
        </section>

        {/* Public Invoice PDF Lookup */}
        <Suspense fallback={null}>
          <PublicInvoiceLookup />
        </Suspense>

        {/* Clothing Categories */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-foreground">
            {t("categoriesTitle")}
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {categories.map((cat) => {
              const Icon = cat.icon;
              return (
                <div
                  key={cat.label}
                  className="flex items-center gap-3 rounded-2xl border border-border bg-surface p-4 shadow-xs"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-secondary">
                    <Icon size={20} />
                  </div>
                  <span className="text-sm font-semibold text-foreground">
                    {cat.label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Features */}
        <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-6 shadow-sm"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/20 text-primary-foreground">
                  <Icon size={22} />
                </div>
                <h3 className="text-base font-bold text-foreground">
                  {feat.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {feat.desc}
                </p>
              </div>
            );
          })}
        </section>
      </main>
    </div>
  );
}
