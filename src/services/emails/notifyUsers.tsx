import { WelcomeEmail, welcomeEmailSubject } from "@/emails/welcomeEmail";
import { UpdatePersonalInfoEmail, profileUpdatedEmailSubject } from "@/emails/updatePersonalInfoEmail";
import {
  UpdatePasswordEmail,
  passwordChangeSubject,
} from "@/emails/updatePasswordEmail";
import { sendEmail } from "@/lib/email";

const appUrl = process.env.AUTH_URL!;
const profileUrl = process.env.AUTH_URL! + "/customer/profile";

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

export async function notifyPasswordChange({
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