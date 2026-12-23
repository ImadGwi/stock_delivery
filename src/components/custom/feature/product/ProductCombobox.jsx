"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Check, ChevronsUpDown, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Command,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { createProduct, getAllProducts } from "@/lib/api/product";
import { PRODUCT_FALLBACK_IMAGE, getProductImageUrl } from "@/lib/helper";

const MINI_INPUT_CLASS =
  "w-full rounded-lg border border-border bg-surface-muted px-3 py-2 text-xs text-foreground outline-none focus:border-ring focus:bg-surface placeholder:text-muted-foreground";

export default function ProductCombobox({
  value,
  onChange,
  disabled = false,
  priceField = "sellPrice",
  placeholder,
}) {
  const tCombo = useTranslations("combobox");
  const tProd = useTranslations("products");

  const searchInputRef = useRef(null);
  const lastAutoSelectAtRef = useRef(0);
  const [open, setOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [showQuickAdd, setShowQuickAdd] = useState(false);

  // Quick-add form state (no selledQuantity at create time)
  const [productName, setProductName] = useState("");
  const [barCode, setBarCode] = useState("");
  const [sellPrice, setSellPrice] = useState("");
  const [buyPrice, setBuyPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadAll() {
      setLoading(true);
      try {
        const res = await getAllProducts();
        if (!active) return;
        const list = Array.isArray(res)
          ? res
          : res?.products ?? res?.items ?? res?.data ?? [];
        setProducts(list);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadAll();
    return () => {
      active = false;
    };
  }, [open]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) => {
      const n = (p?.productName ?? p?.name ?? "").toLowerCase();
      const id = String(p?.id ?? p?.productId ?? "").toLowerCase();
      const bc = String(p?.barCode ?? p?.barcode ?? "").toLowerCase();
      return n.includes(q) || id.includes(q) || bc.includes(q);
    });
  }, [products, search]);

  const selected = useMemo(
    () =>
      products.find((p) => String(p?.id ?? p?.productId) === String(value ?? "")) ??
      null,
    [products, value]
  );

  const handleSearchChange = (nextValue) => {
    const code = nextValue.trim().toUpperCase();
    if (code) {
      const exactMatches = products.filter(
        (p) =>
          String(p?.barCode ?? p?.barcode ?? "")
            .trim()
            .toUpperCase() === code
      );

      if (exactMatches.length === 1) {
        lastAutoSelectAtRef.current = Date.now();
        onChange?.(exactMatches[0]);
        setSearch("");
        requestAnimationFrame(() => {
          searchInputRef.current?.focus();
        });
        return;
      }
    }
    setSearch(nextValue);
  };

  const handleSearchKeyDown = (e) => {
    if (e.key !== "Enter") return;
    const code = search.trim().toUpperCase();
    const justAutoSelected = Date.now() - lastAutoSelectAtRef.current < 400;

    if (justAutoSelected || !code) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }

    const exactMatches = products.filter(
      (p) =>
        String(p?.barCode ?? p?.barcode ?? "")
          .trim()
          .toUpperCase() === code
    );
    if (exactMatches.length === 1) {
      e.preventDefault();
      e.stopPropagation();
      lastAutoSelectAtRef.current = Date.now();
      onChange?.(exactMatches[0]);
      setSearch("");
      requestAnimationFrame(() => {
        searchInputRef.current?.focus();
      });
    }
  };

  const openQuickAddForm = () => {
    setProductName(search.trim());
    setBarCode(search.trim().toUpperCase());
    setSellPrice("");
    setBuyPrice("");
    setQuantity("");
    setShowQuickAdd(true);
  };

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    if (
      !productName.trim() ||
      !barCode.trim() ||
      sellPrice === "" ||
      buyPrice === "" ||
      quantity === ""
    ) {
      return;
    }

    const toastId = toast.loading(tCombo("creating"));
    setSubmitting(true);
    try {
      const payload = {
        productName: productName.trim(),
        barCode: barCode.trim().toUpperCase(),
        sellPrice: Number(sellPrice),
        buyPrice: Number(buyPrice),
        quantity: Number(quantity),
      };
      const res = await createProduct(payload);
      const created = res?.product ?? res?.data ?? {
        ...payload,
        id: res?.id ?? `PROD-${Date.now()}`,
      };
      setProducts((prev) => [created, ...prev]);
      onChange?.(created);
      toast.dismiss(toastId);
      toast.success(tCombo("productCreated"));
      setShowQuickAdd(false);
      setOpen(false);
      setSearch("");
    } catch (err) {
      toast.dismiss(toastId);
      toast.error(
        err?.response?.data?.message || err?.message || tCombo("createError")
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setShowQuickAdd(false);
      }}
    >
      <PopoverTrigger
        type="button"
        disabled={disabled}
        className="flex w-full items-center justify-between gap-2 rounded-xl border border-border bg-surface-muted px-4 py-3 text-start text-sm text-foreground transition-colors hover:bg-surface focus:border-ring focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span className={selected ? "truncate font-medium" : "truncate text-muted-foreground"}>
          {selected
            ? selected.productName ?? selected.name
            : placeholder ?? tCombo("selectProduct")}
        </span>
        <ChevronsUpDown size={16} className="shrink-0 text-muted-foreground" />
      </PopoverTrigger>

      <PopoverContent align="start" className="w-80 border border-border bg-surface p-0">
        {showQuickAdd ? (
          <form onSubmit={handleQuickAdd} className="space-y-2.5 p-3">
            <div className="flex items-center justify-between border-b border-border pb-2">
              <span className="text-xs font-bold text-foreground">
                {tCombo("quickAddProduct")}
              </span>
              <button
                type="button"
                onClick={() => setShowQuickAdd(false)}
                className="rounded p-1 text-muted-foreground hover:bg-surface-muted hover:text-foreground"
              >
                <X size={14} />
              </button>
            </div>

            <input
              type="text"
              required
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              placeholder={tProd("form.productNamePlaceholder")}
              className={MINI_INPUT_CLASS}
            />
            <input
              type="text"
              required
              value={barCode}
              onChange={(e) => setBarCode(e.target.value)}
              placeholder={tProd("form.barCodeLabel")}
              className={`${MINI_INPUT_CLASS} uppercase`}
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={sellPrice}
                onChange={(e) => setSellPrice(e.target.value)}
                placeholder={tProd("form.sellPriceLabel")}
                className={MINI_INPUT_CLASS}
              />
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={buyPrice}
                onChange={(e) => setBuyPrice(e.target.value)}
                placeholder={tProd("form.buyPriceLabel")}
                className={MINI_INPUT_CLASS}
              />
            </div>
            <input
              type="number"
              step="1"
              min="0"
              required
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder={tProd("form.quantityLabel")}
              className={MINI_INPUT_CLASS}
            />

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-60"
            >
              <Plus size={14} />
              {tCombo("quickAddProduct")}
            </button>
          </form>
        ) : (
          <Command shouldFilter={false}>
            <CommandInput
              ref={searchInputRef}
              value={search}
              onValueChange={handleSearchChange}
              onKeyDown={handleSearchKeyDown}
              placeholder={tCombo("searchProduct")}
            />
            <CommandList className="max-h-60 overflow-y-auto p-1">
              {loading ? (
                <div className="px-3 py-4 text-center text-xs text-muted-foreground">
                  {tCombo("loading")}
                </div>
              ) : filtered.length === 0 ? (
                <div className="flex flex-col items-center gap-2 px-3 py-4 text-center">
                  <p className="text-xs text-muted-foreground">
                    {tCombo("noProductFound")}
                  </p>
                  <button
                    type="button"
                    onClick={openQuickAddForm}
                    className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
                  >
                    <Plus size={14} />
                    {tCombo("quickAddProduct")}
                  </button>
                </div>
              ) : (
                filtered.map((product) => {
                  const id = product?.id ?? product?.productId;
                  const isSelected = String(id) === String(value ?? "");
                  const thumbSrc = getProductImageUrl(
                    product?.image ?? product?.imageUrl ?? product?.img
                  );
                  const code = product?.barCode;
                  return (
                    <CommandItem
                      key={id}
                      value={String(id)}
                      onSelect={() => {
                        if (Date.now() - lastAutoSelectAtRef.current < 300) {
                          return;
                        }
                        onChange?.(product);
                        setSearch("");
                        requestAnimationFrame(() => {
                          searchInputRef.current?.focus();
                        });
                      }}
                      className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <img
                          src={thumbSrc}
                          alt={product.productName ?? product.name ?? ""}
                          onError={(e) => {
                            if (!e.currentTarget.src.endsWith(PRODUCT_FALLBACK_IMAGE)) {
                              e.currentTarget.src = PRODUCT_FALLBACK_IMAGE;
                            }
                          }}
                          className="h-8 w-8 shrink-0 rounded-md border border-border bg-surface-muted object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-foreground">
                            {product.productName ?? product.name}
                          </p>
                          <p className="truncate text-[11px] text-muted-foreground">
                            {code ? `${code} · ` : ""}
                            {Number(
                              product?.[priceField] ?? product?.sellPrice ?? 0
                            ).toLocaleString()}{" "}
                            DZD · {tProd("stock")}: {product.quantity ?? 0}
                          </p>
                        </div>
                      </div>
                      {isSelected && (
                        <Check size={14} className="shrink-0 text-secondary" />
                      )}
                    </CommandItem>
                  );
                })
              )}
            </CommandList>
          </Command>
        )}
      </PopoverContent>
    </Popover>
  );
}
