import { Suspense } from "react";
import type { Metadata } from "next";
import BookingFormLoader from "@/components/bookings/BookingFormLoader";

export const metadata: Metadata = { title: "Nova reserva" };

function FormSkeleton() {
    return <div className="h-[36rem] animate-pulse rounded-xl border bg-card" />;
}

export default function NewBookingPage({
    searchParams,
}: {
    searchParams: Promise<{ date?: string }>;
}) {
    return (
        <div className="mx-auto w-full max-w-5xl space-y-6">
            <header>
                <h1 className="font-serif text-3xl text-[#8a7226] md:text-4xl dark:text-[#c9b052]">
                    Nova reserva
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    Preencha os dados do evento e escolha os serviços. Analisamos o pedido em 24 horas.
                </p>
            </header>

            <Suspense fallback={<FormSkeleton />}>
                <BookingFormLoader searchParams={searchParams} />
            </Suspense>
        </div>
    );
}