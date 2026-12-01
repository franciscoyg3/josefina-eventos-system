"use client";

import { calculateSummary } from "@/lib/bookings/pricing";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
    BookingData,
    BookingSchema,
    EVENT_TYPES,
    MAIN_SERVICE_ID,
    TIME_SLOTS,
    getMinEventDate,
    toDate,
    toISO,
    toLabel,
} from "@/lib/validations/bookings/booking";
import type { ServiceType, ServiceUnit } from "@/types/serviceType";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, Controller } from "react-hook-form";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { pt } from "react-day-picker/locale";


const card = "rounded-xl border bg-card p-6";
const labelClass = "text-xs text-muted-foreground";
const inputClass = "h-11 focus-visible:border-[#a68f2e] focus-visible:ring-[#a68f2e]/30";
const controlClass =
    "w-full rounded-md border bg-background px-3 text-sm outline-none focus-visible:border-[#a68f2e] focus-visible:ring-[3px] focus-visible:ring-[#a68f2e]/30";

const services: ServiceType[] = [
    {
        id: MAIN_SERVICE_ID,
        name: "Aluguer do espaço",
        description: "Salão com mesas, cadeiras, ar condicionado e sistema de som básico.",
        price: 350000,
        unit: "event",
        isMain: true,
    },
    {
        id: "catering",
        name: "Catering",
        description: "Buffet completo com entradas, prato principal, sobremesa e bebidas.",
        price: 8500,
        unit: "guest",
        isMain: false,
    },
    {
        id: "dj",
        name: "DJ",
        description: "DJ profissional com equipamento de som e iluminação.",
        price: 60000,
        unit: "event",
        isMain: false,
    },
    {
        id: "piscina",
        name: "Piscina",
        description: "Utilização da área da piscina, com segurança incluída.",
        price: 25000,
        unit: "hour",
        isMain: false,
    },
    {
        id: "decoracao",
        name: "Decoração",
        description: "Decoração temática da sala, centros de mesa e iluminação ambiente.",
        price: 120000,
        unit: "event",
        isMain: false,
    },
];

const UNIT_LABEL: Record<ServiceUnit, string> = {
    event: "por evento",
    hour: "por hora",
    guest: "por convidado",
};

const formatPrice = (value: number) =>
    new Intl.NumberFormat("pt-AO", {
        style: "currency",
        currency: "AOA",
        maximumFractionDigits: 0,
    }).format(value);

