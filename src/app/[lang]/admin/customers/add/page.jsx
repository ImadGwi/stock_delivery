import CustomerForm from "@/components/custom/feature/customer/CustomerForm";

export default async function AdminCustomerFormPage({ searchParams }) {
  const { customerId } = await searchParams;

  return (
    <CustomerForm
      customerId={customerId}
      basePath="/admin/customers"
      isAdmin={true}
    />
  );
}
