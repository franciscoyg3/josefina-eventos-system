import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { BadgeCheck, ClipboardList, Clock, Wallet } from "lucide-react";
import PageHeader from "@/components/admin/PageHeader";
import StatCard from "@/components/admin/StatCard";
import { getAdminDashboardAction } from "@/lib/admin/adminActions";
import { formatDate, formatDateTime, formatKwanza } from "@/lib/admin/format";

const card = "rounded-xl border bg-card p-6";
const link = "text-sm text-[#8a7226] hover:text-[#a68f2e] dark:text-[#c9b052]";

function DashboardSkeleton() {
  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-32 animate-pulse rounded-xl border bg-card"
          />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="h-64 animate-pulse rounded-xl border bg-card" />
        <div className="h-64 animate-pulse rounded-xl border bg-card" />
      </div>
    </div>
  );
}

async function DashboardContent() {
  await connection();
  const {
    underReviewCount,
    awaitingPaymentCount,
    approvedCount,
    totalReceived,
    underReviewList,
    upcomingEvents,
  } = await getAdminDashboardAction();

  return (
    <>
      <section
        aria-label="Resumo"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          label="Pedidos para analisar"
          value={underReviewCount}
          hint="Tem 24 horas para responder a cada um"
          icon={<ClipboardList />}
        />
        <StatCard
          label="A aguardar pagamento"
          value={awaitingPaymentCount}
          hint="A data fica reservada até ao prazo"
          icon={<Clock />}
        />
        <StatCard
          label="Reservas aprovadas"
          value={approvedCount}
          hint="Já pagas e confirmadas"
          icon={<BadgeCheck />}
        />
        <StatCard
          label="Total recebido"
          value={formatKwanza(totalReceived)}
          hint="Pagamentos confirmados"
          icon={<Wallet />}
        />
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className={card}>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-medium">Pedidos para analisar</h2>
            <Link href="/admin/reservations" className={link}>
              Ver todas
            </Link>
          </div>

          {underReviewList.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              Não há pedidos à espera de resposta.
            </p>
          ) : (
            <ul className="mt-4 divide-y">
              {underReviewList.map((b) => (
                <li
                  key={b.id}
                  className="flex items-start justify-between gap-4 py-3"
                >
                  <div>
                    <p className="font-medium">{b.customerName}</p>
                    <p className="text-sm text-muted-foreground">
                      {b.eventType}, {formatDate(b.eventDate)}
                    </p>
                  </div>
                  <p className="text-right text-xs text-muted-foreground">
                    Responder até
                    <span className="block text-sm text-foreground">
                      {formatDateTime(b.deadline)}
                    </span>
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={card}>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-medium">Próximos eventos</h2>
            <Link href="/admin/calendar" className={link}>
              Abrir calendário
            </Link>
          </div>

          {upcomingEvents.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              Ainda não há eventos confirmados.
            </p>
          ) : (
            <ul className="mt-4 divide-y">
              {upcomingEvents.map((b) => (
                <li
                  key={b.id}
                  className="flex items-start justify-between gap-4 py-3"
                >
                  <div>
                    <p className="font-medium">{b.eventType}</p>
                    <p className="text-sm text-muted-foreground">
                      {b.customerName}
                    </p>
                  </div>
                  <p className="text-right text-sm">
                    {formatDate(b.eventDate)}
                    <span className="block text-xs text-muted-foreground">
                      {b.startTime}–{b.endTime}
                    </span>
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

export default function DashboardPage() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-8">
      <PageHeader
        title="Dashboard"
        description="Resumo dos pedidos, dos pagamentos e da ocupação do salão."
      />
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent />
      </Suspense>
    </div>
  );
}
