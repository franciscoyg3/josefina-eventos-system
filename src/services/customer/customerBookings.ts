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

const dayFmt = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Luanda" }); // YYYY-MM-DD

/** Returns today's date key (YYYY-MM-DD) in the Africa/Luanda timezone. */
export function getTodayKey(): string {
  return dayFmt.format(new Date());
}

function expandToDayKeys(start: Date, end: Date): string[] {
  const keys: string[] = [];
  const cursor = new Date(start);
  const last = dayFmt.format(end);
  while (true) {
    const key = dayFmt.format(cursor);
    keys.push(key);
    if (key >= last) break;
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return keys;
}

export async function getPublicBookedDatesService(): Promise<string[]> {
  const rows = await db.orm.public.bookings
    .where((b) => b.state.in(["confirmed", "awaitingPayment"]))
    .where((b) => b.endAt.gte(new Date()))
    .select("startAt", "endAt")
    .all();

  return [...new Set(rows.flatMap((r) => expandToDayKeys(r.startAt, r.endAt)))];
}

export async function getBookedDatesService (): Promise<string[]> {
    const session = await auth();
    if (!session?.user) return [];

    const rows = await db.orm.public.bookings
      .where((b) => b.state.in(["confirmed", "awaitingPayment"]))
      .where((b) => b.endAt.gte(new Date()))
      .select("startAt", "endAt")
      .all();

    return [
      ...new Set(rows.flatMap((r) => expandToDayKeys(r.startAt, r.endAt))),
    ];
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