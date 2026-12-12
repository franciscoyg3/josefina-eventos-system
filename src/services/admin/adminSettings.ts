import "server-only";
import { auth } from "@/auth";
import { db } from "@/prisma/db";
import type { PlaceInfoData } from "@/lib/validations/admin/settings/placeInfo";

export const DEFAULT_PLACE_SETTINGS: PlaceInfoData = {
  name: "Josefina Eventos",
  maxCapacity: 200,
  email: "josefina_eventos@gmail.com",
  phone: "937 006 425",
  address: "Rua da Dona Chepa, Benfica, Luanda",
  minNoticeHours: 48,
  reviewDeadlineHours: 24,
  paymentDeadlineHours: 24,
};

/** Loads the venue settings from the database, falling back to defaults if not yet saved. */
export async function getAdminSettingsService(): Promise<PlaceInfoData> {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return DEFAULT_PLACE_SETTINGS;
  }

  const row = await db.orm.public.placeSettings
    .select(
      "name",
      "email",
      "phone",
      "address",
      "maxCapacity",
      "minNoticeHours",
      "reviewDeadlineHours",
      "paymentDeadlineHours",
    )
    .first();

  return row ?? DEFAULT_PLACE_SETTINGS;
}

/** Updates the venue settings row, or creates one if none exists yet. */
export async function updateAdminSettingsService(
  data: PlaceInfoData,
): Promise<{ settings: PlaceInfoData } | { error: string }> {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return { error: "Sessão expirada ou sem permissão de administrador." };
  }

  const existing = await db.orm.public.placeSettings.select("id").first();

  const payload = {
    name: data.name,
    email: data.email,
    phone: data.phone,
    address: data.address,
    maxCapacity: data.maxCapacity,
    minNoticeHours: data.minNoticeHours,
    reviewDeadlineHours: data.reviewDeadlineHours,
    paymentDeadlineHours: data.paymentDeadlineHours,
  };

  const saved = existing
    ? await db.orm.public.placeSettings
        .where({ id: existing.id })
        .update(payload)
    : await db.orm.public.placeSettings.create(payload);

  if (!saved) {
    return { error: "Não foi possível guardar as definições." };
  }

  return {
    settings: {
      name: saved.name,
      email: saved.email,
      phone: saved.phone,
      address: saved.address,
      maxCapacity: saved.maxCapacity,
      minNoticeHours: saved.minNoticeHours,
      reviewDeadlineHours: saved.reviewDeadlineHours,
      paymentDeadlineHours: saved.paymentDeadlineHours,
    },
  };
}
