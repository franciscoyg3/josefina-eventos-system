import { WelcomeEmail, welcomeEmailSubject } from "@/emails/welcomeEmail";
import { sendEmail } from "@/lib/email";

const appUrl = process.env.AUTH_URL!;

export async function notifyWelcome ({ name, email }: { name: string, email: string }) {
    return await sendEmail({
      to: email,
      subject: welcomeEmailSubject,
      react: <WelcomeEmail customerName={name} appUrl={appUrl} />,
    });
}