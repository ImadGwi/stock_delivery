import request from "@/lib/api/api";
import { openInNewTab } from "@/lib/helper";

const INVOICES_ENDPOINT = "/api/invoices";

/**
 * Fetches a paginated list of invoices.
 */
export async function getInvoices(params = {}) {
  const { data } = await request.get(INVOICES_ENDPOINT, { params });
  return data;
}

/**
 * Fetches a single invoice by id.
 */
export async function getInvoice(invoiceId) {
  const { data } = await request.get(`${INVOICES_ENDPOINT}/${invoiceId}`);
  return data;
}

/**
 * Creates a new invoice.
 */
export async function createInvoice(payload) {
  const { data } = await request.post(INVOICES_ENDPOINT, payload);
  return data;
}

/**
 * Updates an existing invoice.
 */
export async function updateInvoice(invoiceId, payload) {
  const { data } = await request.put(`${INVOICES_ENDPOINT}/${invoiceId}`, payload);
  return data;
}

/**
 * Deletes an invoice.
 */
export async function deleteInvoice(invoiceId) {
  const { data } = await request.delete(`${INVOICES_ENDPOINT}/${invoiceId}`);
  return data;
}

/**
 * Returns the PDF URL for a given invoice id and opens it in a new tab.
 * Placeholder URL — update path when backend PDF route is finalized.
 */
export function openInvoicePdf(invoiceId) {
  if (invoiceId === null || invoiceId === undefined) return;
  openInNewTab(`/api/invoices/${encodeURIComponent(String(invoiceId))}/pdf`);
}
