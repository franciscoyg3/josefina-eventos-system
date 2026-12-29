"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  createAdminServiceAction,
  deleteAdminServiceAction,
  setAdminServiceStateAction,
  updateAdminServiceAction,
} from "@/lib/admin/adminActions";
import { formatKwanza } from "@/lib/admin/format";
import {
  ServiceSchema,
  type ServiceData,
} from "@/lib/validations/admin/services/services";
import type { AdminService } from "@/types/adminTypes";

type Editing = AdminService | "new" | null;

const controlClass =
  "w-full rounded-md border bg-background px-3 text-sm outline-none focus-visible:border-[#a68f2e] focus-visible:ring-[3px] focus-visible:ring-[#a68f2e]/30";
const labelClass = "text-xs text-muted-foreground";
const inputClass =
  "h-11 focus-visible:border-[#a68f2e] focus-visible:ring-[#a68f2e]/30";

function toFormValues(service: AdminService | null): ServiceData {
  if (!service) {
    return {
      name: "",
      category: "extra",
      price: 0,
      billingType: "perEvent",
      description: "",
    };
  }

  return {
    name: service.name,
    category: service.category === "PRINCIPAL" ? "main" : "extra",
    price: service.price,
    billingType: service.billingType ?? "perEvent",
    description: service.description,
  };
}

