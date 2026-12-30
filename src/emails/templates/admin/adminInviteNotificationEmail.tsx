import { Button, Section, Text } from "@react-email/components";
import { EmailLayout, brand, fonts } from "@/emails/components/emailLayout";
import { formatDate } from "@/emails/utils/dataFormatter";

export const adminInviteNotificationSubject =
  "Convite de administrador enviado — Josefina Eventos";

const paragraphStyle = {
  fontFamily: fonts.sans,
  fontSize: 15,
  lineHeight: "26px",
  color: brand.text,
  margin: "0 0 16px",
};

export function AdminInviteNotificationEmail({
  adminName,
  invitedEmail,
  invitedAt,
  usersUrl,
}: {
  adminName: string;
  invitedEmail: string;
  invitedAt: string;
  usersUrl: string;
}) {
  return (
    <EmailLayout
      preview={`Convite de administrador enviado para ${invitedEmail} em ${formatDate(invitedAt)}.`}
    >
      <Text
        style={{
          fontSize: 16,
          lineHeight: "28px",
          color: brand.text,
          textAlign: "center",
          margin: "0 0 16px",
        }}
      >
        Convite de administrador enviado
      </Text>

      <Text style={paragraphStyle}>Olá, {adminName}.</Text>

      <Text style={paragraphStyle}>
        Informamos que foi realizado um convite para um novo administrador na
        plataforma da Josefina Eventos:
      </Text>

      <Text style={paragraphStyle}>
        • <strong>E-mail convidado:</strong> {invitedEmail}
        <br />• <strong>Data e hora:</strong> {formatDate(invitedAt)}
      </Text>

      <Text style={paragraphStyle}>
        Pode acompanhar o estado do convite na secção de utilizadores do painel
        de administração.
      </Text>

      <Section style={{ textAlign: "center", margin: "28px 0 8px" }}>
        <Button
          href={usersUrl}
          style={{
            backgroundColor: brand.cta,
            color: "#ffffff",
            fontFamily: fonts.sans,
            fontSize: 12,
            fontWeight: 600,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            textDecoration: "none",
            padding: "12px 26px",
            borderRadius: "4px",
            display: "inline-block",
          }}
        >
          Ver utilizadores
        </Button>
      </Section>
    </EmailLayout>
  );
}
