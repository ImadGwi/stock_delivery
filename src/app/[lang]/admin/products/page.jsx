import ProductList from "@/components/custom/feature/product/ProductList";

export default function AdminProductsPage() {
  return (
    <ProductList
      basePath="/admin/products"
      storageKey="admin-products-page"
      isAdmin
    />
  );
}
