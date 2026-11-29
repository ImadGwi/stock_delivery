"use client";

import { useTranslations } from "next-intl";
import { Pencil } from "lucide-react";
import { useRouter } from "@/lib/i18n/navigation";
import { truncate } from "@/lib/helper";
import ConfirmButton from "@/components/custom/shared/ConfirmButton";
import { DEFAULT_CUSTOMER_CREDIT_LIMIT, deleteCustomer } from "@/lib/api/customer";

export default function CustomerCard({ customer, basePath, isAdmin = false, onDeleted }) {
  const t = useTranslations("customers");
  const router = useRouter();

  const customerId = customer?.customerId ?? customer?.id ?? customer?._id;
  const name = customer?.name ?? t("unknownCustomer");
  const username = customer?.username;
  const phone = customer?.phone;
  const location = customer?.location;
  const totalAmount = customer?.totalAmount;
  const currentAmount = customer?.currentAmount;
  const creditLimit = customer?.creditLimit ?? DEFAULT_CUSTOMER_CREDIT_LIMIT;
  const orderCount = customer?.orderCount ?? 0;

  const openCustomer = () => {
    if (!customerId) return;
    router.push(`${basePath}/${customerId}`);
  };

  const openEdit = (event) => {
    event.stopPropagation();
    if (!customerId) return;
    router.push(`${basePath}/add?customerId=${encodeURIComponent(customerId)}`);
  };

  const handleDelete = async () => {
    if (!customerId) return;
    await deleteCustomer(customerId);
    onDeleted?.();
  };

  const handleKeyDown = (event) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openCustomer();
    }
  };

  return (
    <article
      role="button"
      tabIndex={0}
      data-is-admin={isAdmin}
      onClick={openCustomer}
      onKeyDown={handleKeyDown}
      className="flex cursor-pointer flex-col rounded-2xl border border-border bg-surface p-5 shadow-sm transition-all hover:border-primary hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate text-base font-bold text-foreground">{name}</h2>
          {username && (
            <p className="mt-1 text-sm text-muted-foreground">
              @{truncate(username, 40)}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={openEdit}
            disabled={!customerId}
            aria-label={t("edit")}
            className="rounded-lg p-2 text-secondary transition-colors hover:bg-surface-muted disabled:opacity-40"
          >
            <Pencil size={16} />
          </button>

          <ConfirmButton
            type="icon"
            icon="Trash2"
            title={t("deleteTitle")}
            description={t("deleteDescription")}
            confirmLabel={t("delete")}
            variant="danger"
            disabled={!customerId}
            onConfirm={handleDelete}
          />
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
        {phone && (
          <div>
            <dt className="text-xs text-muted-foreground">{t("phone")}</dt>
            <dd className="font-semibold text-foreground">{phone}</dd>
          </div>
        )}
        {location && (
          <div>
            <dt className="text-xs text-muted-foreground">{t("location")}</dt>
            <dd className="truncate font-semibold text-foreground">{location}</dd>
          </div>
        )}
        {totalAmount !== undefined && totalAmount !== null && (
          <div>
            <dt className="text-xs text-muted-foreground">{t("totalAmount")}</dt>
            <dd className="font-semibold text-foreground">{totalAmount}</dd>
          </div>
        )}
        {currentAmount !== undefined && currentAmount !== null && (
          <div>
            <dt className="text-xs text-muted-foreground">{t("currentAmount")}</dt>
            <dd className="font-semibold text-foreground">{currentAmount}</dd>
          </div>
        )}
        <div>
          <dt className="text-xs text-muted-foreground">{t("creditLimit")}</dt>
          <dd className="font-semibold text-foreground">{creditLimit}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">{t("orderCount")}</dt>
          <dd className="font-semibold text-foreground">{orderCount}</dd>
        </div>
      </dl>
    </article>
  );
}
