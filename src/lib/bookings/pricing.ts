import type { ServiceType } from "@/types/serviceType";

export type PricingInput = {
    serviceIds: string[];
    guests: string;
    startTime: string;
    endTime: string;
};

export type PricingLine = {
    id: string;
    name: string;
    detail: string;
    amount: number | null;
};

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

const toMinutes = (t: string) => {
    const [h, m] = t.split(":").map(Number);
    return h * 60 + m;
};

export function getDurationHours(start: string, end: string): number {
    if (!TIME.test(start) || !TIME.test(end)) return 0;
    if (start === end) return 0;
    let diff = toMinutes(end) - toMinutes(start);
    if (diff < 0) diff += 24 * 60;
    return diff / 60;
}


// remember to get maxGuests number from zustand <- db
export function getGuestCount(guests: string): number {
    if (!/^\d+$/.test(guests)) return 0;
    const n = Number(guests);
    return n >= 1 && n <= 200 ? n : 0;
}

export function calculateSummary(
    services: ServiceType[],
    input: PricingInput,
    formatPrice: (v: number) => string
) {
    const selected = Array.isArray(input.serviceIds) ? input.serviceIds : [];
    const guests = getGuestCount(input.guests);
    const hours = getDurationHours(input.startTime, input.endTime);

    const lines: PricingLine[] = services
        .filter((s) => selected.includes(s.id))
        .map((s) => {
            switch (s.unit) {
                case "guest":
                    return {
                        id: s.id,
                        name: s.name,
                        detail: guests ? `${guests} convidados × ${formatPrice(s.price)}` : "",
                        amount: guests ? s.price * guests : null,
                    };
                case "hour":
                    return {
                        id: s.id,
                        name: s.name,
                        detail: hours
                            ? `${String(hours).replace(".", ",")} h × ${formatPrice(s.price)}`
                            : "",
                        amount: hours ? s.price * hours : null,
                    };
                default:
                    return { id: s.id, name: s.name, detail: "", amount: s.price };
            }
        });

    const total = lines.reduce((sum, l) => sum + (l.amount ?? 0), 0);
    const complete = lines.every((l) => l.amount !== null);

    return { lines, total, complete };
}