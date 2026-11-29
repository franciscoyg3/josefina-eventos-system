import { z } from "zod";

export const EmailSchema = z.object({
    email: z.email("E-mail inválido"),
})

export type InputData = z.infer<typeof EmailSchema>;