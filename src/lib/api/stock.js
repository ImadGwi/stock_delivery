import request from "@/lib/api/api";
import { adjustCachedProductQuantity } from "@/lib/api/product";

const STOCK_ENDPOINT = "/api/stock";

/**
 * Duration (in hours) after creation during which a stock addition can be deleted.
 */
export const STOCK_DELETE_WINDOW_HOURS = 36;

/**
 * Returns true if the stock entry is still within the 36-hour removal window.
 */
export function canDeleteStockEntry(createdAt) {
  if (!createdAt) return false;
  const createdMs = new Date(createdAt).getTime();
  if (Number.isNaN(createdMs)) return false;
  const deadlineMs = createdMs + STOCK_DELETE_WINDOW_HOURS * 60 * 60 * 1000;
  return Date.now() <= deadlineMs;
}

/**
 * Adds quantities to one or more products.
 * Payload: Array<{ productId: string | number, addedQuantity: number }>
 */
export async function addStock(items) {
  const { data } = await request.post(STOCK_ENDPOINT, items);
  const created = Array.isArray(data)
    ? data
    : data?.items ?? data?.data ?? items;

  if (Array.isArray(created)) {
    for (const item of created) {
      adjustCachedProductQuantity(item?.productId, Number(item?.addedQuantity) || 0);
    }
  }
  return data;
}

/**
 * Removes a stock addition entry (allowed within STOCK_DELETE_WINDOW_HOURS)
 * and subtracts its addedQuantity from the cached product.
 */
export async function deleteStock(stockId, productId, addedQuantity) {
  const { data } = await request.delete(`${STOCK_ENDPOINT}/${stockId}`);
  if (productId !== undefined && addedQuantity !== undefined) {
    adjustCachedProductQuantity(productId, -(Number(addedQuantity) || 0));
  }
  return data;
}
