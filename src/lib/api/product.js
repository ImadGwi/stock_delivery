import request from "@/lib/api/api";
import { CLIENT_CACHE_TTL_MS } from "@/lib/helper";

const PRODUCTS_ENDPOINT = "/api/products";
// Placeholder upload endpoint — will be changed later
const PRODUCT_IMAGE_UPLOAD_ENDPOINT = "/api/products/upload-image";

let allProductsCache = null;
let allProductsCacheAt = 0;
let allProductsInFlight = null;

/**
 * Invalidates the client-side cache for getAllProducts().
 */
export function invalidateProductsCache() {
  allProductsCache = null;
  allProductsCacheAt = 0;
  allProductsInFlight = null;
}

/**
 * Updates a product's cached quantity in place by changedQuantity (+ to add, - to subtract).
 */
export function adjustCachedProductQuantity(productId, changedQuantity) {
  if (!allProductsCache || productId === null || productId === undefined) return;
  const delta = Number(changedQuantity) || 0;
  if (delta === 0) return;

  const list = Array.isArray(allProductsCache)
    ? allProductsCache
    : allProductsCache?.products ??
    allProductsCache?.items;

  if (!Array.isArray(list)) return;

  const target = list.find(
    (p) => String(p?.id ?? p?.productId) === String(productId)
  );
  if (target) {
    target.quantity = Math.max(0, (Number(target.quantity) || 0) + delta);
  }
}

/**
 * Fetches all products (limit=-1) with a 10-minute client-side cache.
 */
export async function getAllProducts() {
  const now = Date.now();
  if (allProductsCache && now - allProductsCacheAt < CLIENT_CACHE_TTL_MS) {
    return allProductsCache;
  }

  if (allProductsInFlight) {
    return allProductsInFlight;
  }

  allProductsInFlight = request
    .get(PRODUCTS_ENDPOINT, { params: { limit: -1, t: Date.now() } })
    .then(({ data }) => {
      allProductsCache = data;
      allProductsCacheAt = Date.now();
      return data;
    })
    .finally(() => {
      allProductsInFlight = null;
    });

  return allProductsInFlight;
}

/**
 * Available history intervals (in months). Easily extended or changed later.
 */
export const PRODUCT_HISTORY_PERIODS = [6, 12, 24, 36];

/**
 * Fetches a paginated list of products.
 * Note: list pages use LinkedPagination, this helper is for other callers.
 */
export async function getProducts(params = {}) {
  const { data } = await request.get(PRODUCTS_ENDPOINT, { params });
  return data;
}

/**
 * Fetches a single product by id.
 */
export async function getProduct(productId) {
  const { data } = await request.get(`${PRODUCTS_ENDPOINT}/${productId}`);
  return data;
}

/**
 * Creates a new product.
 */
export async function createProduct(payload) {
  const { data } = await request.post(PRODUCTS_ENDPOINT, payload);
  invalidateProductsCache();
  return data;
}

/**
 * Updates an existing product.
 */
export async function updateProduct(productId, payload) {
  const { data } = await request.put(`${PRODUCTS_ENDPOINT}/${productId}`, payload);
  invalidateProductsCache();
  return data;
}

/**
 * Deletes a product.
 */
export async function deleteProduct(productId) {
  const { data } = await request.delete(`${PRODUCTS_ENDPOINT}/${productId}`);
  invalidateProductsCache();
  return data;
}

/**
 * Uploads a product image file from the local device.
 * Returns { ..., imageUrl: "https://..." }.
 */
export async function uploadProductImage(file) {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await request.post(PRODUCT_IMAGE_UPLOAD_ENDPOINT, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

/**
 * Fetches product stock quantity history for the given period (in months).
 */
export async function getProductQuantityHistory(productId, period = 6) {
  const { data } = await request.get(
    `${PRODUCTS_ENDPOINT}/${productId}/quantity-history`,
    { params: { period } }
  );
  const history = Array.isArray(data)
    ? data
    : data?.history ?? data?.items ?? data?.data ?? [];
  return { productId, period, history };
}

/**
 * Fetches product price history ("buy" or "sell") for the given period (in months).
 * No API-level cache — caching is handled per-component if needed.
 */
export async function getProductPriceHistory(
  productId,
  period = 6,
  type = "sell"
) {
  const priceType = type === "buy" ? "buy" : "sell";
  const { data } = await request.get(
    `${PRODUCTS_ENDPOINT}/${productId}/price-history`,
    { params: { period, type: priceType } }
  );
  const history = Array.isArray(data)
    ? data
    : data?.history ?? data?.items ?? data?.data ?? [];
  return { productId, period, type: priceType, history };
}
