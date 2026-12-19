import "server-only";
import nodemailer from "nodemailer";
import { ReactElement } from "react";
import { render } from "@react-email/components";

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

type SendEmailProps = {
    to: string | string[];
    subject: string;
    react: ReactElement
} 

export async function sendEmail ({ to, subject, react }: SendEmailProps) {
    try {
        const html = await render(react);

        const info = await transporter.sendMail({
          from: {
            name: "Josefina Eventos",
            address: process.env.GMAIL_USER!,
          },
          to,
          subject,
          html,
        });

        return { success: true as const, id: info.messageId };
    } catch (error) {
        return { success: false as const, error: "Falha ao enviar o email" };  
    }
}