import { Suspense } from "react";
import { connection } from "next/server";
import PageHeader from "@/components/admin/PageHeader";
import ReservationsTable from "@/components/admin/ReservationsTable";
import { getAdminBookingsAction } from "@/lib/admin/adminActions";

function ReservationsSkeleton() {
  return <div className="h-96 animate-pulse rounded-xl border bg-card" />;
}

async function ReservationsContent() {
  await connection();
  const bookings = await getAdminBookingsAction();
  return <ReservationsTable initialBookings={bookings} />;
}

export default function ReservationsPage() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <PageHeader
        title="Reservas"
        description="Analise os pedidos e acompanhe o estado de cada reserva."
      />
      <Suspense fallback={<ReservationsSkeleton />}>
        <ReservationsContent />
      </Suspense>
    </div>
  );
}
