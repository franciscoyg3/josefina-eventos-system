import { z } from "zod";

export const ChangePasswordSchema = z.object({
    password: z.string({ error: "A antiga palavra-passe é obrigatória." }).min(8, "Mínimo de 8 caracteres").trim(),
    newPassword: z.string({ error: "A nova palavra-passe é obrigatória." }).min(8, "Mínimo de 8 caracteres").trim(),
    confirmPassword: z.string({ error: "A confirmação da palavra-passe é obrigatória." }).min(8, "Mínimo de 8 caracteres").trim(),
}).refine((data) => data.password === data.confirmPassword, {
    message: "As palavras-passe não coincidem",
    path: ["confirmPassword"],
})

export type changePasswordData = z.infer<typeof ChangePasswordSchema>;