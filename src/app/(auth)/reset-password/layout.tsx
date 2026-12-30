import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Redefinir palavra-passe",
};

export default function ResetPasswordLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
