import "server-only";
import { auth } from "@/auth";
import { db } from "@/prisma/db";
import type { ServiceData } from "@/lib/validations/admin/services/services";
import type { AdminService } from "@/types/adminTypes";
import {
  notifyAvailableService,
  notifyCreatedService,
  notifyDeletedService,
  notifyUnavailableService,
} from "@/services/emails/notifyUsers";

const BILLING_LABELS: Record<"perEvent" | "perGuest" | "perHour", string> = {
  perEvent: "por evento",
  perGuest: "por convidado",
  perHour: "por hora",
};

type ServiceRow = {
  id: number;
  name: string;
  category: "main" | "extra";
  state: "available" | "unavailable";
  price: { toString(): string } | string | number;
  billingType: "perEvent" | "perGuest" | "perHour";
  description: string;
};

function mapServiceRow(row: ServiceRow): AdminService {
  return {
    id: String(row.id),
    name: row.name,
    category: row.category === "main" ? "PRINCIPAL" : "EXTRA",
    price: Number(row.price),
    unit: BILLING_LABELS[row.billingType],
    billingType: row.billingType,
    description: row.description,
    active: row.state === "available",
  };
}

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return null;
  }
  return session.user;
}

/** Lists all services ordered by category and id for the admin panel. */
export async function getAdminServicesService(): Promise<AdminService[]> {
  const admin = await requireAdmin();
  if (!admin) return [];

  const rows = await db.orm.public.services.all();
  return rows
    .slice()
    .sort((a, b) => a.id - b.id)
    .map(mapServiceRow);
}

/** Creates a new service in the database. */
export async function createAdminServiceService(
  data: ServiceData,
): Promise<{ service: AdminService } | { error: string }> {
  const admin = await requireAdmin();
  if (!admin) {
    return { error: "Sessão expirada ou sem permissão de administrador." };
  }

  const existing = await db.orm.public.services
    .where({ name: data.name })
    .select("id")
    .first();
  if (existing) {
    return { error: "Já existe um serviço com esse nome." };
  }

  const created = await db.orm.public.services.create({
    name: data.name,
    category: data.category,
    price: data.price.toFixed(2),
    billingType: data.billingType,
    description: data.description,
  });

  if (admin.email) {
    await notifyCreatedService({
      adminName: admin.name ?? "Administrador",
      email: admin.email,
      serviceName: created.name,
      servicePrice: Number(created.price),
      createdAt: created.createdAt.toISOString(),
    });
  }

  return { service: mapServiceRow(created) };
}

/** Updates an existing service's details in the database. */
export async function updateAdminServiceService(
  id: number,
  data: ServiceData,
): Promise<{ service: AdminService } | { error: string }> {
  const admin = await requireAdmin();
  if (!admin) {
    return { error: "Sessão expirada ou sem permissão de administrador." };
  }

  const duplicate = await db.orm.public.services
    .where({ name: data.name })
    .select("id")
    .first();
  if (duplicate && duplicate.id !== id) {
    return { error: "Já existe outro serviço com esse nome." };
  }

  const updated = await db.orm.public.services
    .where({ id })
    .update({
      name: data.name,
      category: data.category,
      price: data.price.toFixed(2),
      billingType: data.billingType,
      description: data.description,
    });

  if (!updated) {
    return { error: "Serviço não encontrado." };
  }

  return { service: mapServiceRow(updated) };
}

/** Toggles a service's availability state between available and unavailable. */
export async function setAdminServiceStateService(
  id: number,
  active: boolean,
): Promise<{ service: AdminService } | { error: string }> {
  const admin = await requireAdmin();
  if (!admin) {
    return { error: "Sessão expirada ou sem permissão de administrador." };
  }

  if (!active) {
    const existing = await db.orm.public.services
      .where({ id })
      .select("id", "category")
      .first();

    if (!existing) {
      return { error: "Serviço não encontrado." };
    }

    if (existing.category === "main") {
      return {
        error: "Serviços principais não podem ser marcados como indisponíveis.",
      };
    }
  }

  const updated = await db.orm.public.services
    .where({ id })
    .update({ state: active ? "available" : "unavailable" });

  if (!updated) {
    return { error: "Serviço não encontrado." };
  }

  if (admin.email) {
    const payload = {
      adminName: admin.name ?? "Administrador",
      email: admin.email,
      serviceName: updated.name,
      servicePrice: Number(updated.price),
      updatedAt: new Date().toISOString(),
    };
    if (active) {
      await notifyAvailableService(payload);
    } else {
      await notifyUnavailableService(payload);
    }
  }

  return { service: mapServiceRow(updated) };
}

/** Deletes a service if it has no associated bookings. */
export async function deleteAdminServiceService(
  id: number,
): Promise<{ success: true } | { error: string }> {
  const admin = await requireAdmin();
  if (!admin) {
    return { error: "Sessão expirada ou sem permissão de administrador." };
  }

  const linkedBooking = await db.orm.public.bookingServices
    .where({ serviceId: id })
    .select("bookingId")
    .first();
  if (linkedBooking) {
    return {
      error:
        "Este serviço está associado a reservas e não pode ser eliminado. Desative-o em vez disso.",
    };
  }

  const deleted = await db.orm.public.services.where({ id }).delete();
  if (!deleted) {
    return { error: "Serviço não encontrado." };
  }

  if (admin.email) {
    await notifyDeletedService({
      adminName: admin.name ?? "Administrador",
      email: admin.email,
      serviceName: deleted.name,
      servicePrice: Number(deleted.price),
      deletedAt: new Date().toISOString(),
    });
  }

  return { success: true };
}