export default function BookingForm() {
    const { register, handleSubmit, control, watch, formState: { errors } } = useForm<BookingData>({
        resolver: zodResolver(BookingSchema),
        defaultValues: {
            eventName: "",
            eventDate: "",
            eventType: "",
            startTime: "",
            endTime: "",
            guests: "",
            serviceIds: [MAIN_SERVICE_ID],
            notes: "",
        },
    });

    const [serviceIds, guests, startTime, endTime] = watch([
        "serviceIds",
        "guests",
        "startTime",
        "endTime",
    ]);

    const summary = calculateSummary(
        services,
        { serviceIds, guests, startTime, endTime },
        formatPrice
    );

    const bookingSubmitHandler = (data: BookingData) => {
        console.log(data);
    }

    return (
        <form noValidate onSubmit={handleSubmit(bookingSubmitHandler)} className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
            <div className="space-y-6">
                <section className={card}>
                    <h2 className="text-lg font-medium">Dados do evento</h2>

                    <div className="mt-6 grid gap-5 sm:grid-cols-2">
                        <Field>
                            <FieldLabel htmlFor="eventName" className={labelClass}>
                                Nome do evento
                            </FieldLabel>
                            <Input
                                id="eventName"
                                type="text"
                                placeholder="Ex.: Casamento da Ana e do Pedro"
                                {...register("eventName")}
                                className={inputClass}
                            />
                            {errors.eventName && (
                                <p className="text-xs text-center text-red-600">{errors.eventName.message}</p>
                            )}
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="eventDate" className={labelClass}>Data do evento</FieldLabel>
                            <Controller
                                control={control}
                                name="eventDate"
                                render={({ field }) => (
                                    <Popover>
                                        <PopoverTrigger
                                            id="eventDate"
                                            render={
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    className="h-11 w-full justify-between font-normal"
                                                />
                                            }
                                        >
                                            {field.value ? toLabel(field.value) : "Escolha a data"}
                                            <CalendarIcon className="size-4 opacity-60" />
                                        </PopoverTrigger>

                                        <PopoverContent className="w-auto p-0" align="start">
                                            <Calendar
                                                mode="single"
                                                locale={pt}
                                                selected={toDate(field.value)}
                                                onSelect={(d) => field.onChange(d ? toISO(d) : "")}
                                                disabled={{ before: toDate(getMinEventDate())! }}
                                            />
                                        </PopoverContent>
                                    </Popover>
                                )}
                            />
                            {errors.eventDate && (
                                <p className="text-xs text-center text-red-600">{errors.eventDate.message}</p>
                            )}
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="eventType" className={labelClass}>
                                Tipo de evento
                            </FieldLabel>
                            <select id="eventType" {...register("eventType")} className={`${controlClass} h-11`}>
                                <option value="">Escolha uma opção</option>
                                {EVENT_TYPES.map((type) => (
                                    <option key={type} value={type}>{type}</option>
                                ))}
                            </select>
                            {errors.eventType && (
                                <p className="text-xs text-center text-red-600">{errors.eventType.message}</p>
                            )}
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="startTime" className={labelClass}>
                                Hora de início
                            </FieldLabel>
                            <select id="startTime" {...register("startTime")} className={`${controlClass} h-11`}>
                                <option value="">Escolha a hora</option>
                                {TIME_SLOTS.map((t) => (
                                    <option key={t} value={t}>{t}</option>
                                ))}
                            </select>
                            {errors.startTime && (
                                <p className="text-xs text-center text-red-600">{errors.startTime.message}</p>
                            )}
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="endTime" className={labelClass}>
                                Hora de fim
                            </FieldLabel>
                            <select id="endTime" {...register("endTime")} className={`${controlClass} h-11`}>
                                <option value="">Escolha a hora</option>
                                {TIME_SLOTS.map((t) => (
                                    <option key={t} value={t}>{t}</option>
                                ))}
                            </select>
                            {errors.endTime && (
                                <p className="text-xs text-center text-red-600">{errors.endTime.message}</p>
                            )}
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="guests" className={labelClass}>
                                Número de convidados
                            </FieldLabel>
                            <Input
                                id="guests"
                                type="text"
                                inputMode="numeric"
                                autoComplete="off"
                                placeholder="Ex.: 120"
                                {...register("guests")}
                                className={inputClass}
                            />
                            {errors.guests && (
                                <p className="text-xs text-center text-red-600">{errors.guests.message}</p>
                            )}
                        </Field>
                    </div>
                </section>

                <section className={card}>
                    <h2 className="text-lg font-medium">Observações</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Opcional. Conte-nos o que for importante para o evento.
                    </p>
                    <textarea
                        id="notes"
                        rows={4}
                        aria-label="Observações"
                        placeholder="Ex.: Festa de 15 anos com tema tropical. Precisamos de acesso ao salão uma hora antes para montar a decoração e de uma mesa reservada para o bolo."
                        {...register("notes")}
                        className={`${controlClass} mt-4 py-2`}
                    />
                    {errors.notes && (
                        <p className="text-xs text-center text-red-600">{errors.notes.message}</p>
                    )}
                </section>

                <section className={card}>
                    <fieldset>
                        <legend className="text-lg font-medium">Serviços</legend>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Escolha os serviços para o seu evento.
                        </p>

                        <ul className="mt-5 space-y-3">
                            <Controller
                                control={control}
                                name="serviceIds"
                                render={({ field }) => (
                                    <>
                                        {services.map((service) => {
                                            const checked = field.value.includes(service.id);

                                            return (
                                                <li key={service.id}>
                                                    <label
                                                        className={`flex items-start gap-3 rounded-lg border p-4 transition-colors has-checked:border-[#a68f2e] has-checked:bg-[#a68f2e]/5 ${service.isMain ? "cursor-not-allowed" : "cursor-pointer hover:bg-muted/40"
                                                            }`}
                                                    >
                                                        <input
                                                            type="checkbox"
                                                            checked={service.isMain || checked}
                                                            aria-disabled={service.isMain}
                                                            onChange={() => {
                                                                if (service.isMain) return;
                                                                field.onChange(
                                                                    checked
                                                                        ? field.value.filter((id) => id !== service.id)
                                                                        : [...field.value, service.id]
                                                                );
                                                            }}
                                                            className="mt-1 size-4 accent-[#8a7226]"
                                                        />
                                                        <span className="min-w-0 flex-1">
                                                            <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                                                                <span className="font-medium">
                                                                    {service.name}
                                                                    {service.isMain && (
                                                                        <span className="ml-2 rounded bg-[#a68f2e]/15 px-1.5 py-0.5 text-[10px] font-normal text-[#8a7226]">
                                                                            Obrigatório
                                                                        </span>
                                                                    )}
                                                                </span>
                                                                <span className="text-sm">
                                                                    {formatPrice(service.price)}{" "}
                                                                    <span className="text-xs text-muted-foreground">
                                                                        {UNIT_LABEL[service.unit]}
                                                                    </span>
                                                                </span>
                                                            </span>
                                                            <span className="mt-1 block text-xs text-muted-foreground">
                                                                {service.description}
                                                            </span>
                                                        </span>
                                                    </label>
                                                </li>
                                            );
                                        })}
                                    </>
                                )}
                            />
                        </ul>
                        {errors.serviceIds && (
                            <p className="mt-3 text-xs text-red-600">{errors.serviceIds.message}</p>
                        )}
                    </fieldset>
                </section>
            </div>

            <aside className={`${card} lg:sticky lg:top-24`}>
                <h2 className="text-lg font-medium">Resumo do pedido</h2>

                <ul className="mt-4 space-y-2 border-b pb-4">
                    {summary.lines.length === 0 ? (
                        <li className="text-sm text-muted-foreground">Nenhum serviço selecionado</li>
                    ) : (
                        summary.lines.map((line) => (
                            <li key={line.id} className="flex justify-between gap-3 text-sm">
                                <span className="min-w-0">
                                    {line.name}
                                    {line.detail && (
                                        <span className="block text-xs text-muted-foreground">{line.detail}</span>
                                    )}
                                </span>
                                <span className="whitespace-nowrap">
                                    {line.amount === null ? "—" : formatPrice(line.amount)}
                                </span>
                            </li>
                        ))
                    )}
                </ul>

                <div className="mt-4 flex items-baseline justify-between gap-3">
                    <span className="text-sm text-muted-foreground">Total estimado</span>
                    <span className="text-xl font-medium">
                        {summary.lines.length ? formatPrice(summary.total) : "—"}
                    </span>
                </div>

                {!summary.complete && (
                    <p className="mt-2 text-xs text-muted-foreground">
                        Indique os convidados e as horas para ver o total completo.
                    </p>
                )}

                <p className="mt-5 text-xs leading-5 text-muted-foreground">
                    Analisamos o pedido em 24 horas. Se for aceite, tem mais 24 horas para
                    pagar; depois disso, o pedido expira.
                </p>

                <Button
                    type="submit"
                    className="mt-5 h-11 w-full bg-[#8a7226] text-white hover:bg-[#a68f2e]"
                >
                    Enviar pedido de reserva
                </Button>
            </aside>
        </form>
    );
}