import { Button, Section, Text } from "@react-email/components";
import { EmailLayout, brand, fonts } from "@/emails/components/emailLayout";
import { formatDateRange } from "@/emails/utils/dataFormatter";

export const cancelBookingSubject = "Reserva cancelada — Josefina Eventos";

export function CancelBookingEmail({
  customerName,
  bookingName,
  bookingStartDate,
  bookingEndDate,
  bookingsUrl,
}: {
  customerName: string;
  bookingName: string;
  bookingStartDate: string;
  bookingEndDate: string;
  bookingsUrl: string;
}) {
  return (
    <EmailLayout
      preview={`A reserva "${bookingName}" ${formatDateRange(bookingStartDate, bookingEndDate)} foi cancelada.`}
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
        Reserva cancelada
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
        Confirmamos o cancelamento da reserva <strong>{bookingName}</strong>,
        agendada para <strong>{formatDateRange(bookingStartDate, bookingEndDate)}</strong>,
        na Josefina Eventos.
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
        Este pedido foi encerrado e a data já foi libertada na nossa agenda.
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
        Se precisar de agendar um novo evento ou tiver alguma dúvida, entre em
        contacto através de {brand.email}.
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
