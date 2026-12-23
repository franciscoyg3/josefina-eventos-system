import { WelcomeEmail, welcomeEmailSubject } from "@/emails/templates/welcomeEmail";
import { UpdatePersonalInfoEmail, profileUpdatedEmailSubject } from "@/emails/templates/customer/updatePersonalInfoEmail";
import {
  UpdatePasswordEmail,
  passwordChangeSubject,
} from "@/emails/templates/customer/updatePasswordEmail";
import {
  BookingRequestEmail,
  bookingRequestSubject,
} from "@/emails/templates/customer/bookingRequestEmail";
import { sendEmail } from "@/lib/email";
import { CancelBookingEmail, cancelBookingSubject } from "@/emails/templates/customer/cancelBookingEmail";

const appUrl = process.env.AUTH_URL!;
const profileUrl = process.env.AUTH_URL! + "/customer/profile";
const bookingsUrl = process.env.AUTH_URL! + "/customer/bookings";

type NotifyPersonalDataChangeProps = {
  customerName: string;
  customerEmail: string;
  changedAt: string;
};

export async function notifyWelcome ({ name, email }: { name: string, email: string }) {
    return await sendEmail({
      to: email,
      subject: welcomeEmailSubject,
      react: <WelcomeEmail customerName={name} appUrl={appUrl} />,
    });
}

export async function notifyPersonalDataChange ({
  customerName,
  customerEmail,
  changedAt,
}: NotifyPersonalDataChangeProps) {
  return await sendEmail({
    to: customerEmail,
    subject: profileUpdatedEmailSubject,
    react: (
      <UpdatePersonalInfoEmail
        data={{ customerName, changedAt, profileUrl }}
      />
    ),
  });
}

export async function notifyPasswordChange ({
  name,
  email,
  changedAt,
}: {
  name: string,
  email: string,
  changedAt: string,
}) {
  return await sendEmail({
    to: email,
    subject: passwordChangeSubject,
    react: (
      <UpdatePasswordEmail name={name} email={email} changedAt={changedAt} />
    ),
  });
}

export async function notifyCanceledBooking({
  customerName,
  email,
  bookingName,
  bookingStartDate,
  bookingEndDate,
}: {
  customerName: string;
  email: string;
  bookingName: string;
  bookingStartDate: string;
  bookingEndDate: string;
}) {
  return await sendEmail({
    to: email,
    subject: cancelBookingSubject,
    react: (
      <CancelBookingEmail
        customerName={customerName}
        bookingName={bookingName}
        bookingStartDate={bookingStartDate}
        bookingEndDate={bookingEndDate}
        bookingsUrl={bookingsUrl}
      />
    ),
  });
}

export async function notifyBookingCreation ({
  customerName,
  email,
  bookingName,
  requestedAt
}: {
  customerName: string,
  email: string,
  bookingName: string,
  requestedAt: string,
}) {
  return await sendEmail({
    to: email,
    subject: bookingRequestSubject,
    react: <BookingRequestEmail customerName={customerName} bookingName={bookingName} requestedAt={requestedAt} bookingsUrl={bookingsUrl} />,
  })
}