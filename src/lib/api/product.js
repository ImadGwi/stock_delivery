import request from "@/lib/api/api";

const PRODUCTS_ENDPOINT = "/api/products";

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
  return data;
}

/**
 * Updates an existing product.
 */
export async function updateProduct(productId, payload) {
  const { data } = await request.put(`${PRODUCTS_ENDPOINT}/${productId}`, payload);
  return data;
}

/**
 * Deletes a product.
 */
export async function deleteProduct(productId) {
  const { data } = await request.delete(`${PRODUCTS_ENDPOINT}/${productId}`);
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
 * Fetches product buyPrice & sellPrice history for the given period (in months).
 */
export async function getProductPriceHistory(productId, period = 6) {
  const { data } = await request.get(
    `${PRODUCTS_ENDPOINT}/${productId}/price-history`,
    { params: { period } }
  );
  const history = Array.isArray(data)
    ? data
    : data?.history ?? data?.items ?? data?.data ?? [];
  return { productId, period, history };
}
