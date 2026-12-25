import { z } from "zod";

const hours = (max: number, label: string) =>
    z
        .number({ error: "Insira um número" })
        .int("Deve ser um número inteiro")
        .min(1, "O mínimo é 1 hora")
        .max(max, `O máximo é ${max} horas (${label})`);

export const PlaceInfoSchema = z.object({
    maxCapacity: z
        .number({ error: "Insira um número" })
        .int("Deve ser um número inteiro")
        .min(1, "A capacidade mínima é 1")
        .max(5000, "Capacidade demasiado alta"),
    minNoticeHours: hours(720, "30 dias"),
    reviewDeadlineHours: hours(168, "7 dias"),
    paymentDeadlineHours: hours(168, "7 dias"),
});

export type PlaceInfoData = z.input<typeof PlaceInfoSchema>;