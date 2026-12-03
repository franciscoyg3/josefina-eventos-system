"use client";

import { useState } from "react";
import { UserPlus } from "lucide-react";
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
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { EmailSchema, InputData } from "@/lib/validations/auth/email";

export default function InviteAdminDialog() {
  const [open, setOpen] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<InputData>({
    resolver: zodResolver(EmailSchema),
    defaultValues: {
      email: "",
    }
  })

  const handleOpenChange = (value: boolean) => {
    setOpen(value);
    if (!value) setSentTo(null);
  };

  const InviteAdminSubmitHandler = (data: InputData) => {
    console.log(data);
    reset();
    setSentTo(data.email);
  };

  return (
    <>
      <Button
        type="button"
        className="bg-[#8a7226] text-white hover:bg-[#a68f2e]"
        onClick={() => setOpen(true)}
      >
        <UserPlus />
        Convidar administrador
      </Button>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="sm:max-w-md">
          {sentTo ? (
            <>
              <DialogHeader>
                <DialogTitle>Convite enviado</DialogTitle>
                <DialogDescription>
                  Enviámos um link para {sentTo}. A pessoa define a própria
                  palavra-passe ao aceitar o convite.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button
                  type="button"
                  className="bg-[#8a7226] text-white hover:bg-[#a68f2e]"
                  onClick={() => handleOpenChange(false)}
                >
                  Concluir
                </Button>
              </DialogFooter>
            </>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>Convidar administrador</DialogTitle>
                <DialogDescription>
                  A pessoa recebe um link por e-mail para criar a conta com
                  acesso ao painel.
                </DialogDescription>
              </DialogHeader>

              <form
                onSubmit={handleSubmit(InviteAdminSubmitHandler)}
                className="space-y-5"
              >
                <Field>
                  <FieldLabel
                    htmlFor="invite-email"
                    className="text-xs text-muted-foreground"
                  >
                    E-mail
                  </FieldLabel>
                  <Input
                    id="invite-email"
                    type="email"
                    autoComplete="off"
                    placeholder="nome@exemplo.com"
                    required
                    aria-invalid={errors.email ? "true" : "false"}
                    {...register("email")}
                    className={`h-11 focus-visible:border-[#a68f2e] focus-visible:ring-[#a68f2e]/30 ${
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

                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => handleOpenChange(false)}
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="submit"
                    className="bg-[#8a7226] text-white hover:bg-[#a68f2e]"
                  >
                    Enviar convite
                  </Button>
                </DialogFooter>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
