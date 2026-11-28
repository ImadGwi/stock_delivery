import ProductDetailPlaceholder from "@/components/custom/feature/product/ProductDetailPlaceholder";

export default async function AdminProductDetailPage({ params }) {
  const { id } = await params;

  return <ProductDetailPlaceholder productId={id} />;
}
