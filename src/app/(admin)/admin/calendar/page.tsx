import { Suspense } from "react";
import { connection } from "next/server";
import PageHeader from "@/components/admin/PageHeader";
import AdminCalendar from "@/components/calendar/AdminCalendar";
import { getAdminBookingsAction } from "@/lib/admin/adminActions";

function CalendarSkeleton() {
  return <div className="h-128 animate-pulse rounded-xl border bg-card" />;
}

async function CalendarContent() {
  await connection();
  const bookings = await getAdminBookingsAction();
  return <AdminCalendar bookings={bookings} />;
}

export default function Calendar() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <PageHeader
        title="Calendário"
        description="Veja as datas ocupadas, os pedidos em curso e os dias livres."
      />
      <Suspense fallback={<CalendarSkeleton />}>
        <CalendarContent />
      </Suspense>
    </div>
  );
}
