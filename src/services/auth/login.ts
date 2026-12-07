import "server-only";
import bcrypt from "bcryptjs";
import { db } from "@/prisma/db";

export async function verifyCredentials(email: string, password: string) {
  const user = await db.orm.public.users.whereUnique({ email }).first();
  if (!user || !user.password) return null;

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return null;

  return {
    id: String(user.id),
    name: user.name,
    email: user.email,
    role: user.role,
  };
}
