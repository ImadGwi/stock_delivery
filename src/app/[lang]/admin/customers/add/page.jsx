import CustomerForm from "@/components/custom/feature/customer/CustomerForm";
import { Suspense } from "react";

export default async function AdminCustomerFormPage({ searchParams }) {
  const { customerId } = await searchParams;

  return (
    <Suspense fallback={null}>
      <CustomerForm
        customerId={customerId}
        basePath="/admin/customers"
        isAdmin={true}
      />
    </Suspense>
  );
}
