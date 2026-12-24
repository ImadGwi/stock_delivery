"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Check, ChevronDown, Truck } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { getAllDeliveryCompanies } from "@/lib/api/deliveryCompany";

export default function DeliveryCompanySelect({
  value,
  onChange,
  companies: providedCompanies = null,
  disabled = false,
  className = "",
}) {
  const t = useTranslations("invoices");
  const [fetchedCompanies, setFetchedCompanies] = useState([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (Array.isArray(providedCompanies)) return;
    let active = true;
    async function load() {
      try {
        const list = await getAllDeliveryCompanies();
        if (!active) return;
        setFetchedCompanies(Array.isArray(list) ? list : []);
      } catch {
        // Leave list empty if request fails
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [open, providedCompanies]);

  const companies = Array.isArray(providedCompanies)
    ? providedCompanies
    : fetchedCompanies;

  const selected =
    companies.find((c) => String(c.id) === String(value ?? "")) ?? null;

  const handleSelect = (id) => {
    onChange?.(id);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        type="button"
        disabled={disabled}
        className={`flex w-full items-center justify-between gap-2 rounded-xl border border-border bg-surface-muted px-4 py-3 text-start text-sm text-foreground transition-colors hover:bg-surface focus:border-ring focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer ${className}`}
      >
        <span className="flex min-w-0 items-center gap-2">
          <Truck size={15} className="shrink-0 text-secondary" />
          <span
            className={
              selected ? "truncate font-medium" : "truncate text-muted-foreground"
            }
          >
            {selected ? selected.name : t("selectDeliveryCompany")}
          </span>
        </span>
        <ChevronDown
          size={15}
          className={`shrink-0 text-muted-foreground transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
        />
      </PopoverTrigger>

      <PopoverContent
        align="start"
        className="w-64 rounded-xl border border-border bg-surface p-1.5 shadow-md"
      >
        <div role="listbox" className="flex max-h-60 flex-col gap-0.5 overflow-y-auto">
          <button
            type="button"
            role="option"
            aria-selected={!value}
            onClick={() => handleSelect(null)}
            className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-start text-xs transition-colors cursor-pointer ${
              !value
                ? "bg-primary/20 font-semibold text-foreground"
                : "text-muted-foreground hover:bg-surface-muted hover:text-foreground"
            }`}
          >
            <span className="truncate">{t("noDeliveryCompany")}</span>
            {!value && <Check size={14} className="shrink-0 text-secondary" />}
          </button>

          {companies.map((company) => {
            const isSelected = String(company.id) === String(value ?? "");
            return (
              <button
                key={company.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => handleSelect(company.id)}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-start text-xs transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-primary/20 font-semibold text-foreground"
                    : "text-foreground hover:bg-surface-muted"
                }`}
              >
                <span className="truncate">{company.name}</span>
                {isSelected && (
                  <Check size={14} className="shrink-0 text-secondary" />
                )}
              </button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
