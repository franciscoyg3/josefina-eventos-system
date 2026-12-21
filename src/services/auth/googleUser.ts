import "server-only";
import { db } from "@/prisma/db";
import { notifyWelcome } from "@/services/emails/notifyUsers";

export async function findOrCreateGoogleUser({
  email,
  name,
}: {
  email: string;
  name: string;
}) {
  const existing = await db.orm.public.users.whereUnique({ email }).first();
  if (existing) return existing;

  const user = await db.orm.public.users.upsert({
    create: { email, name, role: "customer" },
    update: {},
    conflictOn: { email },
  });

  await notifyWelcome({ name: user.name, email: user.email });

  return user;
}
