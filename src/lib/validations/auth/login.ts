import { z } from "zod";

export const LoginSchema = z.object({
    email: z.email("E-mail inválido").trim(),
    password: z.string().min(8, "Mínimo de 8 caracteres").trim(),
})

export type LoginData = z.infer<typeof LoginSchema>;