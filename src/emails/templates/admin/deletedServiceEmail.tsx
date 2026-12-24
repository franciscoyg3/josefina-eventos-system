import { Button, Section, Text } from "@react-email/components";
import { EmailLayout, brand, fonts } from "@/emails/components/emailLayout";
import { formatDate } from "@/emails/utils/dataFormatter";
import { formatKwanza } from "@/lib/admin/format";

export const deletedServiceSubject = "Serviço eliminado — Josefina Eventos";

export function DeletedServiceEmail({
  adminName,
  serviceName,
  servicePrice,
  deletedAt,
  servicesUrl,
}: {
  adminName: string;
  serviceName: string;
  servicePrice: number;
  deletedAt: string;
  servicesUrl: string;
}) {
  const formattedPrice = formatKwanza(servicePrice);

  return (
    <EmailLayout
      preview={`O serviço "${serviceName}" (${formattedPrice}) foi eliminado.`}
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
        Serviço eliminado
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
        Informamos que o serviço <strong>{serviceName}</strong> foi eliminado da
        plataforma da Josefina Eventos em {formatDate(deletedAt)}:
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
        Pode consultar os restantes serviços disponíveis no painel de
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
