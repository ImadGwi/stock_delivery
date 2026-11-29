import CustomerList from "@/components/custom/feature/customer/CustomerList";

export default function StockerCustomersPage() {
  return (
    <CustomerList
      basePath="/stocker/customers"
      storageKey="stocker-customers-page"
    />
  );
}
