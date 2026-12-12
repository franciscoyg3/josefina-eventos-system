import "server-only";
import { auth } from "@/auth";
import { db } from "@/prisma/db";

export type DashboardReviewItem = {
  id: number;
  customerName: string;
  eventType: string;
  eventDate: string;
  deadline: string;
};

export type DashboardEventItem = {
  id: number;
  eventType: string;
  customerName: string;
  eventDate: string;
  startTime: string;
  endTime: string;
};

export type AdminDashboardData = {
  underReviewCount: number;
  awaitingPaymentCount: number;
  approvedCount: number;
  totalReceived: number;
  underReviewList: DashboardReviewItem[];
  upcomingEvents: DashboardEventItem[];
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

/** Loads summary counts, paid revenue, pending reviews, and upcoming events for the admin dashboard. */
export async function getAdminDashboardService(): Promise<AdminDashboardData> {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return {
      underReviewCount: 0,
      awaitingPaymentCount: 0,
      approvedCount: 0,
      totalReceived: 0,
      underReviewList: [],
      upcomingEvents: [],
    };
  }

  const [bookings, paidPayments, settings] = await Promise.all([
    db.orm.public.bookings
      .select("id", "eventType", "startAt", "endAt", "state", "expiresAt", "createdAt")
      .include("customer", (c) => c.select("name"))
      .all(),
    db.orm.public.payments
      .where({ state: "paid" })
      .select("amount")
      .all(),
    db.orm.public.placeSettings
      .select("reviewDeadlineHours")
      .first(),
  ]);

  const now = new Date();
  const reviewDeadlineMs =
    (settings?.reviewDeadlineHours ?? 24) * 60 * 60 * 1000;

  const underReviewBookings = bookings
    .filter((b) => b.state === "underReview")
    .map((b) => {
      const deadlineDate =
        b.expiresAt ?? new Date(b.createdAt.getTime() + reviewDeadlineMs);
      return {
        id: b.id,
        customerName: b.customer?.name ?? "Cliente",
        eventType: b.eventType,
        eventDate: dayFmt.format(b.startAt),
        deadline: deadlineDate.toISOString(),
        deadlineMs: deadlineDate.getTime(),
      };
    })
    .sort((a, b) => a.deadlineMs - b.deadlineMs);

  const awaitingPaymentCount = bookings.filter(
    (b) => b.state === "awaitingPayment",
  ).length;

  const approvedBookings = bookings.filter((b) => b.state === "confirmed");

  const upcomingEvents = approvedBookings
    .filter((b) => b.endAt >= now)
    .sort((a, b) => a.startAt.getTime() - b.startAt.getTime())
    .map((b) => ({
      id: b.id,
      eventType: b.eventType,
      customerName: b.customer?.name ?? "Cliente",
      eventDate: dayFmt.format(b.startAt),
      startTime: timeFmt.format(b.startAt),
      endTime: timeFmt.format(b.endAt),
    }));

  const totalReceived = paidPayments.reduce(
    (sum, p) => sum + Number(p.amount),
    0,
  );

  return {
    underReviewCount: underReviewBookings.length,
    awaitingPaymentCount,
    approvedCount: approvedBookings.length,
    totalReceived,
    underReviewList: underReviewBookings.map(({ deadlineMs: _ms, ...item }) => item),
    upcomingEvents,
  };
}
