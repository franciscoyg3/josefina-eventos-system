"use server";

import {
  ChangePasswordSchema,
  changePasswordData,
} from "@/lib/validations/customer/profile/changePassword";
import { z } from "zod";
import { updatePasswordService } from "@/services/customer/CustomerData";
import { getCustomerDataService } from "@/services/customer/CustomerData";

export async function getCustomerDataAction () {
  return getCustomerDataService();
}

export async function updatePasswordAction (passwords: changePasswordData) {
    const parsed = ChangePasswordSchema.safeParse(passwords);

    if (!parsed.success) return { errors: z.flattenError(parsed.error).fieldErrors };
    const result = await updatePasswordService(parsed.data.password);
    if (result?.error) return { error: result.error };

    return { success: "Palavra-passe atualizada com sucesso!" }
}
