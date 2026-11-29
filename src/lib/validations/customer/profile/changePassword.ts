import { z } from "zod";

export const changePasswordSchema = z.object({
    password: z.string().min(8, "Mínimo de 8 caracteres").trim(),
    confirmPassword: z.string().min(8, "Mínimo de 8 caracteres").trim(),
}).refine((data) => data.password === data.confirmPassword, {
    message: "As palavras-passe não coincidem",
    path: ["confirmPassword"],
})

export type changePasswordData = z.infer<typeof changePasswordSchema>;