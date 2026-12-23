import { Text } from "@react-email/components";
import { EmailLayout } from "@/emails/components/emailLayout";
import { brand, fonts } from "@/emails/components/emailLayout";
import { formatDate } from "@/emails/utils/dataFormatter";

export const passwordChangeSubject =
  "A sua palavra-passe foi alterada — Josefina Eventos";

export function UpdatePasswordEmail({
  name,
  email,
  changedAt,
}: {
  name: string;
  email: string;
  changedAt: string;
}) {
  return (
    <EmailLayout preview="A palavra-passe da sua conta na Josefina Eventos foi alterada.">
      <Text
        style={{
          fontSize: 16,
          lineHeight: "28px",
          color: brand.text,
          textAlign: "center",
          margin: "0 0 16px",
        }}
      >
        Palavra-passe alterada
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
        Olá, {name}.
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
        A palavra-passe da sua conta na Josefina Eventos ({email}) foi alterada
        em {formatDate(changedAt)}.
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
        Se não reconhece esta alteração, recomendamos que redefina a sua
        palavra-passe de imediato e nos contacte através de {brand.email}.
      </Text>
    </EmailLayout>
  );
}