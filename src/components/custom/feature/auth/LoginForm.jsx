"use client";

import { useState } from "react";
import Cookies from "js-cookie";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import request from "@/lib/api/api";
import { getRoleRedirectPath } from "@/lib/enums";
import { Link, useRouter } from "@/lib/i18n/navigation";
import LanguageSwitcher from "@/components/custom/shared/LanguageSwitcher";

export default function LoginForm() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const router = useRouter();
  const t = useTranslations("login");
  const tCommon = useTranslations("common");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const toastId = toast.loading(t("loading"));

    try {
      const { data } = await request.post("/api/auth/login", {
        username,
        password,
      });

      const token = data?.access_token;
      const role = data?.user?.role?.toLowerCase();
      const targetPath = getRoleRedirectPath(role);

      if (!token || !targetPath) {
        Cookies.remove("token");
        Cookies.remove("role");
        toast.dismiss(toastId);
        toast.error(t("unknownRole"));
        setError(t("unknownRole"));
        return;
      }

      const cookieOptions = {
        expires: 7,
        sameSite: "Lax",
        secure: process.env.NODE_ENV === "production",
      };

      Cookies.set("token", token, cookieOptions);
      Cookies.set("role", role, cookieOptions);

      toast.dismiss(toastId);
      router.push(targetPath);
    } catch (err) {
      console.error("Login error:", err);
      toast.dismiss(toastId);
      const status = err?.response?.status;
      let message;

      if (status === 401) {
        message = t("invalidCredentials");
      } else if (status === 400) {
        message =
          err.response?.data?.detail ||
          err.response?.data?.message ||
          t("badRequest");
      } else if (status >= 500) {
        message = t("serverError");
      } else if (!err?.response) {
        message = t("networkError");
      } else {
        message =
          err.response?.data?.detail ||
          err.response?.data?.message ||
          t("networkError");
      }

      toast.error(message);
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex flex-1 items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="text-sm font-bold text-secondary hover:text-secondary-hover transition-colors"
          >
            {tCommon("appName")}
          </Link>
          <LanguageSwitcher />
        </div>

        <section className="rounded-2xl border border-border bg-surface p-8 shadow-sm">
          <header className="mb-6">
            <h1 className="text-2xl font-bold text-foreground">{t("title")}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{t("subtitle")}</p>
          </header>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="username"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
              >
                {t("usernameLabel")}
              </label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={t("usernamePlaceholder")}
                autoComplete="username"
                required
                className="w-full rounded-xl border border-border bg-surface-muted px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-ring focus:bg-surface placeholder:text-muted-foreground"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground"
              >
                {t("passwordLabel")}
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t("passwordPlaceholder")}
                  autoComplete="current-password"
                  required
                  className="w-full rounded-xl border border-border bg-surface-muted px-4 py-3 pe-12 text-sm text-foreground outline-none transition-colors focus:border-ring focus:bg-surface placeholder:text-muted-foreground"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 end-3 flex items-center text-xs font-medium text-muted-foreground hover:text-foreground cursor-pointer"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "•••" : "👁"}
                </button>
              </div>
            </div>

            {error && (
              <p className="rounded-xl border border-danger/30 bg-danger-surface px-4 py-3 text-sm font-medium text-danger">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-primary py-3 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-60 cursor-pointer"
            >
              {loading ? t("loading") : t("submit")}
            </button>
          </form>

          <footer className="mt-6 text-center">
            <Link
              href="/"
              className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              {t("backHome")}
            </Link>
          </footer>
        </section>
      </div>
    </main>
  );
}
