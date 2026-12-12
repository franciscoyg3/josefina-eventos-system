"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  ServiceSchema,
  type ServiceData,
} from "@/lib/validations/admin/services/services";
import { EmailSchema, type InputData } from "@/lib/validations/auth/email";
import {
  PlaceInfoSchema,
  type PlaceInfoData,
} from "@/lib/validations/admin/settings/placeInfo";
import {
  rejectionSchema,
  type RejectionData,
} from "@/lib/validations/admin/reservations/rejection";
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
import {
  getAdminUsersService,
  inviteAdminService,
} from "@/services/admin/adminUsers";
import {
  getAdminSettingsService,
  updateAdminSettingsService,
} from "@/services/admin/adminSettings";
import {
  acceptAdminBookingService,
  getAdminBookingsService,
  rejectAdminBookingService,
} from "@/services/admin/adminBookings";

function revalidateServicePaths() {
  revalidatePath("/admin/services");
  revalidatePath("/customer/bookings/new");
}

export async function getAdminDashboardAction() {
  return await getAdminDashboardService();
}

function revalidateBookingPaths() {
  revalidatePath("/admin/reservations");
  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/calendar");
  revalidatePath("/customer/bookings");
  revalidatePath("/customer/calendar");
  revalidatePath("/reservations");
}

export async function getAdminBookingsAction() {
  return await getAdminBookingsService();
}

export async function acceptAdminBookingAction(id: number) {
  if (!Number.isInteger(id) || id <= 0) {
    return { error: "Identificador de reserva inválido." };
  }

  const result = await acceptAdminBookingService(id);
  if ("error" in result) {
    return { error: result.error };
  }

  revalidateBookingPaths();
  return {
    deadline: result.deadline,
    success: "Pedido aceite! O cliente tem agora prazo para pagamento.",
  };
}

export async function rejectAdminBookingAction(id: number, data: RejectionData) {
  if (!Number.isInteger(id) || id <= 0) {
    return { error: "Identificador de reserva inválido." };
  }

  const parsed = rejectionSchema.safeParse(data);
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  const result = await rejectAdminBookingService(id, parsed.data.rejectionReason);
  if ("error" in result) {
    return { error: result.error };
  }

  revalidateBookingPaths();
  return { success: "Pedido recusado com sucesso." };
}

export async function getAdminPaymentsAction() {
  return await getAdminPaymentsService();
}

export async function getAdminCustomersAction() {
  return await getAdminCustomersService();
}

export async function getAdminUsersAction() {
  return await getAdminUsersService();
}

export async function inviteAdminAction(data: InputData) {
  const parsed = EmailSchema.safeParse(data);
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  const result = await inviteAdminService(parsed.data.email);
  if ("error" in result) {
    return { error: result.error };
  }

  revalidatePath("/admin/users");
  return { success: "Convite enviado com sucesso!" };
}

export async function getAdminSettingsAction() {
  return await getAdminSettingsService();
}

export async function updateAdminSettingsAction(data: PlaceInfoData) {
  const parsed = PlaceInfoSchema.safeParse(data);
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  const result = await updateAdminSettingsService(parsed.data);
  if ("error" in result) {
    return { error: result.error };
  }

  revalidatePath("/admin/settings");
  revalidatePath("/customer/bookings/new");
  revalidatePath("/");
  return {
    settings: result.settings,
    success: "Definições guardadas com sucesso!",
  };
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
