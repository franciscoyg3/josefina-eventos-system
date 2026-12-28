"use client";

import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { Cormorant_Garamond } from "next/font/google";
import { Field, FieldGroup, FieldLabel, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { RegisterSchema, RegisterData } from "@/lib/validations/auth/register";
import { zodResolver } from "@hookform/resolvers/zod";
import { RegisterCustomerAction } from "@/lib/auth/actions";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500"],
});

const labelClass = "text-xs uppercase tracking-widest text-[#8a7226]";
const inputClass =
  "h-11 bg-[#fcfafa] focus-visible:border-[#a68f2e] focus-visible:ring-[#a68f2e]/30";

function RegisterContent() {
  const route = useRouter();
  const searchParams = useSearchParams();
  const rawDate = searchParams.get("date");
  const bookingDate =
    rawDate && /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : null;
  const loginHref = bookingDate ? `/login?date=${bookingDate}` : "/login";

  const { register, handleSubmit, setError, formState: { errors } } = useForm<RegisterData>({
    resolver: zodResolver(RegisterSchema)
  });

  const registerSubmitHandler = async (data: RegisterData) => {
    const result = await RegisterCustomerAction(data);

    if (result.error) {
      if (result.error.name) 
        setError("name", { message: result.error.name[0] });
      if (result.error.email)
        setError("email", { message: result.error.email[0] });
      if (result.error.phone)
        setError("phone", { message: result.error.phone[0] })
      if (result.error.password)
        setError("password", { message: result.error.password[0] });
      if (result.error.confirmPassword)
        setError("confirmPassword", { message: result.error.confirmPassword[0] });
      return;
    }

    toast.success("Conta criada com sucesso!");
    route.push(loginHref);
  };

  return (
    <main className="grid min-h-screen md:grid-cols-2">
      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <Link href="/">
            <h1 className={`${cormorant.className} text-4xl text-[#8a7226]`}>
              Josefina Eventos
            </h1>
          </Link>
          <p className="mt-3 text-sm leading-6 text-neutral-600">
            Crie a sua conta para consultar datas e pedir a sua reserva.
          </p>

          <form onSubmit={handleSubmit(registerSubmitHandler)} className="mt-8">
            <FieldSet>
              <FieldGroup className="gap-5">
                <Field>
                  <FieldLabel htmlFor="name" className={labelClass}>
                    Nome completo
                  </FieldLabel>
                  <Input
                    id="name"
                    type="text"
                    autoComplete="name"
                    placeholder="Insira o seu nome completo"
                    required
                    aria-invalid={errors.name ? "true" : "false"}
                    {...register("name")}
                    className={`${inputClass} ${
                      errors.name
                        ? "border-red-500 focus-visible:ring-red-500"
                        : ""
                    }`}
                  />
                  {errors.name && (
                    <p className="text-xs text-center text-red-600">
                      {errors.name.message}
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
                    placeholder="exemplo@email.com"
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
                    required
                    aria-invalid={errors.phone ? "true" : "false"}
                    {...register("phone")}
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
                    <p className="text-xs text-center text-red-600">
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
                    <p className="text-xs text-center text-red-600">
                      {errors.confirmPassword.message}
                    </p>
                  )}
                </Field>
              </FieldGroup>
            </FieldSet>

            <button
              type="submit"
              className="mt-3 h-11 w-full rounded-md bg-[#8a7226] text-sm font-medium text-white transition-colors duration-300 hover:bg-[#a68f2e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a68f2e]"
            >
              Criar Conta
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-neutral-600">
            Já tem uma conta?{" "}
            <Link
              href={loginHref}
              className="font-semibold text-[#8a7226] transition-colors hover:text-[#a68f2e]"
            >
              Iniciar Sessão
            </Link>
          </p>
        </div>
      </section>

      <section className="relative hidden md:block">
        <Image
          src="/images/auth/registercover.jpg"
          alt=""
          fill
          priority
          sizes="50vw"
          className="object-cover"
        />
        <div
          className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-black/30"
          aria-hidden
        />

        <div className="absolute inset-x-0 bottom-0 p-12 text-white">
          <p className="text-xs uppercase tracking-[0.2em] text-[#f4d598]">
            O início de um sonho
          </p>
          <p
            className={`${cormorant.className} mt-4 max-w-md text-4xl leading-[1.15] lg:text-5xl`}
          >
            Dê o primeiro passo para uma celebração memorável.
          </p>
        </div>
      </section>
    </main>
  );
}

export default function Register() {
  return (
    <Suspense>
      <RegisterContent />
    </Suspense>
  );
}