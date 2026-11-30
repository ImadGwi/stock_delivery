import ProductForm from "@/components/custom/feature/product/ProductForm";
import { Suspense } from "react";

export default async function AdminProductFormPage({ searchParams }) {
  const { productId } = await searchParams;

  return (
    <Suspense fallback={null}>
      <ProductForm
        productId={productId}
        basePath="/admin/products"
        isAdmin={true}
      />
    </Suspense>
  );
}
