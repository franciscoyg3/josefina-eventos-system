import { brand, EmailLayout } from "@/emails/components/emailLayout";
import { Text, Button } from "@react-email/components";

type WelcomeEmailProps = {
  customerName: string;
  appUrl: string;
};

export const welcomeEmailSubject = "Bem-vindo(a) à Josefina Eventos";

export function WelcomeEmail({ customerName, appUrl }: WelcomeEmailProps) {
  const text = { color: brand.text, fontSize: 15, lineHeight: "24px" };

  return (
    <EmailLayout preview="A sua conta foi criada com sucesso.">
      <Text
        style={{
          color: brand.text,
          fontSize: 22,
          fontWeight: 700,
          margin: "0 0 16px",
        }}
      >
        Bem-vindo(a), {customerName}
      </Text>
      <Text style={text}>
        A sua conta na Josefina Eventos foi criada com sucesso. A partir de
        agora pode reservar o nosso salão para o seu próximo evento de forma
        simples e rápida.
      </Text>
      <Text style={text}>Com a sua conta, pode:</Text>
      <Text style={{ ...text, margin: "0 0 4px" }}>
        • Consultar as datas disponíveis
      </Text>
      <Text style={{ ...text, margin: "0 0 4px" }}>
        • Fazer o seu pedido de reserva
      </Text>
      <Text style={{ ...text, margin: "0 0 20px" }}>
        • Acompanhar o estado de cada pedido
      </Text>
      <Button
        href={appUrl}
        style={{
          backgroundColor: brand.gold,
          color: "#ffffff",
          borderRadius: 6,
          padding: "12px 24px",
          fontSize: 15,
          fontWeight: 600,
          textDecoration: "none",
        }}
      >
        Fazer a minha primeira reserva
      </Button>

      <Text style={{ ...text, marginTop: 24 }}>
        Caso tenha alguma dúvida, basta responder a este email.
      </Text>
    </EmailLayout>
  );
}