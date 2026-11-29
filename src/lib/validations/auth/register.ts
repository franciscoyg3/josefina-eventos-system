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

/**
 * Expected format of the registration form data and how it is stored
 *
 * name:            "João Conceição"        → first and last name, letters only (accents allowed),
 *                                             last name with at least 3 letters
 *                  stored as:              "João Conceição" (no leading/trailing spaces)
 *
 * email:           "joao@gmail.com"        → valid email address
 *                  stored as:              "joao@gmail.com"
 *
 * phone:           "946325252"             → 9 digits starting with 9
 *                  "946 325 252"           → spaces and hyphens are also accepted
 *                  "+244 946 325 252"      → the +244 prefix is also accepted
 *                  always stored as:       "+244946325252"
 *
 * password:        "MinhaSenha123"         → at least 8 characters
 *                  stored as:              hash (bcrypt/argon2), never as plain text
 *
 * confirmPassword: "MinhaSenha123"         → must match the password
 *                  stored as:              not stored, only used for validation
 */