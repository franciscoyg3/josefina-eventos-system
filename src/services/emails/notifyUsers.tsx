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
import {
  CreatedServiceEmail,
  createdServiceSubject,
} from "@/emails/templates/admin/createdServiceEmail";
import {
  AcceptedBookingEmail,
  acceptedBookingSubject,
} from "@/emails/templates/admin/acceptedBookingEmail";
import {
  RefusedBookingEmail,
  refusedBookingSubject,
} from "@/emails/templates/admin/refusedBookingEmail";
import {
  DeletedServiceEmail,
  deletedServiceSubject,
} from "@/emails/templates/admin/deletedServiceEmail";
import {
  UnavailableServiceEmail,
  unavailableServiceSubject,
} from "@/emails/templates/admin/unavailableServiceEmail";
import {
  NewBookingRequestEmail,
  newBookingRequestSubject,
} from "@/emails/templates/admin/newBookingRequestEmail";
import {
  AvailableServiceEmail,
  availableServiceSubject,
} from "@/emails/templates/admin/availableServiceEmail";
import {
  InviteAdminEmail,
  inviteAdminSubject,
} from "@/emails/templates/admin/inviteAdminEmail";
import {
  AdminInviteNotificationEmail,
  adminInviteNotificationSubject,
} from "@/emails/templates/admin/adminInviteNotificationEmail";
import {
  ResetPasswordEmail,
  resetPasswordSubject,
} from "@/emails/templates/resetPasswordEmail";

const appUrl = process.env.AUTH_URL!;
const profileUrl = process.env.AUTH_URL! + "/customer/profile";
const bookingsUrl = process.env.AUTH_URL! + "/customer/bookings";
const adminServicesUrl = process.env.AUTH_URL! + "/admin/services";
const adminReservationsUrl = process.env.AUTH_URL! + "/admin/reservations";
const adminUsersUrl = process.env.AUTH_URL! + "/admin/users";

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

export async function notifyCreatedService({
  adminName,
  email,
  serviceName,
  servicePrice,
  createdAt,
}: {
  adminName: string;
  email: string;
  serviceName: string;
  servicePrice: number;
  createdAt: string;
}) {
  return await sendEmail({
    to: email,
    subject: createdServiceSubject,
    react: (
      <CreatedServiceEmail
        adminName={adminName}
        serviceName={serviceName}
        servicePrice={servicePrice}
        createdAt={createdAt}
        servicesUrl={adminServicesUrl}
      />
    ),
  });
}

export async function notifyAcceptedBooking({
  adminName,
  email,
  bookingName,
  bookingStartDate,
  bookingEndDate,
}: {
  adminName: string;
  email: string;
  bookingName: string;
  bookingStartDate: string;
  bookingEndDate: string;
}) {
  return await sendEmail({
    to: email,
    subject: acceptedBookingSubject,
    react: (
      <AcceptedBookingEmail
        adminName={adminName}
        bookingName={bookingName}
        bookingStartDate={bookingStartDate}
        bookingEndDate={bookingEndDate}
        reservationsUrl={adminReservationsUrl}
      />
    ),
  });
}

export async function notifyAvailableService({
  adminName,
  email,
  serviceName,
  servicePrice,
  updatedAt,
}: {
  adminName: string;
  email: string;
  serviceName: string;
  servicePrice: number;
  updatedAt: string;
}) {
  return await sendEmail({
    to: email,
    subject: availableServiceSubject,
    react: (
      <AvailableServiceEmail
        adminName={adminName}
        serviceName={serviceName}
        servicePrice={servicePrice}
        updatedAt={updatedAt}
        servicesUrl={adminServicesUrl}
      />
    ),
  });
}

export async function notifyRefusedBooking({
  adminName,
  email,
  bookingName,
  reason,
  refusedAt,
}: {
  adminName: string;
  email: string;
  bookingName: string;
  reason: string;
  refusedAt: string;
}) {
  return await sendEmail({
    to: email,
    subject: refusedBookingSubject,
    react: (
      <RefusedBookingEmail
        adminName={adminName}
        bookingName={bookingName}
        reason={reason}
        refusedAt={refusedAt}
        reservationsUrl={adminReservationsUrl}
      />
    ),
  });
}

export async function notifyDeletedService({
  adminName,
  email,
  serviceName,
  servicePrice,
  deletedAt,
}: {
  adminName: string;
  email: string;
  serviceName: string;
  servicePrice: number;
  deletedAt: string;
}) {
  return await sendEmail({
    to: email,
    subject: deletedServiceSubject,
    react: (
      <DeletedServiceEmail
        adminName={adminName}
        serviceName={serviceName}
        servicePrice={servicePrice}
        deletedAt={deletedAt}
        servicesUrl={adminServicesUrl}
      />
    ),
  });
}

export async function notifyUnavailableService({
  adminName,
  email,
  serviceName,
  servicePrice,
  updatedAt,
}: {
  adminName: string;
  email: string;
  serviceName: string;
  servicePrice: number;
  updatedAt: string;
}) {
  return await sendEmail({
    to: email,
    subject: unavailableServiceSubject,
    react: (
      <UnavailableServiceEmail
        adminName={adminName}
        serviceName={serviceName}
        servicePrice={servicePrice}
        updatedAt={updatedAt}
        servicesUrl={adminServicesUrl}
      />
    ),
  });
}

export async function notifyNewBookingRequest({
  adminName,
  email,
  customerName,
  bookingName,
  bookingStartDate,
  bookingEndDate,
}: {
  adminName: string;
  email: string;
  customerName: string;
  bookingName: string;
  bookingStartDate: string;
  bookingEndDate: string;
}) {
  return await sendEmail({
    to: email,
    subject: newBookingRequestSubject,
    react: (
      <NewBookingRequestEmail
        adminName={adminName}
        customerName={customerName}
        bookingName={bookingName}
        bookingStartDate={bookingStartDate}
        bookingEndDate={bookingEndDate}
        reservationsUrl={adminReservationsUrl}
      />
    ),
  });
}

export async function notifyAdminInvite({
  email,
  token,
  invitedByName,
}: {
  email: string;
  token: string;
  invitedByName?: string;
}) {
  const inviteUrl = `${appUrl}/accept-invite?token=${encodeURIComponent(token)}`;
  return await sendEmail({
    to: email,
    subject: inviteAdminSubject,
    react: (
      <InviteAdminEmail inviteUrl={inviteUrl} invitedByName={invitedByName} />
    ),
  });
}

export async function notifyAdminInviteSent({
  adminName,
  email,
  invitedEmail,
  invitedAt,
}: {
  adminName: string;
  email: string;
  invitedEmail: string;
  invitedAt: string;
}) {
  return await sendEmail({
    to: email,
    subject: adminInviteNotificationSubject,
    react: (
      <AdminInviteNotificationEmail
        adminName={adminName}
        invitedEmail={invitedEmail}
        invitedAt={invitedAt}
        usersUrl={adminUsersUrl}
      />
    ),
  });
}

export async function notifyPasswordReset({
  name,
  email,
  token,
}: {
  name: string;
  email: string;
  token: string;
}) {
  const resetUrl = `${appUrl}/reset-password?token=${encodeURIComponent(token)}`;
  return await sendEmail({
    to: email,
    subject: resetPasswordSubject,
    react: <ResetPasswordEmail name={name} resetUrl={resetUrl} />,
  });
}
