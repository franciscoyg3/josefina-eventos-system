import "server-only";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { db } from "@/prisma/db";
import {
  notifyPasswordChange,
  notifyPasswordReset,
} from "@/services/emails/notifyUsers";

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000;

function hashResetToken(rawToken: string) {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

async function resolveValidResetToken(rawToken: string) {
  const tokenHash = hashResetToken(rawToken);
  const record = await db.orm.public.passwordResetTokens
    .whereUnique({ tokenHash })
    .select("id", "userId", "expiresAt", "usedAt")
    .first();

  if (!record || record.usedAt || record.expiresAt < new Date()) {
    return {
      valid: false as const,
      error: "Este link de redefinição é inválido ou já expirou.",
    };
  }

  const user = await db.orm.public.users
    .whereUnique({ id: record.userId })
    .select("id", "name", "email", "password")
    .first();

  if (!user || !user.password) {
    return { valid: false as const, error: "Link de redefinição inválido." };
  }

  return { valid: true as const, recordId: record.id, user };
}

export async function requestPasswordResetService(email: string) {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await db.orm.public.users
    .whereUnique({ email: normalizedEmail })
    .select("id", "name", "email", "password")
    .first();

  if (!user || !user.password) {
    return { success: true as const };
  }

  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashResetToken(rawToken);
  const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);

  await db.orm.public.passwordResetTokens.create({
    userId: user.id,
    tokenHash,
    expiresAt,
  });

  await notifyPasswordReset({
    name: user.name,
    email: user.email,
    token: rawToken,
  });

  return { success: true as const };
}

export async function validateResetTokenService(rawToken: string) {
  const result = await resolveValidResetToken(rawToken);
  if (!result.valid) {
    return { valid: false as const, error: result.error };
  }
  return { valid: true as const, email: result.user.email };
}

export async function resetPasswordService({
  token,
  password,
}: {
  token: string;
  password: string;
}): Promise<{ success: true } | { error: string }> {
  const result = await resolveValidResetToken(token);
  if (!result.valid) {
    return { error: result.error };
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await db.transaction(async (tx) => {
    await tx.orm.public.users
      .where({ id: result.user.id })
      .update({ password: passwordHash });

    await tx.orm.public.passwordResetTokens
      .where({ id: result.recordId })
      .update({ usedAt: new Date() });
  });

  await notifyPasswordChange({
    name: result.user.name,
    email: result.user.email,
    changedAt: new Date().toISOString(),
  });

  return { success: true };
}
