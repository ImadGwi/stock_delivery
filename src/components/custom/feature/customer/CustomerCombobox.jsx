"use client";

import { useEffect, useMemo, useState } from "react";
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
import {
  DEFAULT_CUSTOMER_CREDIT_LIMIT,
  createCustomer,
  getAllCustomers,
} from "@/lib/api/customer";

const MINI_INPUT_CLASS =
  "w-full rounded-lg border border-border bg-surface-muted px-3 py-2 text-xs text-foreground outline-none focus:border-ring focus:bg-surface placeholder:text-muted-foreground";

export default function CustomerCombobox({
  value,
  onChange,
  disabled = false,
  allowClear = false,
  placeholder,
}) {
  const tCombo = useTranslations("combobox");
  const tCust = useTranslations("customers");

  const [open, setOpen] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [showQuickAdd, setShowQuickAdd] = useState(false);

  // Quick-add form state
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadAll() {
      setLoading(true);
      try {
        const res = await getAllCustomers();
        if (!active) return;
        const list = Array.isArray(res)
          ? res
          : res?.items ?? res?.customers ?? res?.data ?? [];
        setCustomers(list);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadAll();
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter((c) => {
      const n = (c?.name ?? "").toLowerCase();
      const u = (c?.username ?? "").toLowerCase();
      const p = (c?.phone ?? "").toLowerCase();
      return n.includes(q) || u.includes(q) || p.includes(q);
    });
  }, [customers, search]);

  const selected = useMemo(
    () =>
      customers.find(
        (c) => String(c?.customerId ?? c?.id) === String(value ?? "")
      ) ?? null,
    [customers, value]
  );

  const openQuickAddForm = () => {
    setName(search.trim());
    setPhone("");
    setUsername("");
    setPassword("");
    setShowQuickAdd(true);
  };

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    if (!name.trim() || !username.trim() || !password) return;

    const toastId = toast.loading(tCombo("creating"));
    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        phone: phone.trim() || null,
        location: null,
        creditLimit: DEFAULT_CUSTOMER_CREDIT_LIMIT,
        username: username.trim(),
        password,
      };
      const res = await createCustomer(payload);
      const created = res?.customer ?? res?.data ?? {
        ...payload,
        customerId: res?.id ?? res?.customerId ?? `CUST-${Date.now()}`,
      };
      setCustomers((prev) => [created, ...prev]);
      onChange?.(created);
      toast.dismiss(toastId);
      toast.success(tCombo("customerCreated"));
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
      <div className="relative w-full">
        <PopoverTrigger
          type="button"
          disabled={disabled}
          className={`flex w-full items-center justify-between gap-2 rounded-xl border border-border bg-surface-muted px-4 py-3 text-start text-sm text-foreground transition-colors hover:bg-surface focus:border-ring focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
            allowClear && selected ? "pe-16" : ""
          }`}
        >
          <span className={selected ? "truncate font-medium" : "truncate text-muted-foreground"}>
            {selected
              ? selected.name
              : placeholder ?? tCombo("selectCustomer")}
          </span>
          <ChevronsUpDown size={16} className="shrink-0 text-muted-foreground" />
        </PopoverTrigger>
        {allowClear && selected && !disabled && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChange?.(null);
            }}
            aria-label="Clear"
            className="absolute inset-y-0 end-9 flex items-center px-1 text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
          >
            <X size={14} />
          </button>
        )}
      </div>

      <PopoverContent align="start" className="w-80 border border-border bg-surface p-0">
        {showQuickAdd ? (
          <form onSubmit={handleQuickAdd} className="space-y-2.5 p-3">
            <div className="flex items-center justify-between border-b border-border pb-2">
              <span className="text-xs font-bold text-foreground">
                {tCombo("quickAddCustomer")}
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
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={tCust("form.namePlaceholder")}
              className={MINI_INPUT_CLASS}
            />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={tCust("form.phonePlaceholder")}
              className={MINI_INPUT_CLASS}
            />
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={tCust("form.usernamePlaceholder")}
              className={MINI_INPUT_CLASS}
            />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={tCust("form.passwordPlaceholder")}
              className={MINI_INPUT_CLASS}
            />

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-60"
            >
              <Plus size={14} />
              {tCombo("quickAddCustomer")}
            </button>
          </form>
        ) : (
          <Command shouldFilter={false}>
            <CommandInput
              value={search}
              onValueChange={setSearch}
              placeholder={tCombo("searchCustomer")}
            />
            <CommandList className="max-h-60 overflow-y-auto p-1">
              {loading ? (
                <div className="px-3 py-4 text-center text-xs text-muted-foreground">
                  {tCombo("loading")}
                </div>
              ) : filtered.length === 0 ? (
                <div className="flex flex-col items-center gap-2 px-3 py-4 text-center">
                  <p className="text-xs text-muted-foreground">
                    {tCombo("noCustomerFound")}
                  </p>
                  <button
                    type="button"
                    onClick={openQuickAddForm}
                    className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
                  >
                    <Plus size={14} />
                    {tCombo("quickAddCustomer")}
                  </button>
                </div>
              ) : (
                filtered.map((customer) => {
                  const id = customer?.customerId ?? customer?.id;
                  const isSelected = String(id) === String(value ?? "");
                  return (
                    <CommandItem
                      key={id}
                      value={String(id)}
                      onSelect={() => {
                        onChange?.(customer);
                        setOpen(false);
                      }}
                      className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-foreground">
                          {customer.name}
                        </p>
                        {customer.phone && (
                          <p className="truncate text-[11px] text-muted-foreground">
                            {customer.phone}
                          </p>
                        )}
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
