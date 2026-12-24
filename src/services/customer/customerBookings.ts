import "server-only";
import { db } from "@/prisma/db";
import { auth } from "@/auth";
import { getDurationHours } from "@/lib/bookings/pricing";
import {
  getMinEventDate,
  type BookingData,
} from "@/lib/validations/bookings/booking";
import {
  notifyBookingCreation,
  notifyCanceledBooking,
  notifyNewBookingRequest,
} from "@/services/emails/notifyUsers";

type ServiceUnit = "event" | "hour" | "guest";

type ServiceType = {
  id: string;
  name: string;
  description: string;
  price: number;
  unit: ServiceUnit;
  isMain: boolean;
};

const BILLING_TO_UNIT: Record<"perEvent" | "perGuest" | "perHour", ServiceUnit> = {
  perEvent: "event",
  perGuest: "guest",
  perHour: "hour",
};

const normalizeServiceSlug = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export type PlaceBookingRules = {
  maxCapacity: number;
  minNoticeHours: number;
  reviewDeadlineHours: number;
  paymentDeadlineHours: number;
};

const DEFAULT_BOOKING_RULES: PlaceBookingRules = {
  maxCapacity: 200,
  minNoticeHours: 48,
  reviewDeadlineHours: 24,
  paymentDeadlineHours: 24,
};

/** Loads booking rules from placeSettings with defaults if not yet configured. */
export async function getPlaceBookingRulesService(): Promise<PlaceBookingRules> {
  const row = await db.orm.public.placeSettings
    .select(
      "maxCapacity",
      "minNoticeHours",
      "reviewDeadlineHours",
      "paymentDeadlineHours",
    )
    .first();

  return row ?? DEFAULT_BOOKING_RULES;
}

/** Returns available services from the database mapped for the booking form. */
export async function getAvailableServicesService(): Promise<ServiceType[]> {
  const rows = await db.orm.public.services
    .where({ state: "available" })
    .all();

  return rows.map((s) => ({
    id: String(s.id),
    name: s.name,
    description: s.description,
    price: Number(s.price),
    unit: BILLING_TO_UNIT[s.billingType],
    isMain: s.category === "main",
  }));
}

/** Creates a new customer booking and its selected service items in a transaction. */
export async function createNewBookingService(
  data: BookingData,
): Promise<{ success: true; bookingId: number } | { error: string }> {
  const session = await auth();
  if (!session?.user) {
    return { error: "Sessão expirada. Inicie sessão novamente." };
  }

  const rules = await getPlaceBookingRulesService();
  const minDate = getMinEventDate(new Date(), rules.minNoticeHours);
  if (data.eventDate < minDate) {
    return {
      error: `A data precisa de pelo menos ${rules.minNoticeHours} horas de antecedência.`,
    };
  }

  const guests = Number(data.guests);
  if (!Number.isInteger(guests) || guests < 1 || guests > rules.maxCapacity) {
    return {
      error: `O salão comporta entre 1 e ${rules.maxCapacity} convidados.`,
    };
  }

  const durationHours = getDurationHours(data.startTime, data.endTime);
  if (durationHours <= 0) {
    return { error: "Indique um horário válido para o evento." };
  }

  const startAt = new Date(`${data.eventDate}T${data.startTime}:00+01:00`);
  const endAt = new Date(startAt.getTime() + durationHours * 60 * 60 * 1000);

  const bookedDates = await getPublicBookedDatesService();
  const requestedDays = expandToDayKeys(startAt, endAt);
  if (requestedDays.some((day) => bookedDates.includes(day))) {
    return { error: "A data selecionada já está reservada. Escolha outro dia." };
  }

  const availableServices = await db.orm.public.services
    .where({ state: "available" })
    .all();

  const selectedSet = new Set(data.serviceIds);
  const matchedServices = availableServices.filter(
    (s) =>
      selectedSet.has(String(s.id)) ||
      selectedSet.has(normalizeServiceSlug(s.name)),
  );

  if (
    matchedServices.length === 0 ||
    !matchedServices.some((s) => s.category === "main")
  ) {
    return {
      error: "Os serviços selecionados não estão disponíveis no sistema.",
    };
  }

  const serviceLines = matchedServices.map((s) => {
    const unitPrice = Number(s.price);
    const quantity =
      s.billingType === "perGuest"
        ? guests
        : s.billingType === "perHour"
          ? durationHours
          : 1;
    return {
      serviceId: s.id,
      quantity,
      unitPrice,
      lineTotal: unitPrice * quantity,
    };
  });

  const totalAmount = serviceLines.reduce((sum, l) => sum + l.lineTotal, 0);

  const expiresAt = new Date(
    Date.now() + rules.reviewDeadlineHours * 60 * 60 * 1000,
  );

  const booking = await db.transaction(async (tx) => {
    const created = await tx.orm.public.bookings.create({
      customerId: Number(session.user.id),
      eventName: data.eventName,
      eventType: data.eventType,
      startAt,
      endAt,
      guests,
      notes: data.notes?.trim() || null,
      state: "underReview",
      expiresAt,
      totalAmount: totalAmount.toFixed(2),
    });

    for (const line of serviceLines) {
      await tx.orm.public.bookingServices.create({
        bookingId: created.id,
        serviceId: line.serviceId,
        quantity: line.quantity.toFixed(2),
        unitPrice: line.unitPrice.toFixed(2),
      });
    }

    return created;
  });

  if (session.user.name && session.user.email) {
    await notifyBookingCreation({
      customerName: session.user.name,
      email: session.user.email,
      bookingName: booking.eventName,
      requestedAt: booking.createdAt.toISOString(),
    });
  }

  const admins = await db.orm.public.users
    .where({ role: "admin" })
    .select("name", "email")
    .all();

  await Promise.all(
    admins
      .filter((admin) => Boolean(admin.email))
      .map((admin) =>
        notifyNewBookingRequest({
          adminName: admin.name ?? "Administrador",
          email: admin.email,
          customerName: session.user.name ?? "Cliente",
          bookingName: booking.eventName,
          bookingStartDate: booking.startAt.toISOString(),
          bookingEndDate: booking.endAt.toISOString(),
        }),
      ),
  );

  return { success: true, bookingId: booking.id };
}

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
      .select("eventName", "startAt", "endAt")
      .update({ state: "canceled" });

    if (!updated) return { success: false };

    const { name, email } = session.user;
    if (email) {
      await notifyCanceledBooking({
        customerName: name ?? "cliente",
        email,
        bookingName: updated.eventName,
        bookingStartDate: updated.startAt.toISOString(),
        bookingEndDate: updated.endAt.toISOString(),
      });
    }

    return { success: true };
}