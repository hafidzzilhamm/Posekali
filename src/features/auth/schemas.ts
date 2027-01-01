import { z } from "zod";

const email = z.string().trim().toLowerCase().max(254).pipe(z.email("Enter an email address like name@example.com."));
const newPassword = z
  .string()
  .min(8, "Use at least 8 characters.")
  // bcrypt, which Supabase uses, ignores everything after 72 bytes.
  .refine((value) => new TextEncoder().encode(value).length <= 72, "Use a shorter password.");
const name = z.string().trim().min(1, "Enter your name.").max(60, "Use 60 characters or fewer.");

export const loginSchema = z.object({ email, password: z.string().min(1, "Enter your password.").max(200) });
export const registerSchema = z.object({ name, email, password: newPassword });
export const emailSchema = z.object({ email });
export const passwordSchema = z.object({ password: newPassword });
export const profileSchema = z.object({ name });
