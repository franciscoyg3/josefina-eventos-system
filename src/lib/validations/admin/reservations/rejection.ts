import { z } from "zod";

export const rejectionSchema = z.object({
    rejectionReason: z
        .string({ error: "O motivo da recusa é obrigatório" })
        .trim()
        .min(5, "Explique o motivo com pelo menos 5 caracteres")
        .max(500, "O motivo é demasiado longo (máx. 500 caracteres)"),
});

export type RejectionData = z.input<typeof rejectionSchema>;