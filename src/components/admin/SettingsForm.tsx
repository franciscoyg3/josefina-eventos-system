"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import {
  PlaceInfoSchema,
  type PlaceInfoData,
} from "@/lib/validations/admin/settings/placeInfo";
import { zodResolver } from "@hookform/resolvers/zod";

const card = "rounded-xl border bg-card p-6";
const labelClass = "text-xs text-muted-foreground";
const inputClass = "h-11 focus-visible:border-[#a68f2e] focus-visible:ring-[#a68f2e]/30";

const defaultValues: PlaceInfoData = {
  name: "Josefina Eventos",
  maxCapacity: 200,
  email: "josefina_eventos@gmail.com",
  phone: "937 006 425",
  address: "Rua da Dona Chepa, Benfica, Luanda",
  minNoticeHours: 48,
  reviewDeadlineHours: 24,
  paymentDeadlineHours: 24,
};

export default function SettingsForm() {
  const [saved, setSaved] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PlaceInfoData>({
    resolver: zodResolver(PlaceInfoSchema),
    defaultValues,
  });

  const settingsSubmitHandler = (data: PlaceInfoData) => {
    setSaved(true);
    console.log(data);
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit(settingsSubmitHandler)}
      onChange={() => setSaved(false)}
      className="space-y-6"
    >
      <section className={card}>
        <h2 className="text-lg font-medium">Informações do espaço</h2>
        <p className="text-sm text-muted-foreground">
          Aparecem no site público e nos e-mails enviados aos clientes.
        </p>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="space-name" className={labelClass}>
              Nome do espaço
            </FieldLabel>
            <Input
              id="space-name"
              aria-invalid={errors.name ? "true" : "false"}
              className={`${inputClass} ${
                errors.name ? "border-red-500 focus-visible:ring-red-500" : ""
              }`}
              {...register("name")}
            />
            {errors.name && (
              <p className="text-xs text-center text-red-600">
                {errors.name.message}
              </p>
            )}
          </Field>
          <Field>
            <FieldLabel htmlFor="capacity" className={labelClass}>
              Capacidade máxima (convidados)
            </FieldLabel>
            <Input
              id="capacity"
              type="number"
              aria-invalid={errors.maxCapacity ? "true" : "false"}
              className={`${inputClass} ${
                errors.maxCapacity
                  ? "border-red-500 focus-visible:ring-red-500"
                  : ""
              }`}
              {...register("maxCapacity", { valueAsNumber: true })}
            />
            {errors.maxCapacity && (
              <p className="text-xs text-center text-red-600">
                {errors.maxCapacity.message}
              </p>
            )}
          </Field>
          <Field>
            <FieldLabel htmlFor="contact-email" className={labelClass}>
              E-mail de contacto
            </FieldLabel>
            <Input
              id="contact-email"
              type="email"
              aria-invalid={errors.email ? "true" : "false"}
              className={`${inputClass} ${
                errors.email ? "border-red-500 focus-visible:ring-red-500" : ""
              }`}
              {...register("email")}
            />
            {errors.email && (
              <p className="text-xs text-center text-red-600">
                {errors.email.message}
              </p>
            )}
          </Field>
          <Field>
            <FieldLabel htmlFor="contact-phone" className={labelClass}>
              Telefone
            </FieldLabel>
            <Input
              id="contact-phone"
              type="tel"
              inputMode="tel"
              aria-invalid={errors.phone ? "true" : "false"}
              className={`${inputClass} ${
                errors.phone ? "border-red-500 focus-visible:ring-red-500" : ""
              }`}
              {...register("phone")}
            />
            {errors.phone && (
              <p className="text-xs text-center text-red-600">
                {errors.phone.message}
              </p>
            )}
          </Field>
          <div className="sm:col-span-2">
            <Field>
              <FieldLabel htmlFor="address" className={labelClass}>
                Morada
              </FieldLabel>
              <Input
                id="address"
                aria-invalid={errors.address ? "true" : "false"}
                className={`${inputClass} ${
                  errors.address
                    ? "border-red-500 focus-visible:ring-red-500"
                    : ""
                }`}
                {...register("address")}
              />
              {errors.address && (
                <p className="text-xs text-center text-red-600">
                  {errors.address.message}
                </p>
              )}
            </Field>
          </div>
        </div>
      </section>

      <section className={card}>
        <h2 className="text-lg font-medium">Regras de reserva</h2>
        <p className="text-sm text-muted-foreground">
          Aplicam-se aos novos pedidos. Todos os prazos são contados em horas.
        </p>

        <div className="mt-6 grid gap-5 sm:grid-cols-3">
          <Field>
            <FieldLabel htmlFor="min-notice" className={labelClass}>
              Antecedência mínima
            </FieldLabel>
            <Input
              id="min-notice"
              type="number"
              aria-invalid={errors.minNoticeHours ? "true" : "false"}
              className={`${inputClass} ${
                errors.minNoticeHours
                  ? "border-red-500 focus-visible:ring-red-500"
                  : ""
              }`}
              {...register("minNoticeHours", { valueAsNumber: true })}
            />
            {errors.minNoticeHours && (
              <p className="text-xs text-center text-red-600">
                {errors.minNoticeHours.message}
              </p>
            )}
          </Field>
          <Field>
            <FieldLabel htmlFor="review-window" className={labelClass}>
              Prazo de análise
            </FieldLabel>
            <Input
              id="review-window"
              type="number"
              aria-invalid={errors.reviewDeadlineHours ? "true" : "false"}
              className={`${inputClass} ${
                errors.reviewDeadlineHours
                  ? "border-red-500 focus-visible:ring-red-500"
                  : ""
              }`}
              {...register("reviewDeadlineHours", { valueAsNumber: true })}
            />
            {errors.reviewDeadlineHours && (
              <p className="text-xs text-center text-red-600">
                {errors.reviewDeadlineHours.message}
              </p>
            )}
          </Field>
          <Field>
            <FieldLabel htmlFor="payment-window" className={labelClass}>
              Prazo de pagamento
            </FieldLabel>
            <Input
              id="payment-window"
              type="number"
              aria-invalid={errors.paymentDeadlineHours ? "true" : "false"}
              className={`${inputClass} ${
                errors.paymentDeadlineHours ? "border-red-500 focus-visible:ring-red-500" : ""
              }`}
              {...register("paymentDeadlineHours", { valueAsNumber: true })}
            />
            {errors.paymentDeadlineHours && (
              <p className="text-xs text-center text-red-600">
                {errors.paymentDeadlineHours.message}
              </p>
            )}
          </Field>
        </div>

        <p className="mt-4 text-xs text-muted-foreground">
          O prazo de análise conta desde a submissão. O prazo de pagamento conta
          desde que aceita o pedido.
        </p>
      </section>

      <div className="flex items-center justify-end gap-4">
        {saved && (
          <p role="status" className="text-sm text-muted-foreground">
            Alterações guardadas.
          </p>
        )}
        <Button
          type="button"
          variant="outline"
          className="h-10"
          onClick={() => {
            reset(defaultValues);
            setSaved(false);
          }}
        >
          Cancelar
        </Button>
        <Button
          type="submit"
          className="h-10 bg-[#8a7226] text-white hover:bg-[#a68f2e]"
        >
          Guardar alterações
        </Button>
      </div>
    </form>
  );
}
