import CustomerForm from "@/components/custom/feature/customer/CustomerForm";
import { Suspense } from "react";

export default async function StockerCustomerFormPage({ searchParams }) {
  const { customerId } = await searchParams;

  return (
    <Suspense fallback={null}>
      <CustomerForm
        customerId={customerId}
        basePath="/stocker/customers"
      />
    </Suspense>
  );
}
