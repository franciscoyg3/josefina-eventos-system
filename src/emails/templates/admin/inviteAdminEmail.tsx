import { Button, Section, Text } from "@react-email/components";
import { EmailLayout, brand, fonts } from "@/emails/components/emailLayout";

export const inviteAdminSubject =
  "Convite para administrador — Josefina Eventos";

export type InviteAdminEmailProps = {
  inviteUrl: string;
  invitedByName?: string;
  expiresInHours?: number;
};

const paragraphStyle = {
  fontFamily: fonts.sans,
  fontSize: 15,
  lineHeight: "26px",
  color: brand.text,
  margin: "0 0 16px",
};

export function InviteAdminEmail({
  inviteUrl,
  invitedByName,
  expiresInHours = 48,
}: InviteAdminEmailProps) {
  return (
    <EmailLayout preview="Foi convidado(a) para aceder ao painel de administração da Josefina Eventos.">
      <Text
        style={{
          fontSize: 16,
          lineHeight: "28px",
          color: brand.text,
          textAlign: "center",
          margin: "0 0 16px",
        }}
      >
        Convite para administrador
      </Text>

      <Text style={paragraphStyle}>Olá</Text>

      <Text style={paragraphStyle}>
        {invitedByName
          ? `O ${invitedByName} convidou-o(a) para fazer parte da equipa de administração da Josefina Eventos.`
          : "Foi convidado(a) para fazer parte da equipa de administração da Josefina Eventos."}
      </Text>

      <Text style={paragraphStyle}>
        Para ativar a sua conta e definir a sua palavra-passe, clique no botão
        abaixo:
      </Text>

      <Section style={{ textAlign: "center", margin: "24px 0" }}>
        <Button
          href={inviteUrl}
          style={{
            backgroundColor: brand.gold,
            color: "#ffffff",
            borderRadius: 6,
            padding: "12px 24px",
            fontFamily: fonts.sans,
            fontSize: 15,
            fontWeight: 600,
            textDecoration: "none",
          }}
        >
          Aceitar convite e definir palavra-passe
        </Button>
      </Section>

      <Text style={paragraphStyle}>
        Este link é válido durante {expiresInHours} horas e só pode ser usado
        uma vez.
      </Text>

      <Text style={{ ...paragraphStyle, margin: 0 }}>
        Se não estava à espera deste convite, pode ignorar este e-mail ou
        contactar-nos através de {brand.email}.
      </Text>
    </EmailLayout>
  );
}
