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
 * Fetches a single invoice by internal id.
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
 * Updates an existing invoice by internal id.
 */
export async function updateInvoice(invoiceId, payload) {
  const { data } = await request.put(`${INVOICES_ENDPOINT}/${invoiceId}`, payload);
  return data;
}

/**
 * Marks an unpaid invoice as paid.
 */
export async function markInvoicePaid(invoiceId) {
  const { data } = await request.patch(`${INVOICES_ENDPOINT}/${invoiceId}/pay`);
  return data;
}

/**
 * Deletes an invoice by internal id.
 */
export async function deleteInvoice(invoiceId) {
  const { data } = await request.delete(`${INVOICES_ENDPOINT}/${invoiceId}`);
  return data;
}

/**
 * Opens the public PDF URL for a given invoice publicId in a new tab.
 * Handles special characters like "-".
 */
export function openInvoicePdf(publicId) {
  if (publicId === null || publicId === undefined || String(publicId).trim() === "") {
    return;
  }
  openInNewTab(`/apis/pdf/invoice/${encodeURIComponent(String(publicId).trim())}`);
}

/**
 * Opens the unpaid invoices PDF (admin & stocker only), optionally filtered by deliveryCompanyId.
 */
export function openUnpaidInvoicesPdf(deliveryCompanyId = null) {
  const query = deliveryCompanyId
    ? `?deliveryCompanyId=${encodeURIComponent(String(deliveryCompanyId))}`
    : "";
  openInNewTab(`/apis/pdf/invoices/unpaid${query}`);
}
