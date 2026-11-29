import CustomerList from "@/components/custom/feature/customer/CustomerList";

export default function AdminCustomersPage() {
  return (
    <CustomerList
      basePath="/admin/customers"
      storageKey="admin-customers-page"
      isAdmin={true}
    />
  );
}
