import RoleLayoutShell from "@/components/custom/shared/RoleLayoutShell";
import { EUserRole } from "@/lib/enums";

const ADMIN_NAV_ITEMS = [
  { labelKey: "dashboard", route: "/admin/dashboard", icon: "LayoutDashboard" },
  { labelKey: "invoices", route: "/admin/invoices", icon: "FileText" },
  { labelKey: "stock", route: "/admin/stock", icon: "Boxes" },
  { labelKey: "products", route: "/admin/products", icon: "Package" },
  { labelKey: "customers", route: "/admin/customers", icon: "Users" },
];

export default function AdminLayout({ children }) {
  return (
    <RoleLayoutShell role={EUserRole.ADMIN} navItems={ADMIN_NAV_ITEMS}>
      {children}
    </RoleLayoutShell>
  );
}
