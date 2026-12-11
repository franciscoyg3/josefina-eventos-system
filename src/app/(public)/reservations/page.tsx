import AvailabilityCalendar from "@/components/calendar/AvailabilityCalendar";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { CalendarDays, LogIn, ShieldCheck } from "lucide-react";
import { auth } from "@/auth";
import Hero from "@/components/layout/Hero";
import {
  getPublicBookedDatesService,
  getTodayKey,
} from "@/services/customer/customerBookings";

const roleNotice = {
  customer: {
    icon: CalendarDays,
    title: "Sessão iniciada como cliente",
    message:
      "Escolha uma data livre abaixo ou avance diretamente para o formulário de reservas.",
    href: "/customer/bookings/new",
    cta: "Ir para formulário de reservas",
  },
  admin: {
    icon: ShieldCheck,
    title: "Sessão iniciada como administrador",
    message:
      "Aceda ao calendário de administração para gerir os pedidos e as datas reservadas.",
    href: "/admin/calendar",
    cta: "Ir para calendário de admin",
  },
  guest: {
    icon: LogIn,
    title: "Inicie sessão para reservar",
    message:
      "Consulte as datas livres abaixo e inicie sessão para enviar o seu pedido de reserva.",
    href: "/login?callbackUrl=%2Freservations",
    cta: "Iniciar sessão",
  },
} as const;

async function PublicCalendar() {
  await connection();
  const [bookedDates, session] = await Promise.all([
    getPublicBookedDatesService(),
    auth(),
  ]);
  const role = session?.user?.role ?? null;
  const notice = roleNotice[role ?? "guest"];
  const Icon = notice.icon;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-start gap-3">
          <Icon
            className="mt-0.5 size-5 shrink-0 text-[#8a7226] dark:text-[#c9b052]"
            aria-hidden
          />
          <div>
            <p className="text-sm font-medium">{notice.title}</p>
            <p className="text-sm text-muted-foreground">{notice.message}</p>
          </div>
        </div>
        <Link
          href={notice.href}
          className="inline-flex h-9 shrink-0 items-center justify-center rounded-md bg-[#8a7226] px-4 text-sm font-medium text-white transition-colors hover:bg-[#a68f2e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a68f2e]"
        >
          {notice.cta}
        </Link>
      </div>

      <AvailabilityCalendar
        bookedDates={bookedDates}
        todayKey={getTodayKey()}
        mode="public"
        userRole={role}
      />
    </div>
  );
}

export default function Reservations() {
  return (
    <main>
      <Hero
        title="Verifique a disponibilidade de datas no nosso Calendário de Reservas"
        variant="compact"
        srcImg="/images/hero/2hero.jpg"
      />
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <Suspense
          fallback={
            <div className="h-96 w-full animate-pulse rounded-lg border" />
          }
        >
          <PublicCalendar />
        </Suspense>
      </div>
    </main>
  );
}
