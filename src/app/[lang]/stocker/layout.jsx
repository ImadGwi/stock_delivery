import RoleLayoutShell from "@/components/custom/shared/RoleLayoutShell";
import { EUserRole } from "@/lib/enums";

const STOCKER_NAV_ITEMS = [
  { labelKey: "dashboard", route: "/stocker/dashboard", icon: "LayoutDashboard" },
  { labelKey: "invoices", route: "/stocker/invoices", icon: "FileText" },
  { labelKey: "stock", route: "/stocker/stock", icon: "Boxes" },
  { labelKey: "products", route: "/stocker/products", icon: "Package" },
  { labelKey: "customers", route: "/stocker/customers", icon: "Users" },
];

export default function StockerLayout({ children }) {
  return (
    <RoleLayoutShell role={EUserRole.STOCKER} navItems={STOCKER_NAV_ITEMS}>
      {children}
    </RoleLayoutShell>
  );
}
