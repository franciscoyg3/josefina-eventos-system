import { z } from "zod";

const hours = (max: number, label: string) =>
    z
        .number({ error: "Insira um número" })
        .int("Deve ser um número inteiro")
        .min(1, "O mínimo é 1 hora")
        .max(max, `O máximo é ${max} horas (${label})`);

export const PlaceInfoSchema = z.object({
    name: z
        .string({ error: "O nome é obrigatório." })
        .trim()
        .min(2, "O nome deve ter pelo menos 2 caracteres")
        .max(30, "O nome é demasiado longo"),

    maxCapacity: z
        .number({ error: "Insira um número" })
        .int("Deve ser um número inteiro")
        .min(1, "A capacidade mínima é 1")
        .max(5000, "Capacidade demasiado alta"),

    email: z.email("E-mail inválido").toLowerCase(),

    phone: z
        .string({ error: "O telefone é obrigatório." })
        .trim()
        .transform((v) => v.replace(/[\s-]/g, ""))
        .pipe(z.string().regex(/^(\+?244)?9\d{8}$/, "Número de telefone inválido"))
        .transform((v) => "+244" + v.replace(/^\+?244/, "")),

    address: z
        .string({ error: "O endereço é obrigatório." })
        .trim()
        .min(5, "Insira a morada completa")
        .max(60, "A morada é demasiado longa"),

    minNoticeHours: hours(720, "30 dias"),
    reviewDeadlineHours: hours(168, "7 dias"),
    paymentDeadlineHours: hours(168, "7 dias"),
});

export type PlaceInfoData = z.input<typeof PlaceInfoSchema>;