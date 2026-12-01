import request from "@/lib/api/api";
import { openInNewTab } from "@/lib/helper";

const INVOICES_ENDPOINT = "/api/invoices";

/**
 * Mock invoice list for local development/testing.
 * Note: id has no client-side validation (may be string or integer from server).
 * updateDeadline controls both edit and delete availability (now > updateDeadline => disabled).
 */
export const MOCK_INVOICES = [
  {
    id: "INV-0001",
    customerId: "CUST-0001",
    customerName: "SARL El Baraka",
    items: [
      {
        productId: "PROD-0001",
        productName: "Lait Candia Silhouette 1L",
        quantity: 10,
        unitPrice: 140,
      },
      {
        productId: "PROD-0003",
        productName: "Farine Extra Mama 1kg",
        quantity: 5,
        unitPrice: 65,
      },
    ],
    totalPrice: 1725,
    updateDeadline: "2026-12-31T23:59:59.000Z",
    createdAt: "2026-11-30T10:00:00.000Z",
  },
  {
    id: "INV-0002",
    customerId: "CUST-0002",
    customerName: "Superette Benali",
    items: [
      {
        productId: "PROD-0002",
        productName: "Huile de Table Elio 5L",
        quantity: 4,
        unitPrice: 650,
      },
    ],
    totalPrice: 2600,
    updateDeadline: "2026-12-31T23:59:59.000Z",
    createdAt: "2026-11-29T15:30:00.000Z",
  },
  {
    id: "INV-0003",
    customerId: "CUST-0004",
    customerName: "EURL Atlas Distribution",
    items: [
      {
        productId: "PROD-0005",
        productName: "Pâtes Spaghetti Sim 500g",
        quantity: 20,
        unitPrice: 85,
      },
      {
        productId: "PROD-0006",
        productName: "Café Moulu Bonal 250g",
        quantity: 6,
        unitPrice: 240,
      },
    ],
    totalPrice: 3140,
    updateDeadline: "2026-11-20T23:59:59.000Z",
    createdAt: "2026-11-15T09:20:00.000Z",
  },
];

/**
 * Fetches a paginated list of invoices.
 */
export async function getInvoices(params = {}) {
  try {
    const { data } = await request.get(INVOICES_ENDPOINT, { params });
    return data;
  } catch {
    return { items: MOCK_INVOICES, total: MOCK_INVOICES.length };
  }
}

/**
 * Fetches a single invoice by id.
 */
export async function getInvoice(invoiceId) {
  try {
    const { data } = await request.get(`${INVOICES_ENDPOINT}/${invoiceId}`);
    return data;
  } catch {
    return (
      MOCK_INVOICES.find((inv) => String(inv.id) === String(invoiceId)) ||
      MOCK_INVOICES[0]
    );
  }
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
