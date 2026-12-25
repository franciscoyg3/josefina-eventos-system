import "server-only";
import { auth } from "@/auth";
import { db } from "@/prisma/db";
import type { PlaceInfoData } from "@/lib/validations/admin/settings/placeInfo";

export const DEFAULT_PLACE_SETTINGS: PlaceInfoData = {
  maxCapacity: 200,
  minNoticeHours: 48,
  reviewDeadlineHours: 24,
  paymentDeadlineHours: 24,
};

export async function getAdminSettingsService(): Promise<PlaceInfoData> {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return DEFAULT_PLACE_SETTINGS;
  }

  const row = await db.orm.public.placeSettings
    .where({ id: 1 })
    .select(
      "maxCapacity",
      "minNoticeHours",
      "reviewDeadlineHours",
      "paymentDeadlineHours",
    )
    .first();

  return row ?? DEFAULT_PLACE_SETTINGS;
}

export async function updateAdminSettingsService(
  data: PlaceInfoData,
): Promise<{ settings: PlaceInfoData } | { error: string }> {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return { error: "Sem permissão de administrador." };
  }

  const payload = {
    maxCapacity: data.maxCapacity,
    minNoticeHours: data.minNoticeHours,
    reviewDeadlineHours: data.reviewDeadlineHours,
    paymentDeadlineHours: data.paymentDeadlineHours,
  };

  const saved = await db.orm.public.placeSettings.upsert({
    create: { id: 1, ...payload },
    update: payload,
    conflictOn: { id: 1 },
  });

  if (!saved) {
    return { error: "Não foi possível guardar as definições." };
  }

  return {
    settings: {
      maxCapacity: saved.maxCapacity,
      minNoticeHours: saved.minNoticeHours,
      reviewDeadlineHours: saved.reviewDeadlineHours,
      paymentDeadlineHours: saved.paymentDeadlineHours,
    },
  };
}
