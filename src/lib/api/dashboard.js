import request from "@/lib/api/api";
import { DASHBOARD_PERIODS } from "../enums";

const DASHBOARD_ENDPOINT = "/api/dashboard";

export const DEFAULT_DASHBOARD_PERIOD = "7d";



/**
 * Ensures period is always a valid non-null DASHBOARD_PERIODS value.
 */
export function normalizePeriod(period) {
  return DASHBOARD_PERIODS.includes(period) ? period : DEFAULT_DASHBOARD_PERIOD;
}

/**
 * Fetches total buy price, total sell price, and revenue for the given period (admin only).
 */
export async function getDashboardRevenue(period = DEFAULT_DASHBOARD_PERIOD) {
  const { data } = await request.get(`${DASHBOARD_ENDPOINT}/revenue`, {
    params: { period: normalizePeriod(period),t: Date.now() },
  });
  return data;
}

/**
 * Fetches daily selled quantity for the last 30 days (admin & stocker).
 */
export async function getDashboardSelledQuantity() {
  const { data } = await request.get(`${DASHBOARD_ENDPOINT}/selled-quantity`);
  return data;
}

/**
 * Fetches top 5 selled products for the given period (admin & stocker).
 */
export async function getDashboardTopProducts(period = DEFAULT_DASHBOARD_PERIOD) {
  const { data } = await request.get(`${DASHBOARD_ENDPOINT}/top-products`, {
    params: { period: normalizePeriod(period) },
  });
  return data;
}

/**
 * Fetches top 5 customers ranked by "quantity" or "price" for the given period.
 */
export async function getDashboardTopCustomers(
  period = DEFAULT_DASHBOARD_PERIOD,
  by = "quantity"
) {
  const metric = by === "price" ? "price" : "quantity";
  const { data } = await request.get(`${DASHBOARD_ENDPOINT}/top-customers`, {
    params: { period: normalizePeriod(period), by: metric },
  });
  return data;
}

/**
 * Fetches products with low remaining stock (admin & stocker).
 */
export async function getDashboardLowStock() {
  const { data } = await request.get(`${DASHBOARD_ENDPOINT}/low-stock`);
  return data;
}

/**
 * Fetches sales & revenue time-series trend for the given period (admin only).
 */
export async function getDashboardSalesTrend(period = DEFAULT_DASHBOARD_PERIOD) {
  const { data } = await request.get(`${DASHBOARD_ENDPOINT}/sales-trend`, {
    params: { period: normalizePeriod(period) },
  });
  return data;
}

/**
 * Fetches authenticated customer's spending & purchase summary for the given period.
 */
export async function getCustomerDashboardSummary(
  period = DEFAULT_DASHBOARD_PERIOD
) {
  const { data } = await request.get(`${DASHBOARD_ENDPOINT}/customer/summary`, {
    params: { period: normalizePeriod(period) },
  });
  return data;
}

/**
 * Fetches authenticated customer's most purchased products for the given period.
 */
export async function getCustomerDashboardTopProducts(
  period = DEFAULT_DASHBOARD_PERIOD
) {
  const { data } = await request.get(
    `${DASHBOARD_ENDPOINT}/customer/top-products`,
    { params: { period: normalizePeriod(period) } }
  );
  return data;
}
