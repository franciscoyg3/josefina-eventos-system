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
  tagline: "Onde a elegância encontra a perfeição.",
  address: "Rua da Farmácia Central, Talatona, Luanda",
  email: "geral@josefinaeventos.ao",
  phone: "+244942006034",
  gold: "#8a6d1f",
  cta: "#3f3f3f",
  text: "#4b4b4b",
  muted: "#8a8a8a",
  border: "#e8e4da",
  background: "#f7f5f0",
  surface: "#ffffff",
};

export const fonts = {
  serif: "'Cormorant Garamond', Georgia, 'Times New Roman', serif",
  sans: "Inter, Helvetica, Arial, sans-serif",
};

type EmailLayoutProps = {
  preview: string;
  children: ReactNode;
};

const footerText = {
  fontFamily: fonts.sans,
  fontSize: 12,
  lineHeight: "20px",
  color: brand.muted,
  margin: "0 0 8px",
};

export function EmailLayout({ preview, children }: EmailLayoutProps) {
  return (
    <Html lang="pt">
      <Head>
        <meta name="color-scheme" content="light" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500&family=Inter:wght@400;600&display=swap"
          rel="stylesheet"
        />
      </Head>
      <Preview>{preview}</Preview>
      <Body
        style={{
          backgroundColor: brand.background,
          fontFamily: fonts.sans,
          margin: 0,
          padding: "32px 12px",
        }}
      >
        <Container
          style={{
            backgroundColor: brand.surface,
            border: `1px solid ${brand.border}`,
            borderRadius: 4,
            maxWidth: 580,
            margin: "0 auto",
          }}
        >
          <Section style={{ padding: "36px 32px 0", textAlign: "center" }}>
            <Text
              style={{
                fontFamily: fonts.serif,
                fontSize: 30,
                color: brand.gold,
                margin: 0,
              }}
            >
              {brand.name}
            </Text>
          </Section>
          <Hr style={{ borderColor: brand.border, margin: "28px 0 0" }} />

          <Section style={{ padding: "40px 40px 32px" }}>{children}</Section>

          <Hr style={{ borderColor: brand.border, margin: 0 }} />
          <Section style={{ padding: "28px 32px", textAlign: "center" }}>
            <Text
              style={{
                fontFamily: fonts.serif,
                fontSize: 20,
                color: brand.gold,
                margin: "0 0 4px",
              }}
            >
              {brand.name}
            </Text>
            <Text style={footerText}>{brand.tagline}</Text>
            <Text style={footerText}>
              {brand.address}
              <br />
              {brand.email} · {brand.phone}
            </Text>
            <Text style={{ ...footerText, fontSize: 11, margin: "16px 0 0" }}>
              © {new Date().getFullYear()} {brand.name}. Recebeste este email
              porque tens uma conta na nossa plataforma.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}