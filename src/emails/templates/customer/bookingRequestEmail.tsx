import { Button, Section, Text } from "@react-email/components";
import { EmailLayout, brand, fonts } from "@/emails/components/emailLayout";
import { formatDate } from "@/emails/utils/dataFormatter";

export const bookingRequestSubject =
  "Pedido de reserva recebido — Josefina Eventos";

export function BookingRequestEmail({
  customerName,
  bookingName,
  requestedAt,
  bookingsUrl,
}: {
  customerName: string;
  bookingName: string;
  requestedAt: string;
  bookingsUrl: string;
}) {
  return (
    <EmailLayout
      preview={`O seu pedido de reserva para "${bookingName}" foi efetuado em ${formatDate(requestedAt)}.`}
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
        Pedido de reserva recebido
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
        Informamos que o seu pedido de reserva para o evento{" "}
        <strong>{bookingName}</strong> foi efetuado em{" "}
        {formatDate(requestedAt)}, na Josefina Eventos.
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
        O pedido encontra-se atualmente em análise. Assim que a nossa equipa
        concluir a verificação, receberá uma atualização sobre o estado da
        reserva.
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
        Se não reconhece este pedido ou tiver alguma dúvida, entre em contacto
        através de {brand.email}.
      </Text>

      <Section style={{ textAlign: "center", margin: "28px 0 8px" }}>
        <Button
          href={bookingsUrl}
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
          Ver as minhas reservas
        </Button>
      </Section>
    </EmailLayout>
  );
}
