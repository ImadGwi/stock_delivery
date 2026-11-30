import ProductDetail from "@/components/custom/feature/product/ProductDetail";

export default async function StockerProductDetailPage({ params }) {
  const { id } = await params;

  return (
    <ProductDetail
      productId={id}
      basePath="/stocker/products"
      isAdmin={false}
    />
  );
}
