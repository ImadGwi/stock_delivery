import request from "@/lib/api/api";

const PRODUCTS_ENDPOINT = "/api/products";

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
