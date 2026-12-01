import { z } from "zod";

export const RegisterSchema = z.object({
    name: z
        .string({ error: "O nome é obrigatório." })
        .trim()
        .transform((v) => v.normalize("NFC"))
        .pipe(
            z.string().regex(
                /^\p{L}+(\s+\p{L}+)*\s+\p{L}{3,}$/u,
                "Insira o nome e o sobrenome(3 carac. mínimos e apenas letras)",
            ),
        ),
    email: z.email("E-mail inválido").trim(),
    phone: z
        .string({ error: "O telefone é obrigatório." })
        .trim()
        .transform((v) => v.replace(/[\s-]/g, ""))
        .pipe(
            z.string().regex(/^(\+?244)?9\d{8}$/, "Número de telefone inválido"),
        )
        .transform((v) => "+244" + v.replace(/^\+?244/, "")),
    password: z.string({ error: "A palavra-passe é obrigatória." }).min(8, "Mínimo de 8 caracteres").trim(),
    confirmPassword: z.string({ error: "A confirmação da palavra-passe é obrigatória." }).min(8, "Mínimo de 8 caracteres").trim(),
}).superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
        ctx.addIssue({
            code: "custom",
            message: "As palavras-passe não coincidem",
            path: ["confirmPassword"]
        })
    }
});

export type RegisterData = z.infer<typeof RegisterSchema>;