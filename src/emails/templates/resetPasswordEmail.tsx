import { Button, Section, Text } from "@react-email/components";
import { EmailLayout, brand, fonts } from "@/emails/components/emailLayout";

export const resetPasswordSubject =
  "Redefinição de palavra-passe — Josefina Eventos";

const paragraphStyle = {
  fontFamily: fonts.sans,
  fontSize: 15,
  lineHeight: "26px",
  color: brand.text,
  margin: "0 0 16px",
};

export function ResetPasswordEmail({
  name,
  resetUrl,
  expiresInMinutes = 60,
}: {
  name: string;
  resetUrl: string;
  expiresInMinutes?: number;
}) {
  const validityLabel =
    expiresInMinutes === 60 ? "1 hora" : `${expiresInMinutes} minutos`;

  return (
    <EmailLayout preview="Recebemos um pedido para redefinir a palavra-passe da sua conta.">
      <Text
        style={{
          fontSize: 16,
          lineHeight: "28px",
          color: brand.text,
          textAlign: "center",
          margin: "0 0 16px",
        }}
      >
        Redefinição de palavra-passe
      </Text>

      <Text style={paragraphStyle}>Olá, {name}.</Text>

      <Text style={paragraphStyle}>
        Recebemos um pedido para redefinir a palavra-passe da sua conta na
        Josefina Eventos. Clique no botão abaixo para definir uma nova
        palavra-passe:
      </Text>

      <Section style={{ textAlign: "center", margin: "24px 0" }}>
        <Button
          href={resetUrl}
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
          Redefinir palavra-passe
        </Button>
      </Section>

      <Text style={paragraphStyle}>
        Este link é válido durante {validityLabel} e só pode ser usado uma vez.
      </Text>

      <Text style={{ ...paragraphStyle, margin: 0 }}>
        Se não pediu esta alteração, pode ignorar este e-mail com segurança ou
        contactar-nos através de {brand.email}.
      </Text>
    </EmailLayout>
  );
}
