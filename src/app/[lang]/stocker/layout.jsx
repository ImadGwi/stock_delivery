import RoleLayoutShell from "@/components/custom/shared/RoleLayoutShell";
import { EUserRole } from "@/lib/api/enums";

const STOCKER_NAV_ITEMS = [
  { labelKey: "dashboard", route: "/stocker/dashboard", icon: "LayoutDashboard" },
  { labelKey: "orders", route: "/stocker/orders", icon: "ShoppingCart" },
  { labelKey: "invoices", route: "/stocker/invoices", icon: "FileText" },
  { labelKey: "products", route: "/stocker/products", icon: "Package" },
  { labelKey: "deliveries", route: "/stocker/deliveries", icon: "Truck" },
  { labelKey: "customers", route: "/stocker/customers", icon: "Users" },
];

export default function StockerLayout({ children }) {
  return (
    <RoleLayoutShell role={EUserRole.STOCKER} navItems={STOCKER_NAV_ITEMS}>
      {children}
    </RoleLayoutShell>
  );
}
