"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { ArrowLeft, Eye, EyeOff, Save, Trash2 } from "lucide-react";
import { Link, useRouter } from "@/lib/i18n/navigation";
import ConfirmButton from "@/components/custom/shared/ConfirmButton";
import { getCustomerSchema } from "@/lib/schema";
import {
  DEFAULT_CUSTOMER_CREDIT_LIMIT,
  createCustomer,
  deleteCustomer,
  getCustomer,
  updateCustomer,
} from "@/lib/api/customer";

const INPUT_CLASS =
  "w-full rounded-xl border border-border bg-surface-muted px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-ring focus:bg-surface placeholder:text-muted-foreground disabled:opacity-60";

const LABEL_CLASS =
  "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground";

export default function CustomerForm({ customerId, basePath, isAdmin = false }) {
  const t = useTranslations("customers");
  const router = useRouter();
  const isEdit = Boolean(customerId);

  const [loadingCustomer, setLoadingCustomer] = useState(isEdit);
  const [loadError, setLoadError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(getCustomerSchema(isEdit)),
    defaultValues: {
      name: "",
      phone: "",
      location: "",
      username: "",
      password: "",
      creditLimit: "",
    },
  });

  useEffect(() => {
    if (!isEdit) return;
    let active = true;

    async function loadCustomer() {
      setLoadingCustomer(true);
      setLoadError("");
      try {
        const res = await getCustomer(customerId);
        if (!active) return;
        const customer = res?.customer ?? res?.data ?? res;
        reset({
          name: customer?.name ?? "",
          phone: customer?.phone ?? "",
          location: customer?.location ?? "",
          username: customer?.username ?? "",
          password: "",
          creditLimit: customer?.creditLimit ?? DEFAULT_CUSTOMER_CREDIT_LIMIT,
        });
      } catch (err) {
        if (!active) return;
        setLoadError(err?.response?.data?.message || t("form.loadError"));
      } finally {
        if (active) setLoadingCustomer(false);
      }
    }

    loadCustomer();
    return () => {
      active = false;
    };
  }, [customerId, isEdit, reset, t]);

  const handleConfirmedSubmit = () =>
    new Promise((resolve, reject) => {
      handleSubmit(
        async (values) => {
          try {
            const payload = {
              name: values.name.trim(),
              phone: values.phone?.trim() || null,
              location: values.location?.trim() || null,
              creditLimit:
                values.creditLimit !== undefined && values.creditLimit !== ""
                  ? Number(values.creditLimit)
                  : DEFAULT_CUSTOMER_CREDIT_LIMIT,
              ...(values.username?.trim() ? { username: values.username.trim() } : {}),
              ...(values.password ? { password: values.password } : {}),
            };

            if (isEdit) {
              await updateCustomer(customerId, payload);
            } else {
              await createCustomer(payload);
            }

            router.push(basePath);
            router.refresh();
            resolve();
          } catch (err) {
            const message = err?.response?.data?.message || err?.message;
            reject(message ? new Error(message) : err);
          }
        },
        () => {
          reject(new Error(t("errors.validationFailed")));
        }
      )();
    });

  const handleConfirmedDelete = async () => {
    if (!customerId) return;
    await deleteCustomer(customerId);
    router.push(basePath);
    router.refresh();
  };

  const renderFieldError = (field) => {
    const messageKey = errors[field]?.message;
    if (!messageKey) return null;
    return <p className="mt-1 text-xs text-danger">{t(`errors.${messageKey}`)}</p>;
  };

  return (
    <main data-is-admin={isAdmin} className="flex flex-1 flex-col items-center p-6 w-full">
      <div className="w-full max-w-2xl flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href={basePath}
              className="flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted"
            >
              <ArrowLeft size={16} className="rtl:rotate-180" />
              {t("form.back")}
            </Link>
            <h1 className="text-2xl font-bold text-foreground">
              {isEdit ? t("form.editTitle") : t("form.addTitle")}
            </h1>
          </div>

          {isEdit && (
            <ConfirmButton
              type="button"
              variant="danger"
              title={t("deleteTitle")}
              description={t("deleteDescription")}
              confirmLabel={t("delete")}
              disabled={loadingCustomer || isSubmitting}
              onConfirm={handleConfirmedDelete}
              className="rounded-xl bg-danger px-4 py-2.5 text-sm font-semibold text-secondary-foreground hover:opacity-90"
            >
              <Trash2 size={16} />
              {t("delete")}
            </ConfirmButton>
          )}
        </div>

        {loadingCustomer ? (
          <p className="text-sm text-muted-foreground">{t("form.loadingCustomer")}</p>
        ) : loadError ? (
          <div className="rounded-xl border border-danger/30 bg-danger-surface px-4 py-3 text-sm text-danger">
            {loadError}
          </div>
        ) : (
          <section className="w-full rounded-2xl border border-border bg-surface p-6 shadow-sm">
          <form onSubmit={(event) => event.preventDefault()} className="space-y-4">
            <div>
              <label htmlFor="customer-name" className={LABEL_CLASS}>
                {t("form.nameLabel")}
              </label>
              <input
                id="customer-name"
                type="text"
                placeholder={t("form.namePlaceholder")}
                disabled={isSubmitting}
                className={INPUT_CLASS}
                {...register("name")}
              />
              {renderFieldError("name")}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="customer-phone" className={LABEL_CLASS}>
                  {t("form.phoneLabel")}
                </label>
                <input
                  id="customer-phone"
                  type="tel"
                  placeholder={t("form.phonePlaceholder")}
                  disabled={isSubmitting}
                  className={INPUT_CLASS}
                  {...register("phone")}
                />
                {renderFieldError("phone")}
              </div>

              <div>
                <label htmlFor="customer-location" className={LABEL_CLASS}>
                  {t("form.locationLabel")}
                </label>
                <input
                  id="customer-location"
                  type="text"
                  placeholder={t("form.locationPlaceholder")}
                  disabled={isSubmitting}
                  className={INPUT_CLASS}
                  {...register("location")}
                />
                {renderFieldError("location")}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="customer-username" className={LABEL_CLASS}>
                  {t("form.usernameLabel")}
                </label>
                <input
                  id="customer-username"
                  type="text"
                  autoComplete="username"
                  placeholder={t("form.usernamePlaceholder")}
                  disabled={isSubmitting}
                  className={INPUT_CLASS}
                  {...register("username")}
                />
                {renderFieldError("username")}
              </div>

              <div>
                <label htmlFor="customer-password" className={LABEL_CLASS}>
                  {isEdit ? t("form.passwordEditLabel") : t("form.passwordLabel")}
                </label>
                <div className="relative">
                  <input
                    id="customer-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder={
                      isEdit
                        ? t("form.passwordEditPlaceholder")
                        : t("form.passwordPlaceholder")
                    }
                    disabled={isSubmitting}
                    className={`${INPUT_CLASS} pe-11`}
                    {...register("password")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    tabIndex={-1}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute inset-y-0 end-3 flex items-center text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {renderFieldError("password")}
              </div>
            </div>

            <div>
              <label htmlFor="customer-credit-limit" className={LABEL_CLASS}>
                {t("form.creditLimitLabel")}
              </label>
              <input
                id="customer-credit-limit"
                type="number"
                min={0}
                step="1"
                placeholder={t("form.creditLimitPlaceholder")}
                disabled={isSubmitting}
                className={INPUT_CLASS}
                {...register("creditLimit")}
              />
              {renderFieldError("creditLimit")}
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Link
                href={basePath}
                className="rounded-xl bg-surface-muted px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:opacity-80"
              >
                {t("form.back")}
              </Link>

              <ConfirmButton
                type="button"
                variant="primary"
                title={
                  isEdit ? t("form.editConfirmTitle") : t("form.createConfirmTitle")
                }
                description={
                  isEdit
                    ? t("form.editConfirmDescription")
                    : t("form.createConfirmDescription")
                }
                confirmLabel={isEdit ? t("form.saveEdit") : t("form.saveCreate")}
                disabled={isSubmitting}
                onConfirm={handleConfirmedSubmit}
                className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
              >
                <Save size={16} />
                {isEdit ? t("form.saveEdit") : t("form.saveCreate")}
              </ConfirmButton>
            </div>
          </form>
        </section>
      )}
      </div>
    </main>
  );
}
