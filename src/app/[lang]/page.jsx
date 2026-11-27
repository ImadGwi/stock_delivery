"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/lib/i18n/navigation";
import LanguageSwitcher from "@/components/custom/shared/LanguageSwitcher";

export default function LandingPage() {
  const t = useTranslations("landing");
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-5 px-6 text-center">
      <LanguageSwitcher />
      <h1 className="text-3xl font-bold text-foreground">{t("title")}</h1>
      <Link href="/login" className="rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">{t("cta")}</Link>
    </main>
  );
}
