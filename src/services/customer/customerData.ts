import "server-only";
import bcrypt from "bcryptjs";
import { db } from "@/prisma/db";
import { auth } from "@/auth";
import { and, or } from "@prisma/orm-postgres/orm-client";
import { PersonalData } from "@/lib/validations/customer/profile/personalData";
import { notifyPersonalDataChange } from "@/services/emails/notifyUsers";
import { notifyPasswordChange } from "@/services/emails/notifyUsers";

export async function getCustomerDataService() {
  const session = await auth();
  if (!session?.user.email) return null;
  const user = await db.orm.public.users
    .where({ id: Number(session.user.id) })
    .select("name", "email", "phone")
    .first();
  return user;
}

export async function updatePersonalDataService(data: PersonalData) {
  const session = await auth();
  if (!session?.user.email) return null;

  const dbUser = await db.orm.public.users
    .where((u) =>
      and(
        u.id.neq(Number(session.user.id)),
        or(u.email.eq(data.email), u.phone.eq(data.phone)),
      ))
    .select("email", "phone")
    .first();

  if (dbUser) {
    const message =
      dbUser.email === data.email
        ? "Este email já está registado"
        : "Este telefone já está registado";

    return { data: null, success: false, message };
  }

  const user = await db.orm.public.users
    .where({ id: Number(session.user.id) })
    .select("name", "email", "phone", "updatedAt")
    .update({
      name: data.name,
      email: data.email,
      phone: data.phone,
    });

  if (user) {
    await notifyPersonalDataChange({
      customerName: user.name,
      customerEmail: user.email,
      changedAt: user.updatedAt.toString(),
    });
  }

  return { data: user, success: true, message: null };
}

export async function updatePasswordService(password: string) {
  const session = await auth();
  if (!session?.user.email) return null;

  const savedPassword = await db.orm.public.users
    .where({ id: Number(session.user.id) })
    .select("password")
    .first();

  if (savedPassword?.password) {
    const isSameAsOld = await bcrypt.compare(password, savedPassword.password);
    if (isSameAsOld)
      return {
        error: { password: "Escolha uma palavra-passe diferente da antiga." },
      };
  }
  const passwordHash = await bcrypt.hash(password, 12);

  const user = await db.orm.public.users
    .where({ id: Number(session.user.id) })
    .select("name", "email", "updatedAt")
    .update({ password: passwordHash });
  if (user) {
    await notifyPasswordChange({
      name: user.name,
      email: user.email,
      changedAt: user.updatedAt.toString(),
    });
  }
}
