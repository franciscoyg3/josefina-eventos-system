import { z } from "zod";

const hasMaxTwoDecimals = (val: number) =>
    Number.isInteger(Number((val * 100).toFixed(6)));

const BillingTypeEnum = z.enum(["per_guest", "per_event"], {
    error: "Selecione um tipo de cobrança válido.",
});

export const ServiceSchema = z.object({
    name: z
        .string()
        .trim()
        .min(5, "O nome deve ter pelo menos 5 caracteres.")
        .max(60, "O nome deve ter no máximo 60 caracteres."),

    category: z
        .string()
        .trim()
        .min(3, "A categoria deve ter pelo menos 3 caracteres.")
        .max(30, "A categoria deve ter no máximo 30 caracteres."),

    price: z
        .number()
        .nonnegative("O preço não pode ser negativo.")
        .max(1_000_000_000, "O preço excede o limite máximo permitido.")
        .refine(hasMaxTwoDecimals, {
            message: "O preço deve ter no máximo 2 casas decimais.",
        }),
    billingType: BillingTypeEnum,
    description: z
        .string()
        .trim()
        .min(10, "A descrição deve ter pelo menos 10 caracteres.")
        .max(120, "A descrição deve ter no máximo 120 caracteres."),
});

export type ServiceInput = z.infer<typeof ServiceSchema>;