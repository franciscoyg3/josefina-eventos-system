import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    formatDate,
    type Booking,
    type Status,
} from "@/components/bookings/BookingCard";

const statusLabels: Record<Status, string> = {
    pendente: "Pendente",
    em_analise: "Em análise",
    aprovada: "Aprovada",
    recusada: "Recusada",
    expirada: "Expirada",
    cancelada: "Cancelada",
};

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
                                {booking.eventType}
                            </DialogTitle>
                            <DialogDescription>Detalhes da reserva</DialogDescription>
                        </DialogHeader>

                        <dl className="divide-y text-sm">
                            <Detail label="Referência">{booking.id}</Detail>
                            <Detail label="Estado">{statusLabels[booking.status]}</Detail>
                            <Detail label="Data">{formatDate(booking.date)}</Detail>
                            <Detail label="Horário">
                                {booking.startTime} – {booking.endTime}
                            </Detail>
                            <Detail label="Serviços">
                                <ul className="space-y-1">
                                    {booking.services.map((service) => (
                                        <li key={service}>{service}</li>
                                    ))}
                                </ul>
                            </Detail>
                            <Detail label="Valor estimado">
                                <span className="font-medium">
                                    {booking.total.toLocaleString("pt-PT")} Kz
                                </span>
                            </Detail>
                            {booking.expiresAt && (
                                <Detail label="Prazo">
                                    {deadlineFormat.format(new Date(booking.expiresAt))}
                                </Detail>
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