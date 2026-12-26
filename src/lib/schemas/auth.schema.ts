import { z } from "zod";

export const loginFormSchema = z.object({
  email: z.string().email("Enter a valid email address").trim().toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export const signupFormSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters").max(100).trim(),
  email: z.string().email("Enter a valid email address").trim().toLowerCase(),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const accountFormSchema = z.object({
  entityName: z.string().min(2, "Entity name is required").max(120).trim(),
  bankName: z.string().min(2, "Bank name is required").max(80).trim(),
  senderDomain: z.string().min(3, "Sender domain is required").trim().toLowerCase(),
  accountMask: z.string().min(4, "Account mask is required (e.g. *1234)").max(20).trim(),
  openingBalance: z.coerce.number().nonnegative("Opening balance must be 0 or greater"),
  liquidityFloor: z.coerce.number().nonnegative("Liquidity floor must be 0 or greater"),
  largeOutgoingThreshold: z.coerce
    .number()
    .nonnegative("Large outgoing threshold must be 0 or greater"),
});
