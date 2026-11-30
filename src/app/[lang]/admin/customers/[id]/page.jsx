import CustomerDetail from "@/components/custom/feature/customer/CustomerDetail";

export default async function AdminCustomerDetailPage({ params }) {
  const { id } = await params;

  return (
    <CustomerDetail
      customerId={id}
      basePath="/admin/customers"
      isAdmin={true}
    />
  );
}
