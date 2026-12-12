import { z } from "zod";

const TIME_ZONE = "Africa/Luanda";
const DEFAULT_MAX_GUESTS = 200;
const DEFAULT_MIN_NOTICE_HOURS = 48;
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

export const EVENT_TYPES = [
    "Casamento",
    "Aniversário",
    "Batizado",
    "Noivado",
    "Festa privada",
    "Evento corporativo",
    "Formatura",
    "Chá de bebé",
    "Outro",
] as const;

export const TIME_SLOTS = Array.from({ length: 48 }, (_, i) => {
    const h = String(Math.floor(i / 2)).padStart(2, "0");
    const m = i % 2 === 0 ? "00" : "30";
    return `${h}:${m}`;
});

export const MAIN_SERVICE_ID = "aluguer-espaco";

/** min date (AAAA-MM-DD): now + minNoticeHours at Luanda. */
export function getMinEventDate(
    now = new Date(),
    minNoticeHours = DEFAULT_MIN_NOTICE_HOURS
): string {
    const minTime = new Date(now.getTime() + minNoticeHours * 60 * 60 * 1000);
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: TIME_ZONE,
    }).format(minTime);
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

type BookingSchemaRules = {
    minDate?: string;
    minNoticeHours?: number;
    maxCapacity?: number;
};

export function createBookingSchema(rules: BookingSchemaRules = {}) {
    const minNoticeHours = rules.minNoticeHours ?? DEFAULT_MIN_NOTICE_HOURS;
    const maxCapacity = rules.maxCapacity ?? DEFAULT_MAX_GUESTS;
    const minDate = rules.minDate ?? getMinEventDate(new Date(), minNoticeHours);

    return z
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
                    (v) => !isRealDate(v) || v >= minDate,
                    `A data precisa de pelo menos ${minNoticeHours} horas de antecedência`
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
                    return n >= 1 && n <= maxCapacity;
                }, `O salão comporta entre 1 e ${maxCapacity} convidados`),

            serviceIds: z
                .array(z.string())
                .min(1, "Escolha pelo menos um serviço"),

            notes: z
                .string()
                .trim()
                .max(MAX_NOTES, "Use no máximo 500 caracteres")
                .optional(),
        })
        .refine((d) => d.startTime !== d.endTime, {
            message: "A hora de fim deve ser diferente da hora de início",
            path: ["endTime"],
        });
}

export const BookingSchema = createBookingSchema();

export type BookingData = z.infer<typeof BookingSchema>;