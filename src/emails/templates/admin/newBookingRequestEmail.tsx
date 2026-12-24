import { Button, Section, Text } from "@react-email/components";
import { EmailLayout, brand, fonts } from "@/emails/components/emailLayout";
import { formatDateRange } from "@/emails/utils/dataFormatter";

export const newBookingRequestSubject =
  "Novo pedido de reserva — Josefina Eventos";

export function NewBookingRequestEmail({
  adminName,
  customerName,
  bookingName,
  bookingStartDate,
  bookingEndDate,
  reservationsUrl,
}: {
  adminName: string;
  customerName: string;
  bookingName: string;
  bookingStartDate: string;
  bookingEndDate: string;
  reservationsUrl: string;
}) {
  const dateRange = formatDateRange(bookingStartDate, bookingEndDate);

  return (
    <EmailLayout
      preview={`O cliente ${customerName} criou o pedido de reserva "${bookingName}" (${dateRange}).`}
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
        Novo pedido de reserva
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
        Informamos que o cliente <strong>{customerName}</strong> criou um novo
        pedido de reserva na plataforma da Josefina Eventos:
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
        • <strong>Cliente:</strong> {customerName}
        <br />• <strong>Pedido de reserva:</strong> {bookingName}
        <br />• <strong>Data:</strong> {dateRange}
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
        Pode analisar os detalhes deste pedido e aprovar ou recusar a reserva no
        painel de administração.
      </Text>

      <Section style={{ textAlign: "center", margin: "28px 0 8px" }}>
        <Button
          href={reservationsUrl}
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
          Ver reservas
        </Button>
      </Section>
    </EmailLayout>
  );
}
