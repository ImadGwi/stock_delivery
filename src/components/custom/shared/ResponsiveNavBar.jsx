"use client";

import React, { useState, useEffect, Suspense } from "react";
import * as LucideIcons from "lucide-react";
import { Menu, X, Settings, LogOut } from "lucide-react";
import { useTranslations, useLocale } from "next-intl";
import { Link, usePathname, useRouter } from "@/lib/i18n/navigation";
import { isRTL } from "@/lib/i18n/languages";
import request from "@/lib/api/api";
import LanguageSwitcher from "@/components/custom/shared/LanguageSwitcher";

function SidebarSkeleton() {
  return (
    <>
      {/* Desktop sidebar skeleton */}
      <aside className="fixed start-0 top-0 z-40 hidden h-screen w-64 flex-col border-e border-border bg-surface p-5 lg:flex">
        <div className="mb-6 flex items-center justify-center gap-2.5 px-2">
          <div className="h-10 w-10 animate-pulse rounded-xl bg-surface-muted" />
          <div className="h-4 w-28 animate-pulse rounded-md bg-surface-muted" />
        </div>

        <div className="flex-1 space-y-2.5 pe-1">
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-11 w-full animate-pulse rounded-xl bg-surface-muted"
            />
          ))}
        </div>

        <div className="mt-auto space-y-2.5 border-t border-border pt-3">
          <div className="h-9 w-full animate-pulse rounded-xl bg-surface-muted" />
          <div className="h-11 w-full animate-pulse rounded-xl bg-surface-muted" />
          <div className="h-14 w-full animate-pulse rounded-xl bg-surface-muted" />
          <div className="h-10 w-full animate-pulse rounded-xl bg-surface-muted" />
        </div>
      </aside>

      {/* Mobile top header skeleton */}
      <header className="fixed start-0 end-0 top-0 z-40 flex h-16 items-center justify-between border-b border-border bg-surface/95 px-4 backdrop-blur-md lg:hidden">
        <div className="h-8 w-8 animate-pulse rounded-lg bg-surface-muted" />
        <div className="h-6 w-28 animate-pulse rounded-md bg-surface-muted" />
        <div className="h-8 w-20 animate-pulse rounded-lg bg-surface-muted" />
      </header>
      <div className="h-16 lg:hidden" />
    </>
  );
}

