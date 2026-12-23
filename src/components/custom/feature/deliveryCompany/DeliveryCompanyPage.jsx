"use client";

import { useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Pencil, Plus, Save, Truck, X } from "lucide-react";
import { toast } from "sonner";
import ConfirmButton from "@/components/custom/shared/ConfirmButton";
import { deliveryCompanySchema } from "@/lib/schema";
import {
  createDeliveryCompany,
  deleteDeliveryCompany,
  getDeliveryCompanies,
  updateDeliveryCompany,
} from "@/lib/api/deliveryCompany";

const INPUT_CLASS =
  "w-full rounded-xl border border-border bg-surface-muted px-4 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-ring focus:bg-surface placeholder:text-muted-foreground disabled:opacity-60";

export default function DeliveryCompanyPage() {
  const t = useTranslations("deliveryCompanies");

  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchCompanies = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getDeliveryCompanies();
      const list = Array.isArray(res)
        ? res
        : res?.items ?? res?.data ?? res?.deliveryCompanies ?? [];
      setCompanies(list);
    } catch (err) {
      toast.error(
        err?.response?.data?.detail ||
          err?.response?.data?.message ||
          t("toast.errorFallback")
      );
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    fetchCompanies();
  }, [fetchCompanies]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const parsed = deliveryCompanySchema.safeParse({ name });
    if (!parsed.success) {
      toast.error(t("nameRequired"));
      return;
    }

    const isEdit = editingId !== null;
    const toastId = toast.loading(
      isEdit ? t("toast.updating") : t("toast.creating")
    );
    setSubmitting(true);
    try {
      if (isEdit) {
        await updateDeliveryCompany(editingId, { name: parsed.data.name });
      } else {
        await createDeliveryCompany({ name: parsed.data.name });
      }

      toast.dismiss(toastId);
      toast.success(
        isEdit ? t("toast.updateSuccess") : t("toast.createSuccess")
      );
      setName("");
      setEditingId(null);
      await fetchCompanies();
    } catch (err) {
      toast.dismiss(toastId);
      toast.error(
        err?.response?.data?.detail ||
          err?.response?.data?.message ||
          err?.message ||
          t("toast.errorFallback")
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartEdit = (company) => {
    setEditingId(company.id);
    setName(company.name ?? "");
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setName("");
  };

  const handleDelete = async (id) => {
    const toastId = toast.loading(t("toast.deleting"));
    try {
      await deleteDeliveryCompany(id);
      toast.dismiss(toastId);
      toast.success(t("toast.deleteSuccess"));
      if (editingId === id) {
        setEditingId(null);
        setName("");
      }
      await fetchCompanies();
    } catch (err) {
      toast.dismiss(toastId);
      const message =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        err?.message ||
        t("toast.errorFallback");
      toast.error(message);
      throw new Error(message);
    }
  };

  return (
    <main className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/20 text-primary-foreground">
          <Truck size={20} />
        </div>
        <h1 className="text-2xl font-bold text-foreground">{t("title")}</h1>
      </div>

      {/* Add / Edit Form (same route) */}
      <section className="w-full rounded-2xl border border-border bg-surface p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-foreground">
            {editingId !== null ? t("editTitle") : t("addTitle")}
          </h2>
          {editingId !== null && (
            <button
              type="button"
              onClick={handleCancelEdit}
              className="flex items-center gap-1 rounded-lg border border-border bg-surface-muted px-3 py-1.5 text-xs font-medium text-foreground hover:bg-surface cursor-pointer"
            >
              <X size={14} />
              {t("cancel")}
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-3">
          <div className="min-w-[240px] flex-1">
            <label
              htmlFor="delivery-company-name"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
            >
              {t("nameLabel")}
            </label>
            <input
              id="delivery-company-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("namePlaceholder")}
              disabled={submitting}
              className={INPUT_CLASS}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-60 cursor-pointer"
          >
            {editingId !== null ? <Save size={16} /> : <Plus size={16} />}
            {editingId !== null ? t("save") : t("add")}
          </button>
        </form>
      </section>

      {/* Companies List */}
      <section className="flex flex-col gap-4">
        {loading && companies.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("loading")}</p>
        ) : companies.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("empty")}</p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {companies.map((company) => (
              <article
                key={company.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-5 shadow-sm"
              >
                <div className="min-w-0">
                  <p className="truncate text-base font-bold text-foreground">
                    {company.name}
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                    {t("id")}: {company.id}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleStartEdit(company)}
                    aria-label={t("edit")}
                    title={t("edit")}
                    className="rounded-lg p-2 text-secondary transition-colors hover:bg-surface-muted cursor-pointer"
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
                    onConfirm={() => handleDelete(company.id)}
                  />
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
