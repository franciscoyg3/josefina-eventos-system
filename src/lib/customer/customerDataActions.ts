"use server";

import {
  ChangePasswordSchema,
  changePasswordData,
} from "@/lib/validations/customer/profile/changePassword";
import { z } from "zod";
import { updatePasswordService } from "@/services/customer/customerData";
import { getCustomerDataService } from "@/services/customer/customerData";
import {
  PersonalData,
  PersonalDataSchema,
} from "@/lib/validations/customer/profile/personalData";
import { updatePersonalDataService } from "@/services/customer/customerData";

export async function getCustomerDataAction () {
  return getCustomerDataService();
}

export async function updatePersonalDataAction (data: PersonalData) {
  const parsed = PersonalDataSchema.safeParse(data);

  if (!parsed.success) return { error: z.flattenError(parsed.error).fieldErrors }
  const updatedData = await updatePersonalDataService(parsed.data);
  
  return { data: updatedData, success: "Informações atualizadas com sucesso!" };
}

export async function updatePasswordAction (passwords: changePasswordData) {
    const parsed = ChangePasswordSchema.safeParse(passwords);

    if (!parsed.success) return { errors: z.flattenError(parsed.error).fieldErrors };
    const result = await updatePasswordService(parsed.data.password);
    if (result?.error) return { error: result.error };

    return { success: "Palavra-passe atualizada com sucesso!" };
}
