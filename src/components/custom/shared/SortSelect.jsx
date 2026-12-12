"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowUpDown, Check, ChevronDown } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

/**
 * Appends or removes ?sortby=<value> on an API endpoint string.
 * When sortBy is null/empty, omits sortby so the backend defaults to sorting by id.
 */
export function buildSortedEndPoint(endPoint, sortBy) {
  if (!endPoint) return "";
  const [path, rawQuery = ""] = endPoint.split("?");
  const params = new URLSearchParams(rawQuery);
  params.delete("sortby");

  if (sortBy) {
    params.set("sortby", sortBy);
  }

  const query = params.toString();
  return query ? `${path}?${query}` : path;
}

export default function SortSelect({
  endPoint,
  options = [],
  onEndpointChange,
  defaultValue = null,
  className = "",
}) {
  const t = useTranslations("sort");
  const [sortBy, setSortBy] = useState(defaultValue);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    onEndpointChange?.(buildSortedEndPoint(endPoint, sortBy));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endPoint, sortBy]);

  const allOptions = [{ label: t("defaultId"), value: null }, ...options];
  const activeOption =
    allOptions.find((opt) => opt.value === sortBy) ?? allOptions[0];

  const handleSelect = (value) => {
    setSortBy(value);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        type="button"
        aria-label={t("label")}
        className={`flex items-center justify-between gap-2.5 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-foreground shadow-xs transition-colors hover:bg-surface-muted focus:border-ring focus:outline-none cursor-pointer ${className}`}
      >
        <span className="flex items-center gap-2 truncate">
          <ArrowUpDown size={14} className="shrink-0 text-secondary" />
          <span className="truncate">{activeOption?.label}</span>
        </span>
        <ChevronDown
          size={14}
          className={`shrink-0 text-muted-foreground transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
        />
      </PopoverTrigger>

      <PopoverContent
        align="end"
        className="w-52 rounded-xl border border-border bg-surface p-1.5 shadow-md"
      >
        <div role="listbox" aria-label={t("label")} className="flex flex-col gap-0.5">
          {allOptions.map((opt) => {
            const isSelected = opt.value === sortBy;
            return (
              <button
                key={opt.value ?? "__default__"}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => handleSelect(opt.value)}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-start text-xs transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-primary/20 font-semibold text-foreground"
                    : "text-foreground hover:bg-surface-muted"
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && <Check size={14} className="shrink-0 text-secondary" />}
              </button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
