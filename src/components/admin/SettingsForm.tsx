"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { updateAdminSettingsAction } from "@/lib/admin/adminActions";
import {
  PlaceInfoSchema,
  type PlaceInfoData,
} from "@/lib/validations/admin/settings/placeInfo";

const card = "rounded-xl border bg-card p-6";
const labelClass = "text-xs text-muted-foreground";
const inputClass =
  "h-11 focus-visible:border-[#a68f2e] focus-visible:ring-[#a68f2e]/30";

export default function SettingsForm({
  initialSettings,
}: {
  initialSettings: PlaceInfoData;
}) {
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<PlaceInfoData>({
    resolver: zodResolver(PlaceInfoSchema),
    defaultValues: initialSettings,
  });

  const settingsSubmitHandler = async (data: PlaceInfoData) => {
    const result = await updateAdminSettingsAction(data);

    if ("fieldErrors" in result && result.fieldErrors) {
      for (const [field, messages] of Object.entries(result.fieldErrors)) {
        if (messages?.[0]) {
          setError(field as keyof PlaceInfoData, { message: messages[0] });
        }
      }
      return;
    }

    if ("error" in result && result.error) {
      toast.error(result.error);
      return;
    }

    if ("settings" in result && result.settings) {
      reset(result.settings);
      setSaved(true);
      toast.success(result.success);
      router.refresh();
    }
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
            <FieldLabel htmlFor="name" className={labelClass}>
              Nome do espaço
            </FieldLabel>
            <Input
              id="name"
              aria-invalid={errors.name ? "true" : "false"}
              className={`${inputClass} ${
                errors.name ? "border-red-500 focus-visible:ring-red-500" : ""
              }`}
              {...register("name")}
            />
            {errors.name && (
              <p className="text-center text-xs text-red-600">
                {errors.name.message}
              </p>
            )}
          </Field>
          <Field>
            <FieldLabel htmlFor="maxCapacity" className={labelClass}>
              Capacidade máxima (convidados)
            </FieldLabel>
            <Input
              id="maxCapacity"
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
              <p className="text-center text-xs text-red-600">
                {errors.maxCapacity.message}
              </p>
            )}
          </Field>
          <Field>
            <FieldLabel htmlFor="email" className={labelClass}>
              E-mail de contacto
            </FieldLabel>
            <Input
              id="email"
              type="email"
              aria-invalid={errors.email ? "true" : "false"}
              className={`${inputClass} ${
                errors.email ? "border-red-500 focus-visible:ring-red-500" : ""
              }`}
              {...register("email")}
            />
            {errors.email && (
              <p className="text-center text-xs text-red-600">
                {errors.email.message}
              </p>
            )}
          </Field>
          <Field>
            <FieldLabel htmlFor="phone" className={labelClass}>
              Telefone
            </FieldLabel>
            <Input
              id="phone"
              type="tel"
              inputMode="tel"
              aria-invalid={errors.phone ? "true" : "false"}
              className={`${inputClass} ${
                errors.phone ? "border-red-500 focus-visible:ring-red-500" : ""
              }`}
              {...register("phone")}
            />
            {errors.phone && (
              <p className="text-center text-xs text-red-600">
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
                <p className="text-center text-xs text-red-600">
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
            <FieldLabel htmlFor="minNotice" className={labelClass}>
              Antecedência mínima
            </FieldLabel>
            <Input
              id="minNotice"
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
              <p className="text-center text-xs text-red-600">
                {errors.minNoticeHours.message}
              </p>
            )}
          </Field>
          <Field>
            <FieldLabel htmlFor="reviewDeadlineHours" className={labelClass}>
              Prazo de análise
            </FieldLabel>
            <Input
              id="reviewDeadlineHours"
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
              <p className="text-center text-xs text-red-600">
                {errors.reviewDeadlineHours.message}
              </p>
            )}
          </Field>
          <Field>
            <FieldLabel htmlFor="paymentDeadlineHours" className={labelClass}>
              Prazo de pagamento
            </FieldLabel>
            <Input
              id="paymentDeadlineHours"
              type="number"
              aria-invalid={errors.paymentDeadlineHours ? "true" : "false"}
              className={`${inputClass} ${
                errors.paymentDeadlineHours
                  ? "border-red-500 focus-visible:ring-red-500"
                  : ""
              }`}
              {...register("paymentDeadlineHours", { valueAsNumber: true })}
            />
            {errors.paymentDeadlineHours && (
              <p className="text-center text-xs text-red-600">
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
          disabled={isSubmitting}
          className="h-10"
          onClick={() => {
            reset(initialSettings);
            setSaved(false);
          }}
        >
          Cancelar
        </Button>
        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-10 bg-[#8a7226] text-white hover:bg-[#a68f2e]"
        >
          {isSubmitting ? "A guardar..." : "Guardar alterações"}
        </Button>
      </div>
    </form>
  );
}
