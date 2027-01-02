import { z } from "zod";
import type { Message } from "@/i18n/translate";

const email = z.string().trim().toLowerCase().max(254).pipe(z.email("Enter an email address like name@example.com." satisfies Message));
const newPassword = z
  .string()
  .min(8, "Use at least 8 characters." satisfies Message)
  // bcrypt, which Supabase uses, ignores everything after 72 bytes.
  .refine((value) => new TextEncoder().encode(value).length <= 72, "Use a shorter password." satisfies Message);
const name = z.string().trim().min(1, "Enter your name." satisfies Message).max(60, "Use 60 characters or fewer." satisfies Message);

const currentPassword = z.string().min(1, "Enter your password." satisfies Message).max(200);

export const loginSchema = z.object({ email, password: currentPassword });
export const currentPasswordSchema = z.object({ password: currentPassword });
export const registerSchema = z.object({ name, email, password: newPassword });
export const emailSchema = z.object({ email });
export const passwordSchema = z.object({ password: newPassword });
export const profileSchema = z.object({ name });
