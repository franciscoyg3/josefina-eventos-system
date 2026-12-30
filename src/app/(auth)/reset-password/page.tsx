import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import ResetPasswordForm from "@/components/auth/ResetPasswordForm";
import { validateResetTokenService } from "@/services/auth/resetPassword";

function ResetSkeleton() {
  return (
    <div className="mt-8 h-64 animate-pulse rounded-md border bg-neutral-100" />
  );
}

async function ResetPasswordContent({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  await connection();
  const { token } = await searchParams;

  if (!token) {
    return (
      <div
        role="alert"
        className="mt-8 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700"
      >
        Link de redefinição inválido ou em falta.{" "}
        <Link href="/forgot-password" className="underline">
          Pedir novo link
        </Link>
      </div>
    );
  }

  const validation = await validateResetTokenService(token);
  if (!validation.valid) {
    return (
      <div
        role="alert"
        className="mt-8 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700"
      >
        {validation.error}{" "}
        <Link href="/forgot-password" className="underline">
          Pedir novo link
        </Link>
      </div>
    );
  }

  return <ResetPasswordForm token={token} email={validation.email} />;
}

export default function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm text-center">
        <Link href="/" className="font-serif text-2xl text-[#8a7226]">
          Josefina Eventos
        </Link>

        <h1 className="mt-8 text-2xl font-semibold text-neutral-900">
          Redefinir palavra-passe
        </h1>
        <p className="mt-3 text-sm leading-6 text-neutral-600">
          Escolha uma nova palavra-passe para a sua conta.
        </p>

        <Suspense fallback={<ResetSkeleton />}>
          <ResetPasswordContent searchParams={searchParams} />
        </Suspense>

        <Link
          href="/login"
          className="mt-6 inline-block text-xs text-[#8a7226] underline-offset-4 transition-colors hover:text-[#a68f2e] hover:underline"
        >
          Voltar ao início de sessão
        </Link>
      </div>
    </main>
  );
}
