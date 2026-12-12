"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  createBookingSchema,
  type BookingData,
} from "@/lib/validations/bookings/booking";
import {
  cancelCustomerBookingService,
  getCustomerBookingsService,
  getBookedDatesService,
  getPlaceBookingRulesService,
  createNewBookingService,
} from "@/services/customer/customerBookings";

export async function createNewBookingAction(data: BookingData) {
  const rules = await getPlaceBookingRulesService();
  const parsed = createBookingSchema({
    minNoticeHours: rules.minNoticeHours,
    maxCapacity: rules.maxCapacity,
  }).safeParse(data);
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  const result = await createNewBookingService(parsed.data);
  if ("error" in result) {
    return { error: result.error };
  }

  revalidatePath("/customer/bookings");
  revalidatePath("/customer/calendar");
  revalidatePath("/reservations");

  return { success: "Pedido de reserva enviado com sucesso!" };
}

export async function getCustomerBookingsAction () {
  return await getCustomerBookingsService();
}

export async function getBookedDatesAction () {
  return await getBookedDatesService();
}

export type BookedDates = string[];

export async function cancelCustomerBookingAction (bookingId: number) {
    const { success } = await cancelCustomerBookingService(bookingId);

    return success
    ? { success: true, message: "Reserva cancelada com sucesso!" }
    : { success: false, message: "Não foi possível cancelar a reserva." };
}

export type Booking = NonNullable<
  Awaited<ReturnType<typeof getCustomerBookingsAction>>
>[number];
