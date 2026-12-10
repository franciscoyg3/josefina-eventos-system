import { z } from "zod";

export const ChangePasswordSchema = z.object({
    Password: z.string({ error: "A nova palavra-passe é obrigatória." }).min(8, "Mínimo de 8 caracteres").trim(),
    confirmPassword: z.string({ error: "A confirmação da palavra-passe é obrigatória." }).min(8, "Mínimo de 8 caracteres").trim(),
}).refine((data) => data.Password === data.confirmPassword, {
    message: "As palavras-passe não coincidem",
    path: ["confirmPassword"],
})

export type changePasswordData = z.infer<typeof ChangePasswordSchema>;