import "server-only";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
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

function hashInviteToken(rawToken: string) {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

async function resolveValidInvite(rawToken: string) {
  const tokenHash = hashInviteToken(rawToken);
  const record = await db.orm.public.passwordResetTokens
    .whereUnique({ tokenHash })
    .select("id", "userId", "expiresAt", "usedAt")
    .first();

  if (!record || record.usedAt || record.expiresAt < new Date()) {
    return { valid: false as const, error: "Este convite é inválido ou já expirou." };
  }

  const user = await db.orm.public.users
    .whereUnique({ id: record.userId })
    .select("id", "email", "role", "password")
    .first();

  if (!user || user.role !== "admin") {
    return { valid: false as const, error: "Convite inválido." };
  }

  if (user.password) {
    return { valid: false as const, error: "Este convite já foi utilizado." };
  }

  return { valid: true as const, recordId: record.id, user };
}

export async function validateAdminInviteTokenService(rawToken: string) {
  const result = await resolveValidInvite(rawToken);
  if (!result.valid) {
    return { valid: false as const, error: result.error };
  }
  return { valid: true as const, email: result.user.email };
}

export async function acceptAdminInviteService({
  token,
  name,
  password,
}: {
  token: string;
  name: string;
  password: string;
}): Promise<{ success: true } | { error: string }> {
  const result = await resolveValidInvite(token);
  if (!result.valid) {
    return { error: result.error };
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await db.transaction(async (tx) => {
    await tx.orm.public.users
      .where({ id: result.user.id })
      .update({ name, password: passwordHash });

    await tx.orm.public.passwordResetTokens
      .where({ id: result.recordId })
      .update({ usedAt: new Date() });
  });

  return { success: true };
}
