"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { BookingStatusBadge } from "@/components/admin/StatusBadge";
import {
  acceptAdminBookingAction,
  rejectAdminBookingAction,
} from "@/lib/admin/adminActions";
import { formatDate, formatDateTime, formatKwanza } from "@/lib/admin/format";
import type { AdminBooking, BookingStatus } from "@/types/adminTypes";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  rejectionSchema,
  type RejectionData,
} from "@/lib/validations/admin/reservations/rejection";

type Filter = "ALL" | BookingStatus;

const filters: { value: Filter; label: string }[] = [
  { value: "ALL", label: "Todas" },
  { value: "UNDER_REVIEW", label: "Em análise" },
  { value: "AWAITING_PAYMENT", label: "Pendentes" },
  { value: "APPROVED", label: "Aprovadas" },
  { value: "REJECTED", label: "Recusadas" },
  { value: "EXPIRED", label: "Expiradas" },
  { value: "CANCELLED", label: "Canceladas" },
];

const textareaClass =
  "w-full rounded-md border bg-background px-3 py-2 text-sm my-4 focus-visible:border-[#a68f2e] focus-visible:ring-[3px] focus-visible:ring-[#a68f2e]/30";

function deadlineText(booking: AdminBooking) {
  if (!booking.deadline) return null;
  if (booking.status === "UNDER_REVIEW") {
    return `Responder até ${formatDateTime(booking.deadline)}`;
  }
  if (booking.status === "AWAITING_PAYMENT") {
    return `Pagar até ${formatDateTime(booking.deadline)}`;
  }
  return null;
}

