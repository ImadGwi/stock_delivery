import { z } from "zod";
import { PHONE_REGEX } from "@/lib/helper";
import { DEFAULT_CUSTOMER_CREDIT_LIMIT } from "@/lib/api/customer";

const baseCustomerFields = {
  name: z.string().trim().min(1, "nameRequired"),
  phone: z
    .string()
    .trim()
    .optional()
    .or(z.literal(""))
    .refine((value) => !value || PHONE_REGEX.test(value), {
      message: "invalidPhone",
    }),
  location: z.string().trim().optional().or(z.literal("")),
  creditLimit: z.preprocess(
    (value) =>
      value === "" || value === null || value === undefined
        ? DEFAULT_CUSTOMER_CREDIT_LIMIT
        : Number(value),
    z
      .number({ invalid_type_error: "invalidCreditLimit" })
      .refine((value) => Number.isFinite(value) && value >= 0, {
        message: "invalidCreditLimit",
      })
  ),
};

export const customerCreateSchema = z.object({
  ...baseCustomerFields,
  username: z.string().trim().min(1, "usernameRequired"),
  password: z.string().min(1, "passwordRequired"),
});

export const customerUpdateSchema = z.object({
  ...baseCustomerFields,
  username: z.string().trim().optional().or(z.literal("")),
  password: z.string().optional().or(z.literal("")),
});

export function getCustomerSchema(isEdit = false) {
  return isEdit ? customerUpdateSchema : customerCreateSchema;
}

/* ──────────────── Product Schemas ──────────────── */

const baseProductFields = {
  productName: z.string().trim().min(1, "productNameRequired"),
  barCode: z.string().trim().min(1, "barCodeRequired"),
  sellPrice: z.preprocess(
    (value) => (value === "" || value === null || value === undefined ? NaN : Number(value)),
    z
      .number({ invalid_type_error: "invalidSellPrice" })
      .refine((val) => Number.isFinite(val) && val >= 0, {
        message: "invalidSellPrice",
      })
  ),
  buyPrice: z.preprocess(
    (value) => (value === "" || value === null || value === undefined ? NaN : Number(value)),
    z
      .number({ invalid_type_error: "invalidBuyPrice" })
      .refine((val) => Number.isFinite(val) && val >= 0, {
        message: "invalidBuyPrice",
      })
  ),
  quantity: z.preprocess(
    (value) => (value === "" || value === null || value === undefined ? NaN : Number(value)),
    z
      .number({ invalid_type_error: "invalidQuantity" })
      .refine((val) => Number.isInteger(val) && val >= 0, {
        message: "invalidQuantity",
      })
  ),
};

export const productCreateSchema = z.object({
  ...baseProductFields,
});

export const productUpdateSchema = z.object({
  ...baseProductFields,
  selledQuantity: z
    .preprocess(
      (value) =>
        value === "" || value === null || value === undefined ? 0 : Number(value),
      z.number({ invalid_type_error: "invalidSelledQuantity" }).refine(
        (val) => Number.isInteger(val) && val >= 0,
        {
          message: "invalidSelledQuantity",
        }
      )
    )
    .optional(),
});

export function getProductSchema(isEdit = false) {
  return isEdit ? productUpdateSchema : productCreateSchema;
}

/* ──────────────── Invoice Schemas ──────────────── */

export const invoiceItemSchema = z.object({
  productId: z.union([z.string().min(1), z.number()]),
  productName: z.string().optional(),
  quantity: z.preprocess(
    (value) => (value === "" || value === null || value === undefined ? NaN : Number(value)),
    z
      .number({ invalid_type_error: "invalidQuantity" })
      .refine((val) => Number.isInteger(val) && val > 0, {
        message: "invalidQuantity",
      })
  ),
  unitPrice: z.preprocess(
    (value) => (value === "" || value === null || value === undefined ? 0 : Number(value)),
    z.number().min(0)
  ),
});

export const invoiceSchema = z.object({
  name: z.string().trim().min(1, "nameRequired"),
  location: z.string().trim().min(1, "locationRequired"),
  phone: z
    .string()
    .trim()
    .min(1, "phoneRequired")
    .refine((value) => PHONE_REGEX.test(value), {
      message: "invalidPhone",
    }),
  deliveryCompanyId: z
    .preprocess(
      (value) =>
        value === "" || value === null || value === undefined
          ? null
          : Number(value),
      z.number().int().positive().nullable()
    )
    .optional(),
  items: z.array(invoiceItemSchema).min(1, "itemsRequired"),
});

/* ──────────────── Delivery Company Schema ──────────────── */

export const deliveryCompanySchema = z.object({
  name: z.string().trim().min(1, "nameRequired"),
});
