import CustomerDetail from "@/components/custom/feature/customer/CustomerDetail";

export default async function StockerCustomerDetailPage({ params }) {
  const { id } = await params;

  return (
    <CustomerDetail
      customerId={id}
      basePath="/stocker/customers"
      isAdmin={false}
    />
  );
}
