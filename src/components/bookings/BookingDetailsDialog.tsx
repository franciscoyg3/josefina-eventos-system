import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatDate, type Status } from "@/components/bookings/BookingCard";
import type { Booking } from "@/lib/customer/bookingActions";

const statusLabels: Record<Status, string> = {
  underReview: "Em análise",
  awaitingPayment: "Pendente",
  confirmed: "Aprovada",
  rejected: "Recusada",
  expired: "Expirada",
  canceled: "Cancelada",
};

const timeFormat = new Intl.DateTimeFormat("pt-PT", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Africa/Luanda",
});

const deadlineFormat = new Intl.DateTimeFormat("pt-PT", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "Africa/Luanda",
});

type BookingDetailsDialogProps = {
  booking: Booking | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function Detail({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-1 py-3 sm:grid-cols-[9rem_1fr] sm:gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words">{children}</dd>
    </div>
  );
}

export default function BookingDetailsDialog({
  booking,
  open,
  onOpenChange,
}: BookingDetailsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-lg">
        {booking && (
          <>
            <DialogHeader>
              <DialogTitle className="font-serif text-2xl text-[#8a7226]">
                {booking.eventName}
              </DialogTitle>
              <DialogDescription>Detalhes da reserva</DialogDescription>
            </DialogHeader>

            <dl className="divide-y text-sm">
              <Detail label="Referência">{booking.id}</Detail>
              <Detail label="Tipo de evento">{booking.eventType}</Detail>
              <Detail label="Estado">{statusLabels[booking.state]}</Detail>
              <Detail label="Data">{formatDate(booking.startAt)}</Detail>
              <Detail label="Horário">
                {timeFormat.format(booking.startAt)} –{" "}
                {timeFormat.format(booking.endAt)}
              </Detail>
              <Detail label="Convidados">{booking.guests}</Detail>
              {booking.services.length > 0 && (
                <Detail label="Serviços">
                  <ul className="space-y-1">
                    {booking.services.map((item, index) => (
                      <li key={index}>{item.service?.name}</li>
                    ))}
                  </ul>
                </Detail>
              )}
              <Detail label="Valor estimado">
                <span className="font-medium">
                  {Number(booking.totalAmount).toLocaleString("pt-PT")} Kz
                </span>
              </Detail>
              {booking.expiresAt && (
                <Detail label="Prazo">
                  {deadlineFormat.format(booking.expiresAt)}
                </Detail>
              )}
              {booking.notes && (
                <Detail label="Observações">{booking.notes}</Detail>
              )}
              {booking.rejectionReason && (
                <Detail label="Motivo da recusa">
                  {booking.rejectionReason}
                </Detail>
              )}
            </dl>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
