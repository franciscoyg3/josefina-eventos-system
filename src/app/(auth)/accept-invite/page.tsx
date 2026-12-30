import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import AcceptInviteForm from "@/components/auth/AcceptInviteForm";
import { validateAdminInviteTokenService } from "@/services/admin/adminUsers";

function InviteSkeleton() {
  return (
    <div className="mt-8 h-80 animate-pulse rounded-md border bg-neutral-100" />
  );
}

async function AcceptInviteContent({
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
        Link de convite inválido ou em falta.
      </div>
    );
  }

  const validation = await validateAdminInviteTokenService(token);
  if (!validation.valid) {
    return (
      <div
        role="alert"
        className="mt-8 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700"
      >
        {validation.error}
      </div>
    );
  }

  return <AcceptInviteForm token={token} email={validation.email} />;
}

export default function AcceptInvitePage({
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
          Aceitar convite de administrador
        </h1>
        <p className="mt-3 text-sm leading-6 text-neutral-600">
          Defina o seu nome e palavra-passe para ativar o acesso ao painel de
          administração.
        </p>

        <Suspense fallback={<InviteSkeleton />}>
          <AcceptInviteContent searchParams={searchParams} />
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
