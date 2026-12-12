import "server-only";
import { auth } from "@/auth";
import { db } from "@/prisma/db";
import type { AdminBooking, BookingStatus } from "@/types/adminTypes";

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
