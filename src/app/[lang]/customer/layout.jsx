import RoleLayoutShell from "@/components/custom/shared/RoleLayoutShell";
import { EUserRole } from "@/lib/api/enums";

const CUSTOMER_NAV_ITEMS = [
  { labelKey: "dashboard", route: "/customer/dashboard", icon: "LayoutDashboard" },
  { labelKey: "products", route: "/customer/products", icon: "Package" },
  { labelKey: "orders", route: "/customer/orders", icon: "ShoppingCart" },
  { labelKey: "invoices", route: "/customer/invoices", icon: "FileText" },
];

export default function CustomerLayout({ children }) {
  return (
    <RoleLayoutShell role={EUserRole.CUSTOMER} navItems={CUSTOMER_NAV_ITEMS}>
      {children}
    </RoleLayoutShell>
  );
}
