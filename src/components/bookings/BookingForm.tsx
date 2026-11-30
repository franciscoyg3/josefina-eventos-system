import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

const card = "rounded-xl border bg-card p-6";
const labelClass = "text-xs text-muted-foreground";
const inputClass = "h-11 focus-visible:border-[#a68f2e] focus-visible:ring-[#a68f2e]/30";
const controlClass =
    "w-full rounded-md border bg-background px-3 text-sm outline-none focus-visible:border-[#a68f2e] focus-visible:ring-[3px] focus-visible:ring-[#a68f2e]/30";

const services = [1, 2, 3, 4, 5];

/* 
Total payment: Each service must be billed either per event or per guest. The summary on the right totals everything in real time. Per-guest services display "—" until you enter the number of guests.

Mandatory venue rental: The main category service comes pre-selected and locked, and the schema requires it as well.

Validation: createBookingSchema will receives the rules (advance notice, capacity, required services) via parameters. Both the form and the server action will use the same schema, displaying field-level error messages in Portuguese.
*/ 

export default function BookingForm() {
    return (
        <form className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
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
                                className={inputClass}
                            />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="eventDate" className={labelClass}>
                                Data do evento
                            </FieldLabel>
                            <Input id="eventDate" type="date" className={inputClass} />
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="eventType" className={labelClass}>
                                Tipo de evento
                            </FieldLabel>
                            <select id="eventType" className={`${controlClass} h-11`}>
                                <option value="">Escolha uma opção</option>
                            </select>
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="startTime" className={labelClass}>
                                Hora de início
                            </FieldLabel>
                            <Input id="startTime" type="time" className={inputClass} />
                        </Field>

                        <Field>
                            <FieldLabel htmlFor="endTime" className={labelClass}>
                                Hora de fim
                            </FieldLabel>
                            <Input id="endTime" type="time" className={inputClass} />
                        </Field>

                        <div className="sm:col-span-2">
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
                                    className={inputClass}
                                />
                            </Field>
                        </div>
                    </div>
                </section>

                <section className={card}>
                    <fieldset>
                        <legend className="text-lg font-medium">Serviços</legend>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Escolha os serviços para o seu evento.
                        </p>

                        <ul className="mt-5 space-y-3">
                            {services.map((item) => (
                                <li key={item}>
                                    <label className="flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors hover:bg-muted/40 has-checked:border-[#a68f2e] has-checked:bg-[#a68f2e]/5">
                                        <input
                                            type="checkbox"
                                            className="mt-1 size-4 accent-[#8a7226]"
                                        />
                                        <span className="min-w-0 flex-1">
                                            <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                                                <span className="font-medium">Serviço {item}</span>
                                                <span className="text-sm">
                                                    —{" "}
                                                    <span className="text-xs text-muted-foreground">
                                                        por evento
                                                    </span>
                                                </span>
                                            </span>
                                            <span className="mt-1 block text-xs text-muted-foreground">
                                                Descrição do serviço
                                            </span>
                                        </span>
                                    </label>
                                </li>
                            ))}
                        </ul>
                    </fieldset>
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
                        className={`${controlClass} mt-4 py-2`}
                    />
                </section>
            </div>

            <aside className={`${card} lg:sticky lg:top-24`}>
                <h2 className="text-lg font-medium">Resumo do pedido</h2>

                <ul className="mt-4 space-y-2 border-b pb-4">
                    <li className="flex justify-between gap-3 text-sm">
                        <span>Serviço selecionado</span>
                        <span className="whitespace-nowrap">—</span>
                    </li>
                </ul>

                <div className="mt-4 flex items-baseline justify-between gap-3">
                    <span className="text-sm text-muted-foreground">Total estimado</span>
                    <span className="text-xl font-medium">—</span>
                </div>

                <p className="mt-5 text-xs leading-5 text-muted-foreground">
                    Analisamos o pedido em 24 horas. Se for aceite, tem mais 24 horas para
                    pagar; depois disso, o pedido expira.
                </p>

                <Button
                    type="button"
                    className="mt-5 h-11 w-full bg-[#8a7226] text-white hover:bg-[#a68f2e]"
                >
                    Enviar pedido de reserva
                </Button>
            </aside>
        </form>
    );
}