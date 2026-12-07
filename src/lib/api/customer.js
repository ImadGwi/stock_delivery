import request from "@/lib/api/api";

const CUSTOMERS_ENDPOINT = "/api/customers";
export const DEFAULT_CUSTOMER_CREDIT_LIMIT = 200000;

/**
 * Fetches a paginated list of customers.
 * Note: list pages use LinkedPagination, this helper is for other callers.
 */
export async function getCustomers(params = {}) {
  const { data } = await request.get(CUSTOMERS_ENDPOINT, { params });
  return data;
}

/**
 * Fetches a single customer by id.
 */
export async function getCustomer(customerId) {
  const { data } = await request.get(`${CUSTOMERS_ENDPOINT}/${customerId}`);
  return data;
}

/**
 * Creates a new customer.
 */
export async function createCustomer(payload) {
  const { data } = await request.post(CUSTOMERS_ENDPOINT, payload);
  return data;
}

/**
 * Updates an existing customer.
 */
export async function updateCustomer(customerId, payload) {
  const { data } = await request.put(`${CUSTOMERS_ENDPOINT}/${customerId}`, payload);
  return data;
}

/**
 * Deletes a customer.
 */
export async function deleteCustomer(customerId) {
  const { data } = await request.delete(`${CUSTOMERS_ENDPOINT}/${customerId}`);
  return data;
}
