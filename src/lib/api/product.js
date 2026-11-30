import request from "@/lib/api/api";

const PRODUCTS_ENDPOINT = "/api/products";

/**
 * Mock product list for local development/testing.
 * Product attributes: id, createdAt, updatedAt, productName, sellPrice, buyPrice, quantity, selledQuantity.
 */
export const MOCK_PRODUCTS = [
  {
    id: "PROD-0001",
    productName: "Lait Candia Silhouette 1L",
    sellPrice: 140,
    buyPrice: 115,
    quantity: 150,
    selledQuantity: 420,
    createdAt: "2026-01-15T08:30:00.000Z",
    updatedAt: "2026-11-20T10:15:00.000Z",
  },
  {
    id: "PROD-0002",
    productName: "Huile de Table Elio 5L",
    sellPrice: 650,
    buyPrice: 580,
    quantity: 45,
    selledQuantity: 180,
    createdAt: "2026-02-01T09:00:00.000Z",
    updatedAt: "2026-11-18T14:40:00.000Z",
  },
  {
    id: "PROD-0003",
    productName: "Farine Extra Mama 1kg",
    sellPrice: 65,
    buyPrice: 50,
    quantity: 320,
    selledQuantity: 890,
    createdAt: "2026-02-20T11:20:00.000Z",
    updatedAt: "2026-11-22T16:00:00.000Z",
  },
  {
    id: "PROD-0004",
    productName: "Sucre Blanc Raffiné 1kg",
    sellPrice: 95,
    buyPrice: 80,
    quantity: 210,
    selledQuantity: 640,
    createdAt: "2026-03-05T14:10:00.000Z",
    updatedAt: "2026-11-19T09:30:00.000Z",
  },
  {
    id: "PROD-0005",
    productName: "Pâtes Spaghetti Sim 500g",
    sellPrice: 85,
    buyPrice: 68,
    quantity: 500,
    selledQuantity: 1250,
    createdAt: "2026-03-18T10:00:00.000Z",
    updatedAt: "2026-11-25T11:20:00.000Z",
  },
  {
    id: "PROD-0006",
    productName: "Café Moulu Bonal 250g",
    sellPrice: 240,
    buyPrice: 200,
    quantity: 90,
    selledQuantity: 310,
    createdAt: "2026-04-10T08:45:00.000Z",
    updatedAt: "2026-11-15T13:10:00.000Z",
  },
  {
    id: "PROD-0007",
    productName: "Concentré de Tomate Amor Benamor 800g",
    sellPrice: 260,
    buyPrice: 220,
    quantity: 110,
    selledQuantity: 430,
    createdAt: "2026-05-02T13:30:00.000Z",
    updatedAt: "2026-11-23T15:45:00.000Z",
  },
  {
    id: "PROD-0008",
    productName: "Eau Minérale Lalla Khedidja 1.5L",
    sellPrice: 40,
    buyPrice: 30,
    quantity: 450,
    selledQuantity: 1800,
    createdAt: "2026-06-12T09:15:00.000Z",
    updatedAt: "2026-11-26T10:00:00.000Z",
  },
  {
    id: "PROD-0009",
    productName: "Riz Basmati Mahmoud 1kg",
    sellPrice: 290,
    buyPrice: 240,
    quantity: 75,
    selledQuantity: 160,
    createdAt: "2026-07-04T15:00:00.000Z",
    updatedAt: "2026-11-17T12:30:00.000Z",
  },
  {
    id: "PROD-0010",
    productName: "Fromage Fondu Berbère 24 portions",
    sellPrice: 340,
    buyPrice: 285,
    quantity: 130,
    selledQuantity: 520,
    createdAt: "2026-08-22T11:40:00.000Z",
    updatedAt: "2026-11-24T16:15:00.000Z",
  },
];

/**
 * Fetches a paginated list of products.
 * Note: list pages use LinkedPagination, this helper is for other callers.
 */
export async function getProducts(params = {}) {
  try {
    const { data } = await request.get(PRODUCTS_ENDPOINT, { params });
    return data;
  } catch {
    return { products: MOCK_PRODUCTS, total: MOCK_PRODUCTS.length };
  }
}

/**
 * Fetches a single product by id.
 */
export async function getProduct(productId) {
  const mock = MOCK_PRODUCTS.find((p) => p.id === productId) || MOCK_PRODUCTS[0];
  return mock;
  // const { data } = await request.get(`${PRODUCTS_ENDPOINT}/${productId}`);
  // return data;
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
