import {
  Body,
  Container,
  Head,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import type { ReactNode } from "react";

export const brand = {
  name: "Josefina Eventos",
  primary: "#b8893b",
  text: "#1f2937",
  muted: "#6b7280",
  background: "#f4f4f5",
};

type EmailLayoutProps = {
  preview: string;
  children: ReactNode;
};

export function EmailLayout({ preview, children }: EmailLayoutProps) {
  return (
    <Html lang="pt">
      <Head />
      <Preview>{preview}</Preview>
      <Body
        style={{
          backgroundColor: brand.background,
          fontFamily: "Helvetica, Arial, sans-serif",
          margin: 0,
          padding: "24px 0",
        }}
      >
        <Container
          style={{
            backgroundColor: "#ffffff",
            borderRadius: 8,
            maxWidth: 560,
            margin: "0 auto",
            overflow: "hidden",
          }}
        >
          <Section style={{ backgroundColor: brand.primary, padding: "20px 32px" }}>
            <Text
              style={{ color: "#ffffff", fontSize: 20, fontWeight: 700, margin: 0 }}
            >
              {brand.name}
            </Text>
          </Section>

          <Section style={{ padding: "32px" }}>{children}</Section>

          <Hr style={{ borderColor: "#e5e7eb", margin: 0 }} />
          <Section style={{ padding: "16px 32px" }}>
            <Text style={{ color: brand.muted, fontSize: 12, margin: 0 }}>
              © {new Date().getFullYear()} {brand.name}. Luanda, Angola.
              <br />
              Recebeste este email porque tens uma conta na nossa plataforma.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}