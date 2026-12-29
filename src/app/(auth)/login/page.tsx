"use client";

import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Cormorant_Garamond } from "next/font/google";
import { Field, FieldGroup, FieldLabel, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { LoginData, LoginSchema } from "@/lib/validations/auth/login";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoginAction } from "@/lib/auth/actions";
import { GoogleButton } from "@/components/layout/GoogleButton";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500"],
});

const labelClass = "text-xs uppercase tracking-widest text-[#8a7226]";
const inputClass =
  "h-11 bg-[#fcfafa] focus-visible:border-[#a68f2e] focus-visible:ring-[#a68f2e]/30";

function LoginContent() {
  const searchParams = useSearchParams();
  const bookingDate = searchParams.get("date");

  const { register, handleSubmit, setError, formState: { errors } } = useForm<LoginData>({
    resolver: zodResolver(LoginSchema),
  });

  const loginSubmitHandler = async (data: LoginData) => {
    const result = await LoginAction(data, bookingDate);
    if (result?.error) {
      setError("password", { message: result.error })
    }
  }
  
  return (
    <main className="grid min-h-screen md:grid-cols-2">
      <section className="relative hidden md:block">
        <Image
          src="/images/auth/logincover.jpg"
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
            Exclusividade &amp; Elegância
          </p>
          <p
            className={`${cormorant.className} mt-4 max-w-md text-4xl leading-[1.15] lg:text-5xl`}
          >
            Orquestramos momentos que se tornam eternos.
          </p>
        </div>
      </section>

      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <Link href="/">
            <h1 className={`${cormorant.className} text-4xl text-[#8a7226]`}>
              Josefina Eventos
            </h1>
          </Link>
          <p className="mt-3 text-sm leading-6 text-neutral-600">
            Bem-vindo de volta. Por favor, insira os seus dados de acesso.
          </p>

          <form onSubmit={handleSubmit(loginSubmitHandler)} className="mt-10">
            <FieldSet>
              <FieldGroup className="gap-6">
                <Field>
                  <FieldLabel htmlFor="email" className={labelClass}>
                    E-mail
                  </FieldLabel>
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="Insira o seu e-mail"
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
                  <FieldLabel htmlFor="password" className={labelClass}>
                    Palavra-passe
                  </FieldLabel>
                  <Input
                    id="password"
                    type="password"
                    autoComplete="current-password"
                    placeholder="••••••••"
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
                  <Link
                    href="/forgot-password"
                    className="text-xs text-[#8a7226] underline-offset-4 transition-colors hover:text-[#a68f2e] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a68f2e]"
                  >
                    Esqueceu a sua palavra-passe?
                  </Link>
                </Field>
              </FieldGroup>
            </FieldSet>

            <button
              type="submit"
              className="mt-5 h-11 w-full rounded-md bg-[#8a7226] text-sm font-medium text-white transition-colors duration-300 hover:bg-[#a68f2e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a68f2e]"
            >
              Entrar
            </button>
          </form>
          <GoogleButton bookingDate={bookingDate} />

          <p className="mt-6 text-center text-xs text-neutral-600">
            Ainda não tem uma conta?{" "}
            <Link
              href={
                bookingDate && /^\d{4}-\d{2}-\d{2}$/.test(bookingDate)
                  ? `/register?date=${bookingDate}`
                  : "/register"
              }
              className="font-semibold text-[#8a7226] transition-colors hover:text-[#a68f2e]"
            >
              Cadastrar
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}

export default function Login() {
  return (
    <Suspense>
      <LoginContent />
    </Suspense>
  );
}