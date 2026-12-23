import RoleLayoutShell from "@/components/custom/shared/RoleLayoutShell";
import { EUserRole } from "@/lib/enums";

const STOCKER_NAV_ITEMS = [
  { labelKey: "dashboard", route: "/stocker/dashboard", icon: "LayoutDashboard" },
  { labelKey: "invoices", route: "/stocker/invoices", icon: "FileText" },
  { labelKey: "stock", route: "/stocker/stock", icon: "Boxes" },
  { labelKey: "products", route: "/stocker/products", icon: "Package" },
  { labelKey: "deliveryCompanies", route: "/stocker/delivery-companies", icon: "Truck" },
];

export default function StockerLayout({ children }) {
  return (
    <RoleLayoutShell role={EUserRole.STOCKER} navItems={STOCKER_NAV_ITEMS}>
      {children}
    </RoleLayoutShell>
  );
}
