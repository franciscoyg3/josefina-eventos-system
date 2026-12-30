"use server";

import { z } from "zod";
import { RegisterSchema, RegisterData } from "@/lib/validations/auth/register";
import { EmailSchema, type InputData } from "@/lib/validations/auth/email";
import {
  ResetPasswordSchema,
  type ResetPasswordData,
} from "@/lib/validations/auth/resetPassword";
import {
  AcceptInviteSchema,
  AcceptInviteData,
} from "@/lib/validations/auth/acceptInvite";
import type { RegisterResult } from "@/services/auth/register";
import { createCustomerService } from "@/services/auth/register";
import {
  requestPasswordResetService,
  resetPasswordService,
} from "@/services/auth/resetPassword";
import { acceptAdminInviteService } from "@/services/admin/adminUsers";
import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";

export async function RegisterCustomerAction(
  formData: RegisterData,
): Promise<RegisterResult> {
  const parsed = RegisterSchema.safeParse(formData);
  if (!parsed.success) return { error: z.flattenError(parsed.error).fieldErrors };

  const { name, email, phone, password } = parsed.data;
  const result = await createCustomerService({ name, email, phone, password });
  if (result?.error) return { error: result.error };

  return { success: "Conta criada com sucesso!" };
}

const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;

function getPostLoginRedirect(bookingDate?: string | null) {
  if (bookingDate && DATE_KEY_RE.test(bookingDate)) {
    return `/customer/bookings/new?date=${bookingDate}`;
  }
  return "/customer/calendar";
}

export async function LoginAction(
  data: { email: string; password: string },
  bookingDate?: string | null,
) {
  try {
    await signIn("credentials", {
      ...data,
      redirectTo: getPostLoginRedirect(bookingDate),
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Email ou palavra-passe incorretos" };
    }
    throw error;
  }
}

export async function GoogleSignIn(bookingDate?: string | null) {
  await signIn("google", { redirectTo: getPostLoginRedirect(bookingDate) });
}

export async function LogoutAction () {
  await signOut({ redirectTo: "/login" });
}

export async function AcceptInviteAction(formData: AcceptInviteData) {
  const parsed = AcceptInviteSchema.safeParse(formData);
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  const result = await acceptAdminInviteService(parsed.data);
  if ("error" in result) {
    return { error: result.error };
  }

  return { success: "Conta ativada com sucesso!" };
}

export async function ForgotPasswordAction(formData: InputData) {
  const parsed = EmailSchema.safeParse(formData);
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  await requestPasswordResetService(parsed.data.email);
  return { success: true };
}

export async function ResetPasswordAction(formData: ResetPasswordData) {
  const parsed = ResetPasswordSchema.safeParse(formData);
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  const result = await resetPasswordService(parsed.data);
  if ("error" in result) {
    return { error: result.error };
  }

  return { success: "Palavra-passe redefinida com sucesso!" };
}