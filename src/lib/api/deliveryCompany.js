import request from "@/lib/api/api";
import { CLIENT_CACHE_TTL_MS } from "@/lib/helper";

const DELIVERY_COMPANIES_ENDPOINT = "/api/delivery-companies";

let allCompaniesCache = null;
let allCompaniesCacheAt = 0;
let allCompaniesInFlight = null;

export function invalidateDeliveryCompaniesCache() {
  allCompaniesCache = null;
  allCompaniesCacheAt = 0;
  allCompaniesInFlight = null;
}

/**
 * Normalizes a delivery companies API response into an array.
 */
export function extractDeliveryCompanies(res) {
  if (Array.isArray(res)) return res;
  return res?.items ?? res?.data ?? res?.deliveryCompanies ?? [];
}

/**
 * Fetches all delivery companies.
 */
export async function getDeliveryCompanies(params = {}) {
  const { data } = await request.get(DELIVERY_COMPANIES_ENDPOINT, { params });
  return data;
}

/**
 * Fetches all delivery companies with a 10-minute client-side cache & in-flight deduplication.
 */
export async function getAllDeliveryCompanies() {
  const now = Date.now();
  if (allCompaniesCache && now - allCompaniesCacheAt < CLIENT_CACHE_TTL_MS) {
    return allCompaniesCache;
  }

  if (allCompaniesInFlight) {
    return allCompaniesInFlight;
  }

  allCompaniesInFlight = request
    .get(DELIVERY_COMPANIES_ENDPOINT)
    .then(({ data }) => {
      const list = extractDeliveryCompanies(data);
      allCompaniesCache = list;
      allCompaniesCacheAt = Date.now();
      return list;
    })
    .finally(() => {
      allCompaniesInFlight = null;
    });

  return allCompaniesInFlight;
}

/**
 * Creates a new delivery company ({ name }).
 */
export async function createDeliveryCompany(payload) {
  const { data } = await request.post(DELIVERY_COMPANIES_ENDPOINT, {
    name: payload.name,
  });
  invalidateDeliveryCompaniesCache();
  return data;
}

/**
 * Updates a delivery company name.
 */
export async function updateDeliveryCompany(id, payload) {
  const { data } = await request.put(`${DELIVERY_COMPANIES_ENDPOINT}/${id}`, {
    name: payload.name,
  });
  invalidateDeliveryCompaniesCache();
  return data;
}

/**
 * Deletes a delivery company by id.
 */
export async function deleteDeliveryCompany(id) {
  const { data } = await request.delete(`${DELIVERY_COMPANIES_ENDPOINT}/${id}`);
  invalidateDeliveryCompaniesCache();
  return data;
}
