import { Button, Section, Text } from "@react-email/components";
import { EmailLayout, brand, fonts } from "@/emails/components/emailLayout";
import { formatDateRange } from "@/emails/utils/dataFormatter";

export const acceptedBookingSubject =
  "Pedido de reserva aceite — Josefina Eventos";

export function AcceptedBookingEmail({
  adminName,
  bookingName,
  bookingStartDate,
  bookingEndDate,
  reservationsUrl,
}: {
  adminName: string;
  bookingName: string;
  bookingStartDate: string;
  bookingEndDate: string;
  reservationsUrl: string;
}) {
  return (
    <EmailLayout
      preview={`O pedido de reserva "${bookingName}" (${formatDateRange(bookingStartDate, bookingEndDate)}) foi aceite.`}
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
        Pedido de reserva aceite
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
        Informamos que o pedido de reserva <strong>{bookingName}</strong>,
        agendado <strong>{formatDateRange(bookingStartDate, bookingEndDate)}</strong>,
        foi aceite na plataforma da Josefina Eventos.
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
        • <strong>Reserva:</strong> {bookingName}
        <br />• <strong>Data:</strong>{" "}
        {formatDateRange(bookingStartDate, bookingEndDate)}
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
        Pode consultar os detalhes desta reserva no painel de administração.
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
