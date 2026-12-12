import { z } from "zod";

const hasMaxTwoDecimals = (val: number) =>
    Number.isInteger(Number((val * 100).toFixed(6)));

const BillingTypeEnum = z.enum(["perEvent", "perGuest", "perHour"], {
    error: "Selecione um tipo de cobrança válido.",
});

const categoryType = z.enum(["main", "extra"], {
    error: "Selecione um tipo de categoria válido.",
});

export const ServiceSchema = z.object({
    name: z
        .string({ error: "O nome do serviço é obrigatório." })
        .trim()
        .min(5, "O nome deve ter pelo menos 5 caracteres.")
        .max(60, "O nome deve ter no máximo 60 caracteres."),
    category: categoryType,
    price: z
        .number({ error: "O preço é obrigatório." })
        .nonnegative("O preço não pode ser negativo.")
        .max(1_000_000_000, "O preço excede o limite máximo permitido.")
        .refine(hasMaxTwoDecimals, {
            message: "O preço deve ter no máximo 2 casas decimais.",
        }),
    billingType: BillingTypeEnum,
    description: z
        .string({ error: "A descrição é obrigatória." })
        .trim()
        .min(10, "A descrição deve ter pelo menos 10 caracteres.")
        .max(120, "A descrição deve ter no máximo 120 caracteres."),
});

export type ServiceData = z.infer<typeof ServiceSchema>;