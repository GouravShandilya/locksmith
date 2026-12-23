import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().min(1, "Email is required").email("Enter a valid email"),
  password: z.string().min(6, "At least 6 characters"),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const buildingSchema = z.object({
  name: z.string().min(2, "Name is too short"),
  address: z.string().min(4, "Address is required"),
  city: z.string().min(2, "City is required"),
  managerId: z.string().optional(),
});
export type BuildingInput = z.infer<typeof buildingSchema>;

export const managerSchema = z.object({
  name: z.string().min(2, "Name is too short"),
  email: z.string().email("Enter a valid email"),
  phone: z.string().regex(/^[0-9+\-\s]{7,15}$/, "Enter a valid phone number"),
  buildingId: z.string().optional(),
});
export type ManagerInput = z.infer<typeof managerSchema>;

export const deviceSchema = z.object({
  label: z.string().min(2, "Label is required"),
  buildingId: z.string().min(1, "Pick a building"),
  protocol: z.enum(["mqtt", "ble", "serial"]),
  lockerCount: z.coerce.number().int().min(1, "At least 1").max(48, "At most 48"),
});
export type DeviceInput = z.infer<typeof deviceSchema>;

export const checkoutSchema = z.object({
  cardName: z.string().min(2, "Name on card is required"),
  cardNumber: z
    .string()
    .transform((v) => v.replace(/\s/g, ""))
    .pipe(z.string().regex(/^\d{16}$/, "Card number must be 16 digits")),
  expiry: z.string().regex(/^(0[1-9]|1[0-2])\/\d{2}$/, "Use MM/YY"),
  cvc: z.string().regex(/^\d{3,4}$/, "3 or 4 digits"),
});
export type CheckoutInput = z.input<typeof checkoutSchema>;
