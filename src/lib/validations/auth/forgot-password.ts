import { z } from "zod";

export const ForgotPasswordSchema = z.object({
    email: z.email("E-mail inválido"),
})

export type ForgotPasswordData = z.infer<typeof ForgotPasswordSchema>;