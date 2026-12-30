import { z } from "zod";

export const AcceptInviteSchema = z
  .object({
    token: z.string().min(1, "Token de convite inválido."),
    name: z
      .string({ error: "O nome é obrigatório." })
      .trim()
      .min(3, "Insira o seu nome (mínimo 3 caracteres)."),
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

export type AcceptInviteData = z.infer<typeof AcceptInviteSchema>;
