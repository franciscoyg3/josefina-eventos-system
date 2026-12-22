"use server";

import { z } from "zod";
import { RegisterSchema, RegisterData } from "@/lib/validations/auth/register";
import type { RegisterResult } from "@/services/auth/register";
import { createCustomerService } from "@/services/auth/register";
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

export async function LoginAction (data: { email: string; password: string }) {
  try {
    await signIn("credentials", { ...data, redirectTo: "/customer/calendar" });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Email ou palavra-passe incorretos" };
    }
    throw error;
  }
}

export async function GoogleSignIn () {
  await signIn("google", { redirectTo: "/customer/calendar" });
}

export async function LogoutAction () {
  await signOut({ redirectTo: "/login" });
}