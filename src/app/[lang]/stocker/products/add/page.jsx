import ProductForm from "@/components/custom/feature/product/ProductForm";
import { Suspense } from "react";

export default async function StockerProductFormPage({ searchParams }) {
  const { productId } = await searchParams;

  return (
    <Suspense fallback={null}>
      <ProductForm
        productId={productId}
        basePath="/stocker/products"
        isAdmin={false}
      />
    </Suspense>
  );
}
