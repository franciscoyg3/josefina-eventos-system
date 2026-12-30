import "server-only";
import crypto from "node:crypto";
import { auth } from "@/auth";
import { db } from "@/prisma/db";
import {
  notifyAdminInvite,
  notifyAdminInviteSent,
} from "@/services/emails/notifyUsers";
import type { AdminUser } from "@/types/adminTypes";

export async function getAdminUsersService(): Promise<AdminUser[]> {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return [];
  }

  const rows = await db.orm.public.users
    .where({ role: "admin" })
    .select("id", "name", "email", "password", "updatedAt")
    .all();

  return rows
    .map((u): AdminUser => {
      const isActive = Boolean(u.password);
      return {
        id: String(u.id),
        name: u.name,
        email: u.email,
        status: isActive ? "ACTIVE" : "INVITED",
        lastLogin: isActive ? u.updatedAt.toISOString() : undefined,
      };
    })
    .sort((a, b) => {
      if (a.status !== b.status) return a.status === "ACTIVE" ? -1 : 1;
      return a.name.localeCompare(b.name, "pt");
    });
}

export async function inviteAdminService(
  email: string,
): Promise<{ success: true } | { error: string }> {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return { error: "Sessão expirada ou sem permissão de administrador." };
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = await db.orm.public.users
    .whereUnique({ email: normalizedEmail })
    .select("id", "role", "password")
    .first();

  if (existing) {
    if (existing.role !== "admin") {
      return { error: "Este e-mail já está registado como cliente." };
    }
    if (existing.password) {
      return { error: "Já existe um administrador ativo com este e-mail." };
    }
  }

  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
  const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000);

  await db.transaction(async (tx) => {
    const userId = existing
      ? existing.id
      : (
          await tx.orm.public.users.create({
            name: normalizedEmail.split("@")[0] || "Administrador",
            email: normalizedEmail,
            role: "admin",
          })
        ).id;

    await tx.orm.public.passwordResetTokens.create({
      userId,
      tokenHash,
      expiresAt,
    });
  });

  const emailResult = await notifyAdminInvite({
    email: normalizedEmail,
    token: rawToken,
    invitedByName: session.user.name ?? undefined,
  });

  if (!emailResult.success) {
    return { error: emailResult.error };
  }

  if (session.user.email) {
    await notifyAdminInviteSent({
      adminName: session.user.name ?? "Administrador",
      email: session.user.email,
      invitedEmail: normalizedEmail,
      invitedAt: new Date().toISOString(),
    });
  }

  return { success: true };
}
