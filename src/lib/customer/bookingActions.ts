"use server";

import {
  cancelCustomerBookingService,
  getCustomerBookingsService,
  getBookedDatesService,
} from "@/services/customer/customerBookings";

export async function getCustomerBookingsAction () {
  return await getCustomerBookingsService();
}

export async function getBookedDatesAction () {
  return await getBookedDatesService();
}

export type BookedDates = NonNullable<Awaited<ReturnType<typeof getBookedDatesAction>>>;

export async function cancelCustomerBookingAction (bookingId: number) {
    const { success } = await cancelCustomerBookingService(bookingId);

    return success
    ? { success: true, message: "Reserva cancelada com sucesso!" }
    : { success: false, message: "Não foi possível cancelar a reserva." };
}

export type Booking = NonNullable<
  Awaited<ReturnType<typeof getCustomerBookingsAction>>
>[number];
