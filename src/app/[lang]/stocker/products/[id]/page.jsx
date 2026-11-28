import ProductDetailPlaceholder from "@/components/custom/feature/product/ProductDetailPlaceholder";

export default async function StockerProductDetailPage({ params }) {
  const { id } = await params;

  return <ProductDetailPlaceholder productId={id} />;
}
