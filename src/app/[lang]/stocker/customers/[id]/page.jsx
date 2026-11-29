import CustomerDetailPlaceholder from "@/components/custom/feature/customer/CustomerDetailPlaceholder";

export default async function StockerCustomerDetailPage({ params }) {
  const { id } = await params;

  return <CustomerDetailPlaceholder customerId={id} />;
}
