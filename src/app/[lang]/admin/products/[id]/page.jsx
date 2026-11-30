import ProductDetail from "@/components/custom/feature/product/ProductDetail";

export default async function AdminProductDetailPage({ params }) {
  const { id } = await params;

  return (
    <ProductDetail
      productId={id}
      basePath="/admin/products"
      isAdmin={true}
    />
  );
}
