import ProductFormPlaceholder from "@/components/custom/feature/product/ProductFormPlaceholder";

export default async function AdminProductFormPage({ searchParams }) {
  const { productId } = await searchParams;

  return <ProductFormPlaceholder productId={productId} />;
}
