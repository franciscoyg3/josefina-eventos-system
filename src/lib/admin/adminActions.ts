"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  ServiceSchema,
  type ServiceData,
} from "@/lib/validations/admin/services/services";
import {
  createAdminServiceService,
  deleteAdminServiceService,
  getAdminServicesService,
  setAdminServiceStateService,
  updateAdminServiceService,
} from "@/services/admin/adminServices";
import { getAdminDashboardService } from "@/services/admin/adminDashboard";
import { getAdminPaymentsService } from "@/services/admin/adminPayments";
import { getAdminCustomersService } from "@/services/admin/adminCustomers";

function revalidateServicePaths() {
  revalidatePath("/admin/services");
  revalidatePath("/customer/bookings/new");
}

export async function getAdminDashboardAction() {
  return await getAdminDashboardService();
}

export async function getAdminPaymentsAction() {
  return await getAdminPaymentsService();
}

export async function getAdminCustomersAction() {
  return await getAdminCustomersService();
}

export async function getAdminServicesAction() {
  return await getAdminServicesService();
}

export async function createAdminServiceAction(data: ServiceData) {
  const parsed = ServiceSchema.safeParse(data);
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  const result = await createAdminServiceService(parsed.data);
  if ("error" in result) {
    return { error: result.error };
  }

  revalidateServicePaths();
  return {
    service: result.service,
    success: "Serviço criado com sucesso!",
  };
}

export async function updateAdminServiceAction(id: number, data: ServiceData) {
  if (!Number.isInteger(id) || id <= 0) {
    return { error: "Identificador de serviço inválido." };
  }

  const parsed = ServiceSchema.safeParse(data);
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  const result = await updateAdminServiceService(id, parsed.data);
  if ("error" in result) {
    return { error: result.error };
  }

  revalidateServicePaths();
  return {
    service: result.service,
    success: "Serviço atualizado com sucesso!",
  };
}

export async function setAdminServiceStateAction(id: number, active: boolean) {
  if (!Number.isInteger(id) || id <= 0) {
    return { error: "Identificador de serviço inválido." };
  }

  const result = await setAdminServiceStateService(id, active);
  if ("error" in result) {
    return { error: result.error };
  }

  revalidateServicePaths();
  return {
    service: result.service,
    success: active ? "Serviço ativado." : "Serviço desativado.",
  };
}

export async function deleteAdminServiceAction(id: number) {
  if (!Number.isInteger(id) || id <= 0) {
    return { error: "Identificador de serviço inválido." };
  }

  const result = await deleteAdminServiceService(id);
  if ("error" in result) {
    return { error: result.error };
  }

  revalidateServicePaths();
  return { success: "Serviço eliminado com sucesso!" };
}
