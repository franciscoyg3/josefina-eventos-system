"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ClipboardList } from "lucide-react";
import BookingDetailsDialog from "@/components/bookings/BookingDetailsDialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  BookingCard,
  formatDate,
  type Status,
} from "@/components/bookings/BookingCard";
import { cn } from "@/lib/utils";
import {
  cancelCustomerBookingAction,
  getCustomerBookingsAction,
  type Booking,
} from "@/lib/customer/bookingActions";
import { toast } from "sonner";

type Filter = "todas" | "em_analise" | "pendente" | "aprovada" | "encerradas";

const filters: {
  value: Filter;
  label: string;
  match: (s: Status) => boolean;
}[] = [
  { value: "todas", label: "Todas", match: () => true },
  {
    value: "em_analise",
    label: "Em análise",
    match: (s) => s === "underReview",
  },
  {
    value: "pendente",
    label: "Pendentes",
    match: (s) => s === "awaitingPayment",
  },
  { value: "aprovada", label: "Aprovadas", match: (s) => s === "confirmed" },
  {
    value: "encerradas",
    label: "Encerradas",
    match: (s) => s === "rejected" || s === "expired" || s === "canceled",
  },
];

function EmptyState({ hasBookings }: { hasBookings: boolean }) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-3 py-8 text-center">
        <ClipboardList className="size-8 text-muted-foreground" aria-hidden />
        {hasBookings ? (
          <p className="text-sm text-muted-foreground">
            Não tem reservas neste estado.
          </p>
        ) : (
          <>
            <div>
              <h2 className="font-serif text-xl">Ainda não tem reservas</h2>
              <p className="text-sm text-muted-foreground">
                Escolha uma data livre e envie o seu primeiro pedido.
              </p>
            </div>
            <Link
              href="/customer/bookings/new"
              className={cn(
                buttonVariants({ size: "sm" }),
                "bg-[#8a7226] text-white hover:bg-[#a68f2e]",
              )}
            >
              Nova reserva
            </Link>
          </>
        )}
      </CardContent>
    </Card>
  );
}

export default function Bookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [filter, setFilter] = useState<Filter>("todas");
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [detailsId, setDetailsId] = useState<number | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const detailsBooking = bookings.find((b) => b.id === detailsId) ?? null;

  const activeFilter = filters.find((f) => f.value === filter) ?? filters[0];
  const visible = bookings.filter((b) => activeFilter.match(b.state));

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        setBookings((await getCustomerBookingsAction()) ?? []);
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, []);

  async function confirmCancel() {
    if (!cancelTarget) return;
    const { id } = cancelTarget;
    setCancelTarget(null);

    const result = await cancelCustomerBookingAction(id);
    if (!result.success) {
      toast.error(result.message);
      return;
    }

    toast.success(result.message);

    setBookings((current) =>
      current.map((b) =>
        b.id === cancelTarget.id
          ? { ...b, state: "canceled" as const, expiresAt: null }
          : b,
      ),
    );
  }

  function handlePay(bookingId: number) {
    void bookingId;
  }

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-4 sm:p-6">
      <header>
        <h1 className="font-serif text-3xl text-[#8a7226]">
          As minhas reservas
        </h1>
        <p className="text-sm text-muted-foreground">
          Acompanhe o estado dos seus pedidos.
        </p>
      </header>

      <Tabs
        value={filter}
        onValueChange={(value) => setFilter(value as Filter)}
      >
        <TabsList className="h-auto flex-wrap justify-start">
          {filters.map((f) => (
            <TabsTrigger key={f.value} value={f.value}>
              {f.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {loading ? (
        <p className="text-center text-sm text-muted-foreground">
          A carregar...
        </p>
      ) : visible.length === 0 ? (
        <EmptyState hasBookings={bookings.length > 0} />
      ) : (
        <ul className="space-y-4">
          {visible.map((booking) => (
            <li key={booking.id}>
              <BookingCard
                booking={booking}
                onCancel={() => setCancelTarget(booking)}
                onPay={() => handlePay(booking.id)}
                onViewDetails={() => {
                  setDetailsId(booking.id);
                  setDetailsOpen(true);
                }}
              />
            </li>
          ))}
        </ul>
      )}

      <BookingDetailsDialog
        booking={detailsBooking}
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
      />

      <AlertDialog
        open={cancelTarget !== null}
        onOpenChange={(open) => {
          if (!open) setCancelTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancelar este pedido?</AlertDialogTitle>
            <AlertDialogDescription>
              {cancelTarget
                ? `O pedido de ${cancelTarget.eventType} para ${formatDate(cancelTarget.startAt)} será cancelado e a data ficará livre para outros clientes. Esta ação não pode ser revertida.`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Manter pedido</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={confirmCancel}
            >
              Cancelar pedido
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
