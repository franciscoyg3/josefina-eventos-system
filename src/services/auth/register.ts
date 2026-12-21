import { db } from "@/prisma/db";
import bcrypt from "bcryptjs";
import "server-only";
import { notifyWelcome } from "@/services/emails/notifyUsers";

export type FieldErrors = Partial<
  Record<"name" | "email" | "phone" | "password" | "confirmPassword", string[]>
>;

export type RegisterResult =
  | { success: string; error?: undefined }
  | { error: FieldErrors; success?: undefined };

export async function createCustomerService({
  name,
  email,
  phone,
  password,
}: {
  name: string,
  email: string,
  phone: string,
  password: string,
}) {

    const usedEmail = await db.orm.public.users
      .whereUnique({ email })
      .first();
    const usedPhone = await db.orm.public.users
      .whereUnique({ phone })
      .first();
    if (usedEmail)
      return { error: { email: ["Este email já está registado"] } };
    if (usedPhone)
      return { error: { phone: ["Este telefone já está registado"] } };

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await db.orm.public.users.create({
        name: name,
        email: email,
        phone: phone,
        password: passwordHash,
        role: "customer",
    });

    await notifyWelcome({ name: user.name, email: user.email }) 
}