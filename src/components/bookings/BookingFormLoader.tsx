import BookingForm from "@/components/bookings/BookingForm";

export default async function BookingFormLoader({
    searchParams,
}: {
    searchParams: Promise<{ date?: string }>;
}) {
    const { date } = await searchParams;

    return (
        <BookingForm
        />
    );
}