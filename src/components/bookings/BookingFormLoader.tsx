import { connection } from "next/server";
import BookingForm from "@/components/bookings/BookingForm";
import { getMinEventDate } from "@/lib/validations/bookings/booking";
import {
    getAvailableServicesService,
    getBookedDatesService,
    getPlaceBookingRulesService,
} from "@/services/customer/customerBookings";

const DATE_KEY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export default async function BookingFormLoader({
    searchParams,
}: {
    searchParams: Promise<{ date?: string }>;
}) {
    await connection();
    const [{ date }, bookedDates, services, rules] = await Promise.all([
        searchParams,
        getBookedDatesService(),
        getAvailableServicesService(),
        getPlaceBookingRulesService(),
    ]);

    const minDate = getMinEventDate(new Date(), rules.minNoticeHours);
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
            minNoticeHours={rules.minNoticeHours}
            maxCapacity={rules.maxCapacity}
            bookedDates={bookedDates}
            services={services}
        />
    );
}
