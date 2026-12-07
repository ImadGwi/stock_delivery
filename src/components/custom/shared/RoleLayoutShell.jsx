"use client";

import { useTranslations } from "next-intl";
import ResponsiveNavBar from "@/components/custom/shared/ResponsiveNavBar";

export default function RoleLayoutShell({ role, navItems, children }) {
  const tNav = useTranslations("nav");
  const tRoles = useTranslations(`roles.${role}`);

  const resolvedNavItems = navItems.map((item) => ({
    ...item,
    label: tNav(item.labelKey),
  }));

  return (
    <>
      <ResponsiveNavBar
        navItems={resolvedNavItems}
        roleTitle={tRoles("roleTitle")}
        settingsRoute={`/${role}/setting`}
      />
      <div className="flex min-h-screen flex-1 flex-col bg-background lg:ps-64">
        {children}
      </div>
    </>
  );
}
