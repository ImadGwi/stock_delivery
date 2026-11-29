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