export default function ReservationsTable({
  initialBookings,
}: {
  initialBookings: AdminBooking[];
}) {
  const router = useRouter();
  const [bookings, setBookings] = useState(initialBookings);
  const [filter, setFilter] = useState<Filter>("ALL");
  const [rejecting, setRejecting] = useState<AdminBooking | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RejectionData>({
    resolver: zodResolver(rejectionSchema),
    defaultValues: { rejectionReason: "" },
  });

  useEffect(() => {
    setBookings(initialBookings);
  }, [initialBookings]);

  const counts = useMemo(() => {
    const result: Record<string, number> = { ALL: bookings.length };
    for (const booking of bookings) {
      result[booking.status] = (result[booking.status] ?? 0) + 1;
    }
    return result;
  }, [bookings]);

  const visible =
    filter === "ALL" ? bookings : bookings.filter((b) => b.status === filter);

  const accept = async (id: string) => {
    setPendingId(id);
    const result = await acceptAdminBookingAction(Number(id));
    setPendingId(null);

    if ("error" in result && result.error) {
      toast.error(result.error);
      return;
    }

    if ("deadline" in result && result.deadline) {
      setBookings((current) =>
        current.map(
          (b): AdminBooking =>
            b.id === id
              ? {
                  ...b,
                  status: "AWAITING_PAYMENT",
                  deadline: result.deadline,
                }
              : b,
        ),
      );
      toast.success(result.success);
      router.refresh();
    }
  };

  const closeReject = () => {
    setRejecting(null);
    reset();
  };

  const confirmReject = async (data: RejectionData) => {
    if (!rejecting) return;
    const id = rejecting.id;

    const result = await rejectAdminBookingAction(Number(id), data);

    if ("fieldErrors" in result && result.fieldErrors?.rejectionReason?.[0]) {
      setError("rejectionReason", {
        message: result.fieldErrors.rejectionReason[0],
      });
      return;
    }

    if ("error" in result && result.error) {
      toast.error(result.error);
      return;
    }

    setBookings((current) =>
      current.map((b): AdminBooking =>
        b.id === id
          ? {
              ...b,
              status: "REJECTED",
              deadline: undefined,
              rejectionReason: data.rejectionReason,
            }
          : b,
      ),
    );
    toast.success(result.success);
    closeReject();
    router.refresh();
  };

  return (
    <div className="space-y-4">
      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label="Filtrar por estado"
      >
        {filters.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setFilter(item.value)}
            aria-pressed={filter === item.value}
            className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a68f2e] ${
              filter === item.value
                ? "border-[#8a7226] bg-[#8a7226] text-white"
                : "text-muted-foreground hover:bg-[#a68f2e]/10 hover:text-foreground"
            }`}
          >
            {item.label}
            <span className="ml-1.5 text-xs opacity-80">
              {counts[item.value] ?? 0}
            </span>
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl border bg-card">
        <table className="w-full min-w-232 text-sm">
          <thead className="border-b bg-muted/40 text-left text-xs text-muted-foreground">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">
                Pedido
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Evento
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Valor
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Estado
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Prazo
              </th>
              <th scope="col" className="px-4 py-3 text-right font-medium">
                Ações
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {visible.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center text-muted-foreground"
                >
                  Não há reservas neste estado.
                </td>
              </tr>
            )}

            {visible.map((booking) => (
              <tr key={booking.id} className="align-top">
                <td className="px-4 py-4">
                  <p className="font-medium">{booking.customerName}</p>
                  <p className="text-xs text-muted-foreground">
                    {booking.code}
                  </p>
                </td>
                <td className="px-4 py-4">
                  <p>{booking.eventType}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(booking.eventDate)}, {booking.startTime}–
                    {booking.endTime}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {booking.services.join(", ")}
                  </p>
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  {formatKwanza(booking.amount)}
                </td>
                <td className="px-4 py-4">
                  <BookingStatusBadge status={booking.status} />
                  {booking.rejectionReason && (
                    <p className="mt-1 max-w-48 text-xs text-muted-foreground">
                      {booking.rejectionReason}
                    </p>
                  )}
                </td>
                <td className="px-4 py-4 text-xs text-muted-foreground">
                  {deadlineText(booking) ?? "Sem prazo"}
                </td>
                <td className="px-4 py-4">
                  {booking.status === "UNDER_REVIEW" ? (
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        size="sm"
                        disabled={pendingId === booking.id}
                        className="bg-[#8a7226] text-white hover:bg-[#a68f2e]"
                        onClick={() => accept(booking.id)}
                      >
                        {pendingId === booking.id ? "A aceitar..." : "Aceitar pedido"}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={pendingId === booking.id}
                        onClick={() => setRejecting(booking)}
                      >
                        Recusar
                      </Button>
                    </div>
                  ) : (
                    <p className="text-right text-xs text-muted-foreground">
                      Sem ações
                    </p>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog
        open={rejecting !== null}
        onOpenChange={(open) => !open && closeReject()}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Recusar pedido {rejecting?.code}</DialogTitle>
            <DialogDescription>
              O cliente recebe este motivo por e-mail e a data volta a ficar
              livre.
            </DialogDescription>
          </DialogHeader>

          <form
            noValidate
            onSubmit={handleSubmit(confirmReject)}
            className="space-y-4"
          >
            <div className="space-y-2">
              <label htmlFor="rejectionReason" className="text-sm font-medium">
                Motivo da recusa
              </label>
              <textarea
                id="rejectionReason"
                rows={4}
                aria-invalid={errors.rejectionReason ? "true" : "false"}
                placeholder="Explique ao cliente porque não é possível aceitar o pedido."
                className={`${textareaClass} ${
                  errors.rejectionReason
                    ? "border-red-500 focus-visible:ring-red-500"
                    : ""
                }`}
                {...register("rejectionReason")}
              />
              {errors.rejectionReason && (
                <p className="text-xs text-red-600">
                  {errors.rejectionReason.message}
                </p>
              )}
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={closeReject}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-[#8a7226] text-white hover:bg-[#a68f2e]"
              >
                {isSubmitting ? "A recusar..." : "Recusar pedido"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
