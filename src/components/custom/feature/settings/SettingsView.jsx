"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { KeyRound, Save } from "lucide-react";
import { toast } from "sonner";
import request from "@/lib/api/api";
import LanguageSwitcher from "@/components/custom/shared/LanguageSwitcher";

const INPUT_CLASS =
  "w-full rounded-xl border border-border bg-surface-muted px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-ring focus:bg-surface placeholder:text-muted-foreground disabled:opacity-60";

const LABEL_CLASS =
  "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground";

export default function SettingsView() {
  const t = useTranslations("settings");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error(t("passwordRequired"));
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error(t("passwordMismatch"));
      return;
    }

    const toastId = toast.loading(t("updatingPassword"));
    setSubmitting(true);
    try {
      await request.post("/api/auth/change-password", {
        currentPassword,
        newPassword,
      });
      toast.dismiss(toastId);
      toast.success(t("passwordUpdated"));
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      toast.dismiss(toastId);
      toast.error(
        err?.response?.data?.message || err?.message || t("errorFallback")
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex flex-1 flex-col items-center p-6 w-full">
      <div className="flex w-full max-w-2xl flex-col gap-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t("title")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>

        {/* Language Section */}
        <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
          <h2 className="text-base font-bold text-foreground">{t("languageTitle")}</h2>
          <p className="mt-1 mb-4 text-sm text-muted-foreground">
            {t("languageDescription")}
          </p>
          <div className="max-w-xs">
            <LanguageSwitcher />
          </div>
        </section>

        {/* Password Section */}
        <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <KeyRound size={18} className="text-secondary" />
            <h2 className="text-base font-bold text-foreground">
              {t("passwordTitle")}
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="current-password" className={LABEL_CLASS}>
                {t("currentPassword")}
              </label>
              <input
                id="current-password"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                disabled={submitting}
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="new-password" className={LABEL_CLASS}>
                {t("newPassword")}
              </label>
              <input
                id="new-password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                disabled={submitting}
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="confirm-password" className={LABEL_CLASS}>
                {t("confirmPassword")}
              </label>
              <input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={submitting}
                className={INPUT_CLASS}
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-60"
              >
                <Save size={16} />
                {t("savePassword")}
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
