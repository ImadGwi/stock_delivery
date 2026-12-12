import request from "@/lib/api/api";
import { CLIENT_CACHE_TTL_MS } from "@/lib/helper";

const CUSTOMERS_ENDPOINT = "/api/customers";
export const DEFAULT_CUSTOMER_CREDIT_LIMIT = 200000;

let allCustomersCache = null;
let allCustomersCacheAt = 0;
let allCustomersInFlight = null;

/**
 * Invalidates the client-side cache for getAllCustomers().
 */
export function invalidateCustomersCache() {
  allCustomersCache = null;
  allCustomersCacheAt = 0;
  allCustomersInFlight = null;
}

/**
 * Fetches all customers (limit=-1) with a 10-minute client-side cache.
 */
export async function getAllCustomers() {
  const now = Date.now();
  if (allCustomersCache && now - allCustomersCacheAt < CLIENT_CACHE_TTL_MS) {
    return allCustomersCache;
  }

  if (allCustomersInFlight) {
    return allCustomersInFlight;
  }

  allCustomersInFlight = request
    .get(CUSTOMERS_ENDPOINT, { params: { limit: -1 } })
    .then(({ data }) => {
      allCustomersCache = data;
      allCustomersCacheAt = Date.now();
      return data;
    })
    .finally(() => {
      allCustomersInFlight = null;
    });

  return allCustomersInFlight;
}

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
  invalidateCustomersCache();
  return data;
}

/**
 * Updates an existing customer.
 */
export async function updateCustomer(customerId, payload) {
  const { data } = await request.put(`${CUSTOMERS_ENDPOINT}/${customerId}`, payload);
  invalidateCustomersCache();
  return data;
}

/**
 * Deletes a customer.
 */
export async function deleteCustomer(customerId) {
  const { data } = await request.delete(`${CUSTOMERS_ENDPOINT}/${customerId}`);
  invalidateCustomersCache();
  return data;
}
