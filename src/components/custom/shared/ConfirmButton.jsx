"use client";

import React, { useState } from "react";
import * as LucideIcons from "lucide-react";
import { AlertTriangle, X, Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";

const VARIANTS = {
  danger: {
    iconClass: "bg-danger-surface text-danger",
    confirmClass: "bg-danger text-secondary-foreground hover:opacity-90",
    triggerClass: "text-danger hover:bg-danger-surface",
  },
  warning: {
    iconClass: "bg-surface-muted text-warning",
    confirmClass: "bg-warning text-secondary-foreground hover:opacity-90",
    triggerClass: "text-warning hover:bg-surface-muted",
  },
  primary: {
    iconClass: "bg-primary/20 text-primary-foreground",
    confirmClass: "bg-primary text-primary-foreground hover:bg-primary-hover",
    triggerClass: "text-secondary hover:bg-surface-muted",
  },
};

export default function ConfirmButton({
  type = "button",
  icon,
  children,
  onConfirm,
  title,
  description,
  confirmLabel,
  cancelLabel,
  variant = "danger",
  disabled = false,
  className = "",
  style = {},
}) {
  const t = useTranslations("confirm");
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  const v = VARIANTS[variant] ?? VARIANTS.danger;
  const resolvedTitle = title ?? t("defaultTitle");
  const resolvedDescription = description ?? t("defaultDescription");
  const resolvedConfirmLabel = confirmLabel ?? t("confirmLabel");
  const resolvedCancelLabel = cancelLabel ?? t("cancelLabel");

  const handleTrigger = (e) => {
    e.stopPropagation();
    if (disabled) return;
    setStatus("idle");
    setError("");
    setOpen(true);
  };

  const handleConfirm = async () => {
    setStatus("loading");
    setError("");
    try {
      await onConfirm();
      setOpen(false);
      setStatus("idle");
    } catch (err) {
      setError(err?.message ?? t("errorFallback"));
      setStatus("error");
    }
  };

  const handleCancel = () => {
    if (status === "loading") return;
    setOpen(false);
  };

  const IconComponent = icon ? (LucideIcons[icon] ?? LucideIcons.HelpCircle) : null;

  const trigger =
    type === "icon" ? (
      <button
        type="button"
        onClick={handleTrigger}
        disabled={disabled}
        className={`p-2 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${v.triggerClass} ${className}`}
        style={style}
      >
        {IconComponent && <IconComponent size={18} />}
      </button>
    ) : (
      <button
        type="button"
        onClick={handleTrigger}
        disabled={disabled}
        className={`flex items-center gap-2 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${className}`}
        style={style}
      >
        {children}
      </button>
    );

  return (
    <>
      {trigger}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/45 p-4 backdrop-blur-xs"
          onClick={handleCancel}
        >
          <div
            className="flex w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between p-5 pb-4">
              <div className="flex items-start gap-3">
                <div
                  className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${v.iconClass}`}
                >
                  <AlertTriangle size={18} />
                </div>
                <div>
                  <p className="text-base font-bold leading-tight text-foreground">
                    {resolvedTitle}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {resolvedDescription}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCancel}
                className="ms-2 shrink-0 rounded-lg p-1 text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {status === "error" && error && (
              <div className="mx-5 mb-3 rounded-lg border border-danger/30 bg-danger-surface px-3 py-2">
                <p className="text-xs text-danger">{error}</p>
              </div>
            )}

            <div className="flex items-center gap-2 border-t border-border px-5 py-4">
              <button
                type="button"
                onClick={handleCancel}
                disabled={status === "loading"}
                className="flex-1 rounded-xl bg-surface-muted py-2.5 text-sm font-medium text-foreground transition-colors hover:opacity-80 disabled:opacity-50 cursor-pointer"
              >
                {resolvedCancelLabel}
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                disabled={status === "loading"}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition-all disabled:opacity-60 cursor-pointer ${v.confirmClass}`}
              >
                {status === "loading" && <Loader2 size={14} className="animate-spin" />}
                {status === "loading" ? t("loading") : resolvedConfirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
