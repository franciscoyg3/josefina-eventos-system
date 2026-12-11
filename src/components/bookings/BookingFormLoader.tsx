import { connection } from "next/server";
import BookingForm from "@/components/bookings/BookingForm";
import { getMinEventDate } from "@/lib/validations/bookings/booking";
import {
    getAvailableServicesService,
    getBookedDatesService,
} from "@/services/customer/customerBookings";

const DATE_KEY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export default async function BookingFormLoader({
    searchParams,
}: {
    searchParams: Promise<{ date?: string }>;
}) {
    await connection();
    const [{ date }, bookedDates, services] = await Promise.all([
        searchParams,
        getBookedDatesService(),
        getAvailableServicesService(),
    ]);

    const minDate = getMinEventDate();
    const initialDate =
        date &&
        DATE_KEY_REGEX.test(date) &&
        date >= minDate &&
        !bookedDates.includes(date)
            ? date
            : "";

    return (
        <BookingForm
            initialDate={initialDate}
            minDate={minDate}
            bookedDates={bookedDates}
            services={services}
        />
    );
}