export type ServiceUnit = "event" | "hour" | "guest";

export type ServiceType = {
    id: string;
    name: string;
    description: string;
    price: number;
    unit: ServiceUnit;
    isMain: boolean;
};