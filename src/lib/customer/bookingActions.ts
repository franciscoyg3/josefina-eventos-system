"use server";

import { cancelCustomerBookingService, getCustomerBookingsService } from "@/services/customer/customerBookings";

export async function getCustomerBookingsAction () {
  return await getCustomerBookingsService();
}

export async function cancelCustomerBookingAction (bookingId: number) {
    const { success } = await cancelCustomerBookingService(bookingId);

    return success
    ? { success: true, message: "Reserva cancelada com sucesso!" }
    : { success: false, message: "Não foi possível cancelar a reserva." };
}

export type Booking = NonNullable<
  Awaited<ReturnType<typeof getCustomerBookingsAction>>
>[number];
