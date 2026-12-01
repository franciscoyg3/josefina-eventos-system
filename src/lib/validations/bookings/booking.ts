import { z } from "zod";

const TIME_ZONE = "Africa/Luanda";
const MAX_GUESTS = 200;
const MAX_NOTES = 500;

// "AAAA-MM-DD" <-> Date
export const toDate = (v: string) => {
    if (!v) return undefined;
    const [y, m, d] = v.split("-").map(Number);
    return new Date(y, m - 1, d);
};

export const toISO = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const toLabel = (v: string) => v.split("-").reverse().join("/"); // dd/MM/aaaa

export const EVENT_TYPES = ["tipo1", "tipo2"] as const;

export const TIME_SLOTS = Array.from({ length: 48 }, (_, i) => {
    const h = String(Math.floor(i / 2)).padStart(2, "0");
    const m = i % 2 === 0 ? "00" : "30";
    return `${h}:${m}`;
});

export const MAIN_SERVICE_ID = "aluguer-espaco";

/** min date (AAAA-MM-DD): today at Luanda + 2 days. */
export function getMinEventDate(now = new Date()): string {
    const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: TIME_ZONE,
    }).format(now); // "AAAA-MM-DD"
    const [y, m, d] = today.split("-").map(Number);
    const min = new Date(Date.UTC(y, m - 1, d + 2));
    return min.toISOString().slice(0, 10);
}

const isRealDate = (value: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [y, m, d] = value.split("-").map(Number);
    const date = new Date(Date.UTC(y, m - 1, d));
    return (
        date.getUTCFullYear() === y &&
        date.getUTCMonth() === m - 1 &&
        date.getUTCDate() === d
    );
};

const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

export const BookingSchema = z
    .object({
        eventName: z
            .string()
            .trim()
            .min(5, "O nome do evento deve ter pelo menos 5 caracteres")
            .max(50, "Use no máximo 50 caracteres"),

        eventDate: z
            .string()
            .refine(isRealDate, "Escolha a data do evento")
            .refine(
                (v) => !isRealDate(v) || v >= getMinEventDate(),
                "A data precisa de pelo menos 48 horas de antecedência"
            ),

        eventType: z
            .string()
            .refine(
                (v) => (EVENT_TYPES as readonly string[]).includes(v),
                "Escolha o tipo de evento"
            ),

        startTime: z.string().regex(timeRegex, "Indique a hora de início"),
        endTime: z.string().regex(timeRegex, "Indique a hora de fim"),

        guests: z
            .string()
            .regex(/^\d+$/, "Indique o número de convidados")
            .refine((v) => {
                const n = Number(v);
                return n >= 1 && n <= MAX_GUESTS;
            }, "O salão comporta entre 1 e 200 convidados"),

        serviceIds: z
            .array(z.string())
            .min(1, "Escolha pelo menos um serviço")
            .refine(
                (ids) => ids.includes(MAIN_SERVICE_ID),
                "O aluguer do espaço é obrigatório"
            ),

        notes: z
            .string()
            .min(5, "Use 5 caracteres no mínimo")
            .max(MAX_NOTES, "Use no máximo 500 caracteres")
            .optional(),
    })
    .superRefine((data, ctx) => {
        if (
            timeRegex.test(data.startTime) &&
            timeRegex.test(data.endTime) &&
            data.endTime <= data.startTime
        ) {
            ctx.addIssue({
                code: "custom",
                path: ["endTime"],
                message: "A hora de fim tem de ser depois da hora de início",
            });
        }
    });

export type BookingData = z.infer<typeof BookingSchema>;