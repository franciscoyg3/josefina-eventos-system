import { z } from "zod";

export const LoginSchema = z.object({
    email: z.email("E-mail inválido"),
    password: z.string().min(8, "Mínimo de 8 caracteres"),
})

export type LoginData = z.infer<typeof LoginSchema>;