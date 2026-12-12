import StockPage from "@/components/custom/feature/stock/StockPage";

export default function AdminStockPage() {
  return <StockPage storageKey="admin-stock-page" isAdmin={true} />;
}
