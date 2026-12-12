import CustomerForm from "@/components/custom/feature/customer/CustomerForm";
import { Suspense } from "react";

async function CustomerFormLoader({ searchParams }) {
  const { customerId } = await searchParams;

  return (
    <CustomerForm
      customerId={customerId}
      basePath="/admin/customers"
      isAdmin={true}
    />
  );
}

export default function AdminCustomerFormPage({ searchParams }) {
  return (
    <Suspense fallback={null}>
      <CustomerFormLoader searchParams={searchParams} />
    </Suspense>
  );
}