"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Field, FieldGroup, FieldLabel, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { AcceptInviteAction } from "@/lib/auth/actions";
import {
  AcceptInviteSchema,
  type AcceptInviteData,
} from "@/lib/validations/auth/acceptInvite";

const labelClass = "text-xs uppercase tracking-widest text-[#8a7226]";
const inputClass =
  "h-11 bg-[#fcfafa] focus-visible:border-[#a68f2e] focus-visible:ring-[#a68f2e]/30";

export default function AcceptInviteForm({
  token,
  email,
}: {
  token: string;
  email: string;
}) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<AcceptInviteData>({
    resolver: zodResolver(AcceptInviteSchema),
    defaultValues: {
      token,
      name: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (data: AcceptInviteData) => {
    const result = await AcceptInviteAction(data);

    if ("fieldErrors" in result && result.fieldErrors) {
      if (result.fieldErrors.name?.[0]) {
        setError("name", { message: result.fieldErrors.name[0] });
      }
      if (result.fieldErrors.password?.[0]) {
        setError("password", { message: result.fieldErrors.password[0] });
      }
      if (result.fieldErrors.confirmPassword?.[0]) {
        setError("confirmPassword", {
          message: result.fieldErrors.confirmPassword[0],
        });
      }
      return;
    }

    if ("error" in result && result.error) {
      toast.error(result.error);
      return;
    }

    toast.success("Conta de administrador ativada com sucesso!");
    router.push("/login");
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="mt-8 text-left">
      <input type="hidden" {...register("token")} />

      <FieldSet>
        <FieldGroup className="gap-5">
          <Field>
            <FieldLabel htmlFor="invite-email" className={labelClass}>
              E-mail
            </FieldLabel>
            <Input
              id="invite-email"
              type="email"
              value={email}
              disabled
              className="h-11 bg-neutral-100 text-neutral-600"
            />
          </Field>

          <Field>
            <FieldLabel htmlFor="name" className={labelClass}>
              Nome completo
            </FieldLabel>
            <Input
              id="name"
              type="text"
              autoComplete="name"
              placeholder="Insira o seu nome"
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

          <Field>
            <FieldLabel htmlFor="password" className={labelClass}>
              Palavra-passe
            </FieldLabel>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              placeholder="Mínimo 8 caracteres"
              required
              aria-invalid={errors.password ? "true" : "false"}
              {...register("password")}
              className={`${inputClass} ${
                errors.password
                  ? "border-red-500 focus-visible:ring-red-500"
                  : ""
              }`}
            />
            {errors.password && (
              <p className="text-center text-xs text-red-600">
                {errors.password.message}
              </p>
            )}
          </Field>

          <Field>
            <FieldLabel htmlFor="confirmPassword" className={labelClass}>
              Confirmar palavra-passe
            </FieldLabel>
            <Input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              minLength={8}
              placeholder="Repita a palavra-passe"
              required
              aria-invalid={errors.confirmPassword ? "true" : "false"}
              {...register("confirmPassword")}
              className={`${inputClass} ${
                errors.confirmPassword
                  ? "border-red-500 focus-visible:ring-red-500"
                  : ""
              }`}
            />
            {errors.confirmPassword && (
              <p className="text-center text-xs text-red-600">
                {errors.confirmPassword.message}
              </p>
            )}
          </Field>
        </FieldGroup>
      </FieldSet>

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-5 h-11 w-full rounded-md bg-[#8a7226] text-sm font-medium text-white transition-colors duration-300 hover:bg-[#a68f2e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a68f2e] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "A ativar..." : "Ativar conta"}
      </button>
    </form>
  );
}
