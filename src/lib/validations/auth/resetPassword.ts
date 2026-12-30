import { z } from "zod";

export const ResetPasswordSchema = z
  .object({
    token: z.string().min(1, "Token de redefinição inválido."),
    password: z
      .string({ error: "A palavra-passe é obrigatória." })
      .min(8, "Mínimo de 8 caracteres")
      .trim(),
    confirmPassword: z
      .string({ error: "A confirmação da palavra-passe é obrigatória." })
      .min(8, "Mínimo de 8 caracteres")
      .trim(),
  })
  .superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: "custom",
        message: "As palavras-passe não coincidem",
        path: ["confirmPassword"],
      });
    }
  });

export type ResetPasswordData = z.infer<typeof ResetPasswordSchema>;
