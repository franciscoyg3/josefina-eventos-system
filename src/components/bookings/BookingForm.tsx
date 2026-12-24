"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createNewBookingAction } from "@/lib/customer/bookingActions";
import { calculateSummary } from "@/lib/bookings/pricing";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
    BookingData,
    createBookingSchema,
    EVENT_TYPES,
    MAIN_SERVICE_ID,
    TIME_SLOTS,
    toDate,
    toISO,
    toLabel,
} from "@/lib/validations/bookings/booking";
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
    "w-full rounded-md border bg-background px-3 text-sm focus-visible:border-[#a68f2e] focus-visible:ring-[3px] focus-visible:ring-[#a68f2e]/30";

type ServiceUnit = "event" | "hour" | "guest";

type ServiceType = {
  id: string;
  name: string;
  description: string;
  price: number;
  unit: ServiceUnit;
  isMain: boolean;
};

const fallbackServices: ServiceType[] = [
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

type BookingFormProps = {
    initialDate?: string;
    minDate: string;
    minNoticeHours?: number;
    maxCapacity?: number;
    bookedDates?: string[];
    services?: ServiceType[];
};

export default function BookingForm({
    initialDate = "",
    minDate,
    minNoticeHours = 48,
    maxCapacity = 200,
    bookedDates = [],
    services: dbServices,
}: BookingFormProps) {
    const router = useRouter();
    const services = dbServices && dbServices.length > 0 ? dbServices : fallbackServices;
    const defaultServiceIds = useMemo(() => {
        const mainIds = services.filter((s) => s.isMain).map((s) => s.id);
        return mainIds.length > 0 ? mainIds : [MAIN_SERVICE_ID];
    }, [services]);
    const bookedSet = useMemo(() => new Set(bookedDates), [bookedDates]);
    const minDateObj = useMemo(() => toDate(minDate)!, [minDate]);
    const bookingSchema = useMemo(
        () => createBookingSchema({ minDate, minNoticeHours, maxCapacity }),
        [minDate, minNoticeHours, maxCapacity]
    );

    const {
        register,
        handleSubmit,
        control,
        watch,
        setError,
        formState: { errors, isSubmitting },
    } = useForm<BookingData>({
        resolver: zodResolver(bookingSchema),
        defaultValues: {
            eventName: "",
            eventDate: initialDate,
            eventType: "",
            startTime: "",
            endTime: "",
            guests: "",
            serviceIds: defaultServiceIds,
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

    const bookingSubmitHandler = async (data: BookingData) => {
        const result = await createNewBookingAction(data);

        if ("fieldErrors" in result && result.fieldErrors) {
            for (const [field, messages] of Object.entries(result.fieldErrors)) {
                if (messages?.[0]) {
                    setError(field as keyof BookingData, { message: messages[0] });
                }
            }
            return;
        }

        if ("error" in result && result.error) {
            toast.error(result.error);
            return;
        }

        if ("success" in result && result.success) {
            toast.success(result.success);
            router.push("/customer/bookings");
            router.refresh();
        }
    };

    return (
      <form
        noValidate
        onSubmit={handleSubmit(bookingSubmitHandler)}
        className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]"
      >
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
                  className={`${inputClass} ${
                    errors.eventName
                      ? "border-red-500 focus-visible:ring-red-500"
                      : ""
                  }`}
                />
                {errors.eventName && (
                  <p className="text-xs text-center text-red-600">
                    {errors.eventName.message}
                  </p>
                )}
              </Field>
              <Field>
                <FieldLabel htmlFor="eventDate" className={labelClass}>
                  Data do evento
                </FieldLabel>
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
                            className={`h-11 w-full justify-between font-normal ${
                              errors.eventDate
                                ? "border-red-500 focus-visible:ring-red-500"
                                : ""
                            }`}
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
                          defaultMonth={toDate(field.value || minDate)}
                          selected={toDate(field.value)}
                          onSelect={(d) => field.onChange(d ? toISO(d) : "")}
                          disabled={(d) => d < minDateObj || bookedSet.has(toISO(d))}
                        />
                      </PopoverContent>
                    </Popover>
                  )}
                />
                {errors.eventDate && (
                  <p className="text-xs text-center text-red-600">
                    {errors.eventDate.message}
                  </p>
                )}
              </Field>

              <Field>
                <FieldLabel htmlFor="eventType" className={labelClass}>
                  Tipo de evento
                </FieldLabel>
                <select
                  id="eventType"
                  {...register("eventType")}
                  className={`${controlClass} h-11 ${
                    errors.eventType
                      ? "border-red-500 focus-visible:ring-red-500"
                      : ""
                  }`}
                >
                  <option value="">Escolha uma opção</option>
                  {EVENT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
                {errors.eventType && (
                  <p className="text-xs text-center text-red-600">
                    {errors.eventType.message}
                  </p>
                )}
              </Field>

              <Field>
                <FieldLabel htmlFor="startTime" className={labelClass}>
                  Hora de início
                </FieldLabel>
                <select
                  id="startTime"
                  {...register("startTime")}
                  className={`${controlClass} h-11 ${
                    errors.startTime
                      ? "border-red-500 focus-visible:ring-red-500"
                      : ""
                  }`}
                >
                  <option value="">Escolha a hora</option>
                  {TIME_SLOTS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                {errors.startTime && (
                  <p className="text-xs text-center text-red-600">
                    {errors.startTime.message}
                  </p>
                )}
              </Field>

              <Field>
                <FieldLabel htmlFor="endTime" className={labelClass}>
                  Hora de fim
                </FieldLabel>
                <select
                  id="endTime"
                  {...register("endTime")}
                  className={`${controlClass} h-11 ${
                    errors.endTime
                      ? "border-red-500 focus-visible:ring-red-500"
                      : ""
                  }`}
                >
                  <option value="">Escolha a hora</option>
                  {TIME_SLOTS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                {errors.endTime && (
                  <p className="text-xs text-center text-red-600">
                    {errors.endTime.message}
                  </p>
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
                  className={`${inputClass} ${
                    errors.guests
                      ? "border-red-500 focus-visible:ring-red-500"
                      : ""
                  }`}
                />
                {errors.guests && (
                  <p className="text-xs text-center text-red-600">
                    {errors.guests.message}
                  </p>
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
              className={`${controlClass} mt-4 py-2 ${
                errors.notes ? "border-red-500 focus-visible:ring-red-500" : ""
              }`}
            />
            {errors.notes && (
              <p className="text-xs text-center text-red-600">
                {errors.notes.message}
              </p>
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
                              className={`flex items-start gap-3 rounded-lg border p-4 transition-colors has-checked:border-[#a68f2e] has-checked:bg-[#a68f2e]/5 ${
                                service.isMain
                                  ? "cursor-not-allowed"
                                  : "cursor-pointer hover:bg-muted/40"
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
                                      ? field.value.filter(
                                          (id) => id !== service.id,
                                        )
                                      : [...field.value, service.id],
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
                <p className="mt-3 text-xs text-red-600">
                  {errors.serviceIds.message}
                </p>
              )}
            </fieldset>
          </section>
        </div>

        <aside className={`${card} lg:sticky lg:top-24`}>
          <h2 className="text-lg font-medium">Resumo do pedido</h2>

          <ul className="mt-4 space-y-2 border-b pb-4">
            {summary.lines.length === 0 ? (
              <li className="text-sm text-muted-foreground">
                Nenhum serviço selecionado
              </li>
            ) : (
              summary.lines.map((line) => (
                <li
                  key={line.id}
                  className="flex justify-between gap-3 text-sm"
                >
                  <span className="min-w-0">
                    {line.name}
                    {line.detail && (
                      <span className="block text-xs text-muted-foreground">
                        {line.detail}
                      </span>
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
            <span className="text-sm text-muted-foreground">
              Total estimado
            </span>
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
            Analisamos o pedido em 24 horas. Se for aceite, tem mais 24 horas
            para pagar; depois disso, o pedido expira.
          </p>

          <Button
            type="submit"
            disabled={isSubmitting}
            className="mt-5 h-11 w-full bg-[#8a7226] text-white hover:bg-[#a68f2e]"
          >
            {isSubmitting ? "A enviar pedido..." : "Enviar pedido de reserva"}
          </Button>
        </aside>
      </form>
    );
}