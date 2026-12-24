import { Button, Section, Text } from "@react-email/components";
import { EmailLayout, brand, fonts } from "@/emails/components/emailLayout";
import { formatDate } from "@/emails/utils/dataFormatter";
import { formatKwanza } from "@/lib/admin/format";

export const createdServiceSubject =
  "Novo serviço criado — Josefina Eventos";

export function CreatedServiceEmail({
  adminName,
  serviceName,
  servicePrice,
  createdAt,
  servicesUrl,
}: {
  adminName: string;
  serviceName: string;
  servicePrice: number;
  createdAt: string;
  servicesUrl: string;
}) {
  const formattedPrice = formatKwanza(servicePrice);

  return (
    <EmailLayout
      preview={`Foi criado o serviço "${serviceName}" com o preço de ${formattedPrice}.`}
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
        Novo serviço criado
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
        Olá, {adminName}.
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
        Informamos que foi criado um novo serviço na plataforma da Josefina
        Eventos em {formatDate(createdAt)}:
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
        • <strong>Serviço:</strong> {serviceName}
        <br />• <strong>Preço:</strong> {formattedPrice}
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
        Pode consultar ou gerir os detalhes deste serviço no painel de
        administração.
      </Text>

      <Section style={{ textAlign: "center", margin: "28px 0 8px" }}>
        <Button
          href={servicesUrl}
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
          Ver serviços
        </Button>
      </Section>
    </EmailLayout>
  );
}
