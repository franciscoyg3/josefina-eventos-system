import { Button, Section, Text } from "@react-email/components";
import { brand, EmailLayout, fonts } from "@/emails/components/emailLayout";
import { formatDate } from "@/emails/utils/dataFormatter";

export type ProfileUpdatedEmailProps = {
  data: {
    customerName: string;
    changedAt: string;
    profileUrl: string;
  }
};

export const profileUpdatedEmailSubject =
  "Os seus dados pessoais foram alterados";

export function UpdatePersonalInfoEmail ({ data: {
  customerName,
  changedAt,
  profileUrl,
}}: ProfileUpdatedEmailProps) {
    return (
      <EmailLayout preview="As suas informações pessoais foram alteradas.">
        <Text
          style={{
            fontSize: 16,
            lineHeight: "28px",
            color: brand.text,
            textAlign: "center",
            margin: 0,
          }}
        >
          Dados atualizados
        </Text>

        <Text
          style={{
            fontFamily: fonts.sans,
            fontSize: 15,
            lineHeight: "26px",
            color: brand.text,
            margin: "0 0 16px",
          }}
        >
          Olá, {customerName}.
        </Text>
        <Text
          style={{
            fontFamily: fonts.sans,
            fontSize: 15,
            lineHeight: "26px",
            color: brand.text,
            margin: "0 0 16px",
          }}
        >
          Os dados pessoais da sua conta na Josefina Eventos foram alterados em{" "}
          {formatDate(changedAt)}.
        </Text>

        <Text
          style={{
            fontFamily: fonts.sans,
            fontSize: 15,
            lineHeight: "26px",
            color: brand.text,
            margin: "0 0 16px",
          }}
        >
          Se não reconhece esta alteração, proteja a sua conta e contacte-nos
          através de {brand.email}.
        </Text>

        <Section style={{ textAlign: "center", margin: "28px 0 8px" }}>
          <Button
            href={profileUrl}
            style={{
              backgroundColor: brand.cta,
              color: "#ffffff",
              fontFamily: fonts.sans,
              fontSize: 12,
              fontWeight: 600,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              textDecoration: "none",
              padding: "16px 32px",
              borderRadius: 2,
            }}
          >
            Ver o meu perfil
          </Button>
        </Section>
      </EmailLayout>
    );
}