const ResponsiveNav = ({
  navItems: customNavItems,
  roleTitle,
  settingsRoute ,
  mobileItemCount = 4,
}) => {
  const pathname = usePathname();
  const router = useRouter();
  const locale = useLocale();
  const rtl = isRTL(locale);
  const t = useTranslations("nav");
  const tCommon = useTranslations("common");

  const [isMobile, setIsMobile] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const defaultNavItems = [
    { label: t("dashboard"), route: "/dashboard", icon: "LayoutDashboard" },
    { label: t("orders"), route: "/orders", icon: "ShoppingCart" },
    { label: t("products"), route: "/products", icon: "Package" },
    { label: t("deliveries"), route: "/deliveries", icon: "Truck" },
    { label: t("customers"), route: "/customers", icon: "Users" },
  ];

  const navItems = customNavItems || defaultNavItems;
  const displayRoleTitle = roleTitle || t("roleAdmin");

  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (!mobile) setIsSidebarOpen(false);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const handleLogout = () => {
    request.post("/api/auth/logout", {}).catch((error) => {
      console.error(error);
    });
    document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT";
    document.cookie = "role=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT";
    router.replace("/");
  };

  const isRouteActive = (route) => {
    if (pathname === route) return true;
    if (route !== "/" && pathname?.startsWith(route)) return true;
    return false;
  };

  const renderNavItem = (item, isActive, onClick) => {
    const IconComponent = LucideIcons[item.icon] || LucideIcons.HelpCircle;

    return (
      <Link key={item.route} href={item.route} onClick={onClick} className="block w-full">
        <div
          className={`flex items-center gap-3 rounded-xl px-4 py-3 transition-all duration-200 ${
            isActive
              ? "bg-primary font-semibold text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:bg-surface-muted hover:text-foreground"
          } ${isMobile ? "flex-col gap-1 px-1 py-2 text-center" : ""}`}
        >
          <IconComponent size={isMobile ? 20 : 22} className="shrink-0" />
          <span className={`font-medium ${isMobile ? "text-[10px]" : "text-sm"}`}>
            {item.label}
          </span>
        </div>
      </Link>
    );
  };

  const renderSettingsLink = (onClick) => {
    const isActive = pathname === settingsRoute;
    return (
      <Link href={settingsRoute} onClick={onClick} className="block w-full">
        <div
          className={`flex items-center gap-3 rounded-xl px-4 py-3 transition-all duration-200 ${
            isActive
              ? "bg-primary font-semibold text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:bg-surface-muted hover:text-foreground"
          }`}
        >
          <Settings size={22} className="shrink-0" />
          <span className="text-sm font-medium">{t("settings")}</span>
        </div>
      </Link>
    );
  };

  const renderUserCard = () => (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-surface-muted p-2.5">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground shadow-sm">
        {displayRoleTitle.charAt(0)}
      </div>
      <div className="flex-1 overflow-hidden">
        <p className="truncate text-xs font-bold text-foreground">{displayRoleTitle}</p>
        <div className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-success" />
          <p className="text-[11px] text-muted-foreground">{t("connected")}</p>
        </div>
      </div>
    </div>
  );

  const renderLogoutButton = () => (
    <button
      onClick={handleLogout}
      type="button"
      className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-danger transition-all duration-200 hover:bg-danger-surface cursor-pointer"
    >
      <LogOut size={20} className="shrink-0" />
      <span className="text-sm font-medium">{t("logout")}</span>
    </button>
  );

  const renderSidebar = () => (
    <aside className="fixed start-0 top-0 z-40 hidden h-screen w-64 flex-col border-e border-border bg-surface p-5 select-none lg:flex">
      <div className="mb-6 flex w-full items-center justify-center px-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary font-bold text-primary-foreground shadow-sm">
            RD
          </div>
          <div className="flex flex-col">
            <span className="text-base font-bold leading-none tracking-tight text-foreground">
              {tCommon("appName")}
            </span>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1.5 overflow-y-auto pe-1">
        {navItems.map((item) => renderNavItem(item, isRouteActive(item.route)))}
      </nav>

      <div className="mt-auto space-y-2 border-t border-border pt-3">
        <div className="px-1">
          <LanguageSwitcher />
        </div>
        {renderSettingsLink()}
        <div className="px-1">{renderUserCard()}</div>
        {renderLogoutButton()}
      </div>
    </aside>
  );

  const renderMobileHeader = () => (
    <header className="fixed start-0 end-0 top-0 z-40 flex h-16 items-center justify-between border-b border-border bg-surface/95 px-4 backdrop-blur-md lg:hidden">
      <button
        type="button"
        onClick={() => setIsSidebarOpen(true)}
        className="-ms-2 rounded-lg p-2 text-foreground transition-colors hover:bg-surface-muted cursor-pointer"
        aria-label={t("openMenu")}
      >
        <Menu size={24} />
      </button>

      <div className="flex items-center gap-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">
          RD
        </div>
        <span className="text-sm font-bold text-foreground">{tCommon("appName")}</span>
      </div>

      <div className="w-24">
        <LanguageSwitcher compact />
      </div>
    </header>
  );

  const renderMobileSidebar = () => {
    const drawerTranslate = rtl
      ? isSidebarOpen
        ? "translate-x-0"
        : "translate-x-full"
      : isSidebarOpen
      ? "translate-x-0"
      : "-translate-x-full";

    return (
      <>
        <div
          onClick={() => setIsSidebarOpen(false)}
          className={`fixed inset-0 z-50 bg-foreground/40 backdrop-blur-xs transition-opacity duration-300 lg:hidden ${
            isSidebarOpen
              ? "pointer-events-auto opacity-100"
              : "pointer-events-none opacity-0"
          }`}
        />

        <div
          className={`fixed start-0 top-0 bottom-0 z-50 flex w-72 flex-col bg-surface p-5 shadow-2xl transition-transform duration-300 ease-in-out lg:hidden ${drawerTranslate}`}
        >
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
                RD
              </div>
              <span className="text-base font-bold text-foreground">
                {tCommon("appName")}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIsSidebarOpen(false)}
              className="-me-2 rounded-lg p-2 text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground cursor-pointer"
              aria-label={t("closeMenu")}
            >
              <X size={22} />
            </button>
          </div>

          <nav className="flex-1 space-y-1.5 overflow-y-auto">
            {navItems.map((item) =>
              renderNavItem(item, isRouteActive(item.route), () =>
                setIsSidebarOpen(false)
              )
            )}
          </nav>

          <div className="mt-auto space-y-2.5 border-t border-border pt-3">
            <LanguageSwitcher />
            {renderSettingsLink(() => setIsSidebarOpen(false))}
            {renderUserCard()}
            {renderLogoutButton()}
          </div>
        </div>
      </>
    );
  };

  const renderBottomBar = () => {
    const displayItems = navItems.slice(0, mobileItemCount);

    return (
      <div className="fixed start-0 end-0 bottom-0 z-40 border-t border-border bg-surface/95 px-2 py-1.5 backdrop-blur-md lg:hidden">
        <nav className="flex items-center justify-around">
          {displayItems.map((item) =>
            renderNavItem(item, isRouteActive(item.route))
          )}
        </nav>
      </div>
    );
  };

  if (isMobile === null) return <SidebarSkeleton />;

  return (
    <>
      {renderSidebar()}
      {renderMobileHeader()}
      {renderMobileSidebar()}
      {renderBottomBar()}
      <div className="h-16 lg:hidden" />
    </>
  );
};

export default function ResponsiveNavBar(props) {
  return (
    <Suspense fallback={<SidebarSkeleton />}>
      <ResponsiveNav {...props} />
    </Suspense>
  );
}
