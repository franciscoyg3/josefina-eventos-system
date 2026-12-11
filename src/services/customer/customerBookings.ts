import "server-only";
import { db } from "@/prisma/db";
import { auth } from "@/auth";

export async function getCustomerBookingsService () {
    const session = await auth();
    if (!session?.user) return null;

    return await db.orm.public.bookings
      .where({ customerId: Number(session.user.id) })
      .select(
        "id",
        "eventName",
        "eventType",
        "startAt",
        "endAt",
        "guests",
        "notes",
        "state",
        "totalAmount",
        "rejectionReason",
        "expiresAt",
      )
      .include("customer", (customer) => customer.select("name"))
      .include("services", (bs) =>
        bs.include("service", (s) => s.select("name")),
      )
      .all();
}

export async function getBookedDatesService () {
    const session = await auth();
    if (!session?.user) return null;

    return await db.orm.public.bookings
      .where((b) => b.state.in(["confirmed", "awaitingPayment"]))
      .where((b) => b.endAt.gte(new Date()))
      .select("startAt", "endAt")
      .all();
}

export async function cancelCustomerBookingService (bookingId: number) {
    const session = await auth();
    if (!session?.user) return { success: false };

    const updated = await db.orm.public.bookings
        .where({ id: bookingId, customerId: Number(session.user.id) })
        .where((b) => b.state.in(["underReview", "awaitingPayment"]))
        .update({ state: "canceled" });

    return { success: updated !== null };
}