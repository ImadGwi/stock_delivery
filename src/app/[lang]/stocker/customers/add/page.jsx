import CustomerForm from "@/components/custom/feature/customer/CustomerForm";

export default async function StockerCustomerFormPage({ searchParams }) {
  const { customerId } = await searchParams;

  return (
    <CustomerForm
      customerId={customerId}
      basePath="/stocker/customers"
    />
  );
}
