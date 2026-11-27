"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/lib/i18n/navigation";
import { languages } from "@/lib/i18n/languages";

export default function LanguageSwitcher({ compact = false }) {
  const currentLocale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const handleLanguageChange = (newLocale) => {
    if (newLocale === currentLocale) return;
    router.replace(pathname, { locale: newLocale });
  };

  return (
    <div className="inline-flex w-full items-center gap-1 rounded-xl border border-border bg-surface-muted p-1">
      {Object.entries(languages).map(([code, lang]) => {
        const isActive = currentLocale === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => handleLanguageChange(code)}
            title={lang.name}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg font-semibold transition-all cursor-pointer select-none ${
              compact ? "px-2 py-1 text-[11px]" : "px-3 py-1.5 text-xs"
            } ${
              isActive
                ? "bg-surface text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <span>{lang.flag}</span>
            {!compact && <span>{lang.nativeName}</span>}
          </button>
        );
      })}
    </div>
  );
}
