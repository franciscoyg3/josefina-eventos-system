import AvailabilityCalendar from "@/components/calendar/AvailabilityCalendar";
import { Suspense } from "react";
import { connection } from "next/server";
import Hero from "@/components/layout/Hero";
import {
  getPublicBookedDatesService,
  getTodayKey,
} from "@/services/customer/customerBookings";

async function PublicCalendar() {
  await connection();
  const bookedDates = await getPublicBookedDatesService();

  return (
    <AvailabilityCalendar
      bookedDates={bookedDates}
      todayKey={getTodayKey()}
      mode="public"
    />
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
