import "server-only";
import { auth } from "@/auth";
import { db } from "@/prisma/db";
import type { AdminBooking, BookingStatus } from "@/types/adminTypes";
import {
  notifyAcceptedBooking,
  notifyRefusedBooking,
} from "@/services/emails/notifyUsers";

const BOOKING_STATE_MAP: Record<
  | "underReview"
  | "awaitingPayment"
  | "confirmed"
  | "rejected"
  | "expired"
  | "canceled",
  BookingStatus
> = {
  underReview: "UNDER_REVIEW",
  awaitingPayment: "AWAITING_PAYMENT",
  confirmed: "APPROVED",
  rejected: "REJECTED",
  expired: "EXPIRED",
  canceled: "CANCELLED",
};

const dayFmt = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Africa/Luanda",
});

const timeFmt = new Intl.DateTimeFormat("pt-PT", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "Africa/Luanda",
});

/** Loads all bookings with customer and service details for admin calendar and reservations. */
export async function getAdminBookingsService(): Promise<AdminBooking[]> {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return [];
  }

  const rows = await db.orm.public.bookings
    .select(
      "id",
      "eventType",
      "startAt",
      "endAt",
      "state",
      "totalAmount",
      "rejectionReason",
      "expiresAt",
    )
    .include("customer", (c) => c.select("name", "email"))
    .include("services", (bs) =>
      bs.include("service", (s) => s.select("name")),
    )
    .all();

  return rows
    .map((b): AdminBooking => ({
      id: String(b.id),
      code: `JE-${String(b.id).padStart(4, "0")}`,
      customerName: b.customer?.name ?? "Cliente",
      customerEmail: b.customer?.email ?? "",
      eventDate: dayFmt.format(b.startAt),
      startTime: timeFmt.format(b.startAt),
      endTime: timeFmt.format(b.endAt),
      eventType: b.eventType,
      services: (b.services ?? [])
        .map((bs) => bs.service?.name)
        .filter((name): name is string => Boolean(name)),
      amount: Number(b.totalAmount),
      status: BOOKING_STATE_MAP[b.state],
      deadline: b.expiresAt?.toISOString(),
      rejectionReason: b.rejectionReason ?? undefined,
    }))
    .sort((a, b) => a.eventDate.localeCompare(b.eventDate));
}

function toDayKeys(startAt: Date, endAt: Date): string[] {
  const first = dayFmt.format(startAt);
  const last = dayFmt.format(new Date(endAt.getTime() - 1));
  const keys: string[] = [];
  const cursor = new Date(`${first}T00:00:00Z`);
  while (true) {
    const key = cursor.toISOString().slice(0, 10);
    keys.push(key);
    if (key >= last) break;
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return keys;
}

/** Approves a booking under review and sets its payment deadline from placeSettings. */
export async function acceptAdminBookingService(
  id: number,
): Promise<{ deadline: string } | { error: string }> {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return { error: "Sessão expirada ou sem permissão de administrador." };
  }

  const target = await db.orm.public.bookings
    .where({ id })
    .select("id", "state", "startAt", "endAt")
    .first();

  if (!target) {
    return { error: "Reserva não encontrada." };
  }
  if (target.state !== "underReview") {
    return { error: "Apenas pedidos em análise podem ser aceites." };
  }

  const [settings, activeBookings] = await Promise.all([
    db.orm.public.placeSettings.select("paymentDeadlineHours").first(),
    db.orm.public.bookings
      .where((b) => b.state.in(["confirmed", "awaitingPayment"]))
      .select("id", "startAt", "endAt")
      .all(),
  ]);

  const targetDays = new Set(toDayKeys(target.startAt, target.endAt));
  const hasConflict = activeBookings.some(
    (b) =>
      b.id !== id &&
      toDayKeys(b.startAt, b.endAt).some((day) => targetDays.has(day)),
  );
  if (hasConflict) {
    return {
      error: "Já existe outra reserva confirmada ou a aguardar pagamento para esta data.",
    };
  }

  const paymentDeadlineHours = settings?.paymentDeadlineHours ?? 24;
  const expiresAt = new Date(
    Date.now() + paymentDeadlineHours * 60 * 60 * 1000,
  );

  const updated = await db.orm.public.bookings
    .where({ id, state: "underReview" })
    .update({
      state: "awaitingPayment",
      expiresAt,
    });

  if (!updated) {
    return { error: "Não foi possível aceitar o pedido." };
  }

  if (session.user.email) {
    await notifyAcceptedBooking({
      adminName: session.user.name ?? "Administrador",
      email: session.user.email,
      bookingName: updated.eventName,
      bookingStartDate: updated.startAt.toISOString(),
      bookingEndDate: updated.endAt.toISOString(),
    });
  }

  return { deadline: expiresAt.toISOString() };
}

/** Rejects a booking under review with a reason visible to the customer. */
export async function rejectAdminBookingService(
  id: number,
  rejectionReason: string,
): Promise<{ success: true } | { error: string }> {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return { error: "Sessão expirada ou sem permissão de administrador." };
  }

  const updated = await db.orm.public.bookings
    .where({ id, state: "underReview" })
    .update({
      state: "rejected",
      rejectionReason,
      expiresAt: null,
    });

  if (!updated) {
    return { error: "Pedido não encontrado ou já processado." };
  }

  if (session.user.email) {
    await notifyRefusedBooking({
      adminName: session.user.name ?? "Administrador",
      email: session.user.email,
      bookingName: updated.eventName,
      reason: rejectionReason,
      refusedAt: updated.updatedAt.toISOString(),
    });
  }

  return { success: true };
}
