import { z } from "zod";

export const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana",
  "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
  "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana",
  "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal", "Andaman and Nicobar Islands", "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry",
] as const;

export const shippingSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Enter your full name.")
    .max(80, "Name is too long.")
    .regex(/^[\p{L}][\p{L}\s.'-]*$/u, "Name can only contain letters, spaces and . ' -"),
  email: z.string().trim().min(1, "Enter your email address.").email("Enter a valid email address."),
  phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/[\s-]/g, "").replace(/^(\+91|0)/, ""))
    .refine((v) => /^[6-9]\d{9}$/.test(v), "Enter a valid 10-digit Indian mobile number."),
  address: z.string().trim().min(8, "Enter your full street address.").max(200, "Address is too long."),
  city: z.string().trim().min(2, "Enter your city.").max(60, "City name is too long."),
  state: z.string().refine((v) => (INDIAN_STATES as readonly string[]).includes(v), "Select your state."),
  pinCode: z.string().trim().regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit PIN code."),
});

export type ShippingFormValues = z.input<typeof shippingSchema>;
export type ShippingErrors = Partial<Record<keyof ShippingFormValues, string>>;

export function validateShipping(values: ShippingFormValues):
  | { success: true; data: z.output<typeof shippingSchema> }
  | { success: false; errors: ShippingErrors } {
  const result = shippingSchema.safeParse(values);
  if (result.success) return { success: true, data: result.data };
  const errors: ShippingErrors = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0] as keyof ShippingFormValues | undefined;
    if (key && !errors[key]) errors[key] = issue.message;
  }
  return { success: false, errors };
}

export const emailSchema = z.string().trim().min(1, "Enter your email address.").email("Enter a valid email address.");
