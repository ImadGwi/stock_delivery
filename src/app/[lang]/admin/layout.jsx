import RoleLayoutShell from "@/components/custom/shared/RoleLayoutShell";
import { EUserRole } from "@/lib/api/enums";

const ADMIN_NAV_ITEMS = [
  { labelKey: "dashboard", route: "/admin/dashboard", icon: "LayoutDashboard" },
  { labelKey: "orders", route: "/admin/orders", icon: "ShoppingCart" },
  { labelKey: "invoices", route: "/admin/invoices", icon: "FileText" },
  { labelKey: "products", route: "/admin/products", icon: "Package" },
  { labelKey: "deliveries", route: "/admin/deliveries", icon: "Truck" },
  { labelKey: "customers", route: "/admin/customers", icon: "Users" },
];

export default function AdminLayout({ children }) {
  return (
    <RoleLayoutShell role={EUserRole.ADMIN} navItems={ADMIN_NAV_ITEMS}>
      {children}
    </RoleLayoutShell>
  );
}
