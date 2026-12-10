"use server";

import {
  ChangePasswordSchema,
  changePasswordData,
} from "@/lib/validations/customer/profile/changePassword";
import { z } from "zod";
import { updatePasswordService } from "@/services/customer/CustomerData";
import { getCustomerDataService } from "@/services/customer/CustomerData";
import {
  PersonalData,
  PersonalDataSchema,
} from "@/lib/validations/customer/profile/personalData";
import { updatePersonalDataService } from "@/services/customer/CustomerData";

export async function getCustomerDataAction () {
  return getCustomerDataService();
}

export async function updatePersonalDataAction (data: PersonalData) {
  const parsed = PersonalDataSchema.safeParse(data);

  if (!parsed.success) return { error: z.flattenError(parsed.error).fieldErrors }
  const result = await updatePersonalDataService(parsed.data);
  if (result?.error) return { error: result.error };
  
  return { success: "Informações atualizadas com sucesso!" };
}

export async function updatePasswordAction (passwords: changePasswordData) {
    const parsed = ChangePasswordSchema.safeParse(passwords);

    if (!parsed.success) return { errors: z.flattenError(parsed.error).fieldErrors };
    const result = await updatePasswordService(parsed.data.password);
    if (result?.error) return { error: result.error };

    return { success: "Palavra-passe atualizada com sucesso!" };
}
