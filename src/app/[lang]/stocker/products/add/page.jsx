import ProductFormPlaceholder from "@/components/custom/feature/product/ProductFormPlaceholder";

export default async function StockerProductFormPage({ searchParams }) {
  const { productId } = await searchParams;

  return <ProductFormPlaceholder productId={productId} />;
}
