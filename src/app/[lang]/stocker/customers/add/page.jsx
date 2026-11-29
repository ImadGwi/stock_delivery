import CustomerFormPlaceholder from "@/components/custom/feature/customer/CustomerFormPlaceholder";

export default async function StockerCustomerFormPage({ searchParams }) {
  const { customerId } = await searchParams;

  return <CustomerFormPlaceholder customerId={customerId} />;
}