export default function ServicesManager({
  initialServices,
}: {
  initialServices: AdminService[];
}) {
  const router = useRouter();
  const [services, setServices] = useState(initialServices);
  const [editing, setEditing] = useState<Editing>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const current = editing && editing !== "new" ? editing : null;

  useEffect(() => {
    setServices(initialServices);
  }, [initialServices]);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ServiceData>({
    resolver: zodResolver(ServiceSchema),
    defaultValues: toFormValues(null),
  });

  useEffect(() => {
    if (editing !== null) {
      reset(toFormValues(current));
    }
  }, [editing, current, reset]);

  const serviceSubmitHandler = async (data: ServiceData) => {
    const result = current
      ? await updateAdminServiceAction(Number(current.id), data)
      : await createAdminServiceAction(data);

    if ("fieldErrors" in result && result.fieldErrors) {
      for (const [field, messages] of Object.entries(result.fieldErrors)) {
        if (messages?.[0]) {
          setError(field as keyof ServiceData, { message: messages[0] });
        }
      }
      return;
    }

    if ("error" in result && result.error) {
      toast.error(result.error);
      return;
    }

    if ("service" in result && result.service) {
      const saved = result.service;
      setServices((list) =>
        current
          ? list.map((s) => (s.id === saved.id ? saved : s))
          : [...list, saved],
      );
      toast.success(result.success);
      setEditing(null);
      router.refresh();
    }
  };

  const toggleActive = async (service: AdminService) => {
    if (service.category === "PRINCIPAL" && service.active) {
      return;
    }

    const nextActive = !service.active;
    setPendingId(service.id);
    setServices((list) =>
      list.map((s) => (s.id === service.id ? { ...s, active: nextActive } : s)),
    );

    const result = await setAdminServiceStateAction(
      Number(service.id),
      nextActive,
    );
    setPendingId(null);

    if ("error" in result && result.error) {
      setServices((list) =>
        list.map((s) =>
          s.id === service.id ? { ...s, active: service.active } : s,
        ),
      );
      toast.error(result.error);
      return;
    }

    if ("service" in result && result.service) {
      const updated = result.service;
      setServices((list) =>
        list.map((s) => (s.id === updated.id ? updated : s)),
      );
      toast.success(result.success);
      router.refresh();
    }
  };

  const remove = async (service: AdminService) => {
    if (!window.confirm(`Eliminar o serviço "${service.name}"?`)) return;

    setPendingId(service.id);
    const result = await deleteAdminServiceAction(Number(service.id));
    setPendingId(null);

    if ("error" in result && result.error) {
      toast.error(result.error);
      return;
    }

    setServices((list) => list.filter((s) => s.id !== service.id));
    toast.success(result.success);
    router.refresh();
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button
          type="button"
          className="bg-[#8a7226] text-white hover:bg-[#a68f2e]"
          onClick={() => setEditing("new")}
        >
          <Plus />
          Adicionar serviço
        </Button>
      </div>

      <div className="overflow-x-auto rounded-xl border bg-card">
        <table className="w-full min-w-208 text-sm">
          <thead className="border-b bg-muted/40 text-left text-xs text-muted-foreground">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">
                Serviço
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Categoria
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Preço
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Disponível
              </th>
              <th scope="col" className="px-4 py-3 text-right font-medium">
                Ações
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {services.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-10 text-center text-muted-foreground"
                >
                  Ainda não há serviços. Adicione o primeiro para os clientes o
                  poderem escolher.
                </td>
              </tr>
            )}

            {services.map((service) => {
              const isBusy = pendingId === service.id;
              return (
                <tr key={service.id} className="align-top">
                  <td className="px-4 py-4">
                    <p className="font-medium">{service.name}</p>
                    <p className="mt-0.5 max-w-sm text-xs text-muted-foreground">
                      {service.description}
                    </p>
                  </td>
                  <td className="px-4 py-4">
                    {service.category === "PRINCIPAL" ? "Principal" : "Extra"}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    {formatKwanza(service.price)}
                    <span className="block text-xs text-muted-foreground">
                      {service.unit}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <button
                      type="button"
                      role="switch"
                      disabled={
                        isBusy ||
                        (service.category === "PRINCIPAL" && service.active)
                      }
                      title={
                        service.category === "PRINCIPAL" && service.active
                          ? "Serviços principais não podem ser marcados como indisponíveis."
                          : undefined
                      }
                      aria-checked={service.active}
                      aria-label={`${service.name}: ${service.active ? "disponível" : "indisponível"}`}
                      onClick={() => toggleActive(service)}
                      className={`relative h-6 w-11 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a68f2e] disabled:opacity-50 ${
                        service.active ? "bg-[#8a7226]" : "bg-muted-foreground/30"
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 left-0.5 size-5 rounded-full bg-white transition-transform ${
                          service.active ? "translate-x-5" : ""
                        }`}
                      />
                    </button>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex justify-end gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={isBusy}
                        aria-label={`Editar ${service.name}`}
                        onClick={() => setEditing(service)}
                      >
                        <Pencil />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={isBusy}
                        aria-label={`Eliminar ${service.name}`}
                        onClick={() => remove(service)}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Dialog
        open={editing !== null}
        onOpenChange={(open) => !open && setEditing(null)}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {current ? "Editar serviço" : "Adicionar serviço"}
            </DialogTitle>
            <DialogDescription>
              Os clientes veem o nome, a descrição e o preço ao criar uma
              reserva.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={handleSubmit(serviceSubmitHandler)}
            className="space-y-5"
          >
            <Field>
              <FieldLabel htmlFor="name" className={labelClass}>
                Nome
              </FieldLabel>
              <Input
                id="name"
                required
                aria-invalid={errors.name ? "true" : "false"}
                {...register("name")}
                className={`${inputClass} ${
                  errors.name ? "border-red-500 focus-visible:ring-red-500" : ""
                }`}
              />
              {errors.name && (
                <p className="text-center text-xs text-red-600">
                  {errors.name.message}
                </p>
              )}
            </Field>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="category" className={labelClass}>
                  Categoria
                </FieldLabel>
                <select
                  id="category"
                  {...register("category")}
                  aria-invalid={errors.category ? "true" : "false"}
                  className={`${controlClass} h-11 ${
                    errors.category
                      ? "border-red-500 focus-visible:ring-red-500"
                      : ""
                  }`}
                >
                  <option value="main">Principal</option>
                  <option value="extra">Extra</option>
                </select>
                {errors.category && (
                  <p className="text-center text-xs text-red-600">
                    {errors.category.message}
                  </p>
                )}
              </Field>

              <Field>
                <FieldLabel htmlFor="price" className={labelClass}>
                  Preço (Kz)
                </FieldLabel>
                <Input
                  id="price"
                  type="number"
                  min={0}
                  step={500}
                  required
                  aria-invalid={errors.price ? "true" : "false"}
                  {...register("price", { valueAsNumber: true })}
                  className={`${inputClass} ${
                    errors.price
                      ? "border-red-500 focus-visible:ring-red-500"
                      : ""
                  }`}
                />
                {errors.price && (
                  <p className="text-center text-xs text-red-600">
                    {errors.price.message}
                  </p>
                )}
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="billingType" className={labelClass}>
                Cobrança
              </FieldLabel>
              <select
                id="billingType"
                {...register("billingType")}
                aria-invalid={errors.billingType ? "true" : "false"}
                className={`${controlClass} h-11 ${
                  errors.billingType
                    ? "border-red-500 focus-visible:ring-red-500"
                    : ""
                }`}
              >
                <option value="perGuest">Por convidado</option>
                <option value="perEvent">Por evento</option>
                <option value="perHour">Por hora</option>
              </select>
              {errors.billingType && (
                <p className="text-center text-xs text-red-600">
                  {errors.billingType.message}
                </p>
              )}
            </Field>

            <Field>
              <FieldLabel htmlFor="description" className={labelClass}>
                Descrição
              </FieldLabel>
              <textarea
                id="description"
                rows={3}
                {...register("description")}
                aria-invalid={errors.description ? "true" : "false"}
                className={`${controlClass} py-2 ${
                  errors.description
                    ? "border-red-500 focus-visible:ring-red-500"
                    : ""
                }`}
              />
              {errors.description && (
                <p className="text-center text-xs text-red-600">
                  {errors.description.message}
                </p>
              )}
            </Field>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={!isDirty || isSubmitting}
                onClick={() => setEditing(null)}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={!isDirty || isSubmitting}
                className="bg-[#8a7226] text-white hover:bg-[#a68f2e]"
              >
                {isSubmitting ? "A guardar..." : "Guardar serviço"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
