"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { ChangePasswordSchema, changePasswordData } from "@/lib/validations/customer/profile/changePassword";
import { zodResolver } from "@hookform/resolvers/zod";
import { updateCustomerAction } from "@/lib/customer/customerDataActions";

const labelClass = "text-xs text-muted-foreground";
const inputClass =
  "h-11 focus-visible:border-[#a68f2e] focus-visible:ring-[#a68f2e]/30";

export default function ChangePasswordDialog() {
  const [open, setOpen] = useState(false);
  const openDialog = () => setOpen(true);
  const handleOpenChange = (value: boolean) => setOpen(value);

  const { register, handleSubmit, setError, formState: { errors } } = useForm<changePasswordData>({
    resolver: zodResolver(ChangePasswordSchema)
  });

  const changePasswordSubmitHandler = async (data: changePasswordData) => {
    const result = await updateCustomerAction(data);
    if (result.errors?.password) {
      setError("password", {
        message: result.errors.password[0]        
      });
    }
    if (result.errors?.confirmPassword) {
      setError("confirmPassword", {
        message: result.errors.confirmPassword[0],
      });
    }
    if (result.error?.password) {
      setError("password", {
        message: result.error.password,
      });
    }

    if (result.success) {
      toast.success(result.success);
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        className="h-10"
        onClick={openDialog}
      >
        Alterar palavra-passe
      </Button>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl text-[#8a7226]">
              Alterar palavra-passe
            </DialogTitle>
            <DialogDescription>
              Use pelo menos 8 caracteres. Não reutilize palavras-passe de
              outros sites.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={handleSubmit(changePasswordSubmitHandler)}
            className="space-y-5"
          >
            <Field>
              <FieldLabel htmlFor="password" className={labelClass}>
                Nova palavra-passe
              </FieldLabel>
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                minLength={8}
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
                Confirmar nova palavra-passe
              </FieldLabel>
              <Input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                minLength={8}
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
                Alterar palavra-passe
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
