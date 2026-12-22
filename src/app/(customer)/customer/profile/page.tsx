"use client";

import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import ChangePasswordDialog from "@/components/layout/ChangePasswordDialog";
import { useForm } from "react-hook-form";
import { PersonalData, PersonalDataSchema } from "@/lib/validations/customer/profile/personalData";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { getCustomerDataAction } from "@/lib/customer/customerDataActions";
import { Skeleton } from "@/components/ui/skeleton";
import { updatePersonalDataAction } from "@/lib/customer/customerDataActions";
import { toast } from "sonner";

type userDataType = {
    email: string;
    name: string;
    phone: string | null;
} | null;

const getInitials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

const card = "rounded-xl border bg-card p-6";
const labelClass = "text-xs text-muted-foreground";
const inputClass =
  "h-11 focus-visible:border-[#a68f2e] focus-visible:ring-[#a68f2e]/30";

export default function Profile() {
  const [ user, setUser ] = useState<userDataType | null>(null);
  const [ loadingUserError, setLoadingUserError ] = useState(""); 
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<PersonalData>({
    resolver: zodResolver(PersonalDataSchema),
    defaultValues: { name: "", email: "", phone: "" },
  });

  const personalDataSubmitHandler = async (data: PersonalData) => {
    const result = await updatePersonalDataAction(data);
    if (result.error?.name) {
      setError("name", { message: result.error.name[0] });
    }
    if (result.error?.email) {
      setError("email", { message: result.error.email[0] });
    }
    if (result.error?.phone) {
      setError("phone", { message: result.error.phone[0] });
    }
    if (result.success) {
      toast.success(result.message);
    } else {
      toast.error(result.message);
    }

    if (result.data) {
      reset({
        name: result.data.name ?? "",
        email: result.data.email ?? "",
        phone: result.data.phone ?? "",
      });
    }
  }
  
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const userData = await getCustomerDataAction();
        setUser(userData);
        reset({
          name: userData?.name,
          email: userData?.email,
          phone: userData?.phone ?? "",
        });
      } catch (error) {
        setLoadingUserError("Erro ao carregar as suas informações, atualize a página.");
      }
    }
    fetchUser();
  }, [reset]);

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <header>
        <h1 className="font-serif text-3xl text-[#8a7226] md:text-4xl">
          O meu perfil
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Faça a gestão dos seus dados e da sua conta.
        </p>
      </header>

      <section className={`${card} flex items-center gap-4`}>
        {loadingUserError ? (
          <p role="alert" className="text-sm text-red-600">
            {loadingUserError}
          </p>
        ) : !user ? (
          <div role="status" className="flex items-center gap-4">
            <Skeleton className="size-16 shrink-0 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-64 max-w-full" />
            </div>
            <span className="sr-only">A carregar os seus dados...</span>
          </div>
        ) : (
          <>
            <div
              aria-hidden
              className="flex size-16 shrink-0 items-center justify-center rounded-full bg-[#f4e9cc] text-lg font-medium text-[#6b5a1e]"
            >
              {getInitials(user.name)}
            </div>
            <div className="min-w-0">
              <p className="truncate font-medium">{user.name}</p>
              <p className="truncate text-sm text-muted-foreground">
                {user.email}
                {user.phone && ` | ${user.phone}`}
              </p>
            </div>
          </>
        )}
      </section>

      <section className={card}>
        <h2 className="text-lg font-medium">Atualizar informações pessoais</h2>
        <p className="text-sm text-muted-foreground">
          Usadas nas suas reservas.
        </p>

        <form
          onSubmit={handleSubmit(personalDataSubmitHandler)}
          className="mt-6 space-y-6"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="name" className={labelClass}>
                Nome completo
              </FieldLabel>
              <Input
                id="name"
                type="text"
                autoComplete="name"
                required
                placeholder="Ex: Carlos Manuel Silva"
                aria-invalid={errors.name ? "true" : "false"}
                {...register("name")}
                className={`${inputClass} ${
                  errors.name ? "border-red-500 focus-visible:ring-red-500" : ""
                }`}
              />
              {errors.name && (
                <p className="text-xs text-center text-red-600">
                  {errors.name.message}
                </p>
              )}
            </Field>

            <Field>
              <FieldLabel htmlFor="phone" className={labelClass}>
                Número de Telefone
              </FieldLabel>
              <Input
                id="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="+244 9XXXXXXXX"
                {...register("phone")}
                aria-invalid={errors.phone ? "true" : "false"}
                className={`${inputClass} ${
                  errors.phone
                    ? "border-red-500 focus-visible:ring-red-500"
                    : ""
                }`}
              />
              {errors.phone && (
                <p className="text-xs text-center text-red-600">
                  {errors.phone.message}
                </p>
              )}
            </Field>

            <Field>
              <FieldLabel htmlFor="email" className={labelClass}>
                E-mail
              </FieldLabel>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="exemplo@gmail.com"
                required
                aria-invalid={errors.email ? "true" : "false"}
                {...register("email")}
                className={`${inputClass} ${
                  errors.email
                    ? "border-red-500 focus-visible:ring-red-500"
                    : ""
                }`}
              />
              {errors.email && (
                <p className="text-xs text-center text-red-600">
                  {errors.email.message}
                </p>
              )}
            </Field>
          </div>

          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              className="h-10"
              onClick={() => reset()}
              disabled={!isDirty || isSubmitting}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={!isDirty || isSubmitting}
              className="h-10 bg-[#8a7226] text-white hover:bg-[#a68f2e]"
            >
              {isSubmitting ? "A guardar..." : "Guardar alterações"}
            </Button>
          </div>
        </form>
      </section>

      <section
        className={`${card} flex flex-wrap items-center justify-between gap-4`}
      >
        <div>
          <h2 className="flex items-center gap-2 text-lg font-medium">
            <Lock className="size-4" aria-hidden />
            Segurança
          </h2>
          <p className="text-sm text-muted-foreground">
            Atualize a sua palavra-passe.
          </p>
        </div>

        <ChangePasswordDialog />
      </section>
    </div>
  );
}