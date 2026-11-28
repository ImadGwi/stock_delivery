import ProductList from "@/components/custom/feature/product/ProductList";

export default function StockerProductsPage() {
  return (
    <ProductList basePath="/stocker/products" storageKey="stocker-products-page" />
  );
}
