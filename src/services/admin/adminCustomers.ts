import "server-only";
import { auth } from "@/auth";
import { db } from "@/prisma/db";
import type { AdminCustomer } from "@/types/adminTypes";

const dayFmt = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Africa/Luanda",
});

/** Loads all customers with their booking counts, paid totals, and latest booking date. */
export async function getAdminCustomersService(): Promise<AdminCustomer[]> {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return [];
  }

  const rows = await db.orm.public.users
    .where({ role: "customer" })
    .select("id", "name", "email", "phone")
    .include("bookings", (b) =>
      b
        .select("id", "startAt")
        .include("payments", (p) =>
          p.where({ state: "paid" }).select("amount"),
        ),
    )
    .all();

  return rows
    .map((u) => {
      const bookings = u.bookings ?? [];
      let totalPaid = 0;
      let latestStartAt: Date | null = null;

      for (const b of bookings) {
        if (!latestStartAt || b.startAt > latestStartAt) {
          latestStartAt = b.startAt;
        }
        for (const p of b.payments ?? []) {
          totalPaid += Number(p.amount);
        }
      }

      return {
        id: String(u.id),
        name: u.name,
        email: u.email,
        phone: u.phone ?? "Sem telefone",
        bookingsCount: bookings.length,
        totalPaid,
        lastBookingDate: latestStartAt
          ? dayFmt.format(latestStartAt)
          : undefined,
      };
    })
    .sort((a, b) => {
      const dateCmp = (b.lastBookingDate ?? "").localeCompare(
        a.lastBookingDate ?? "",
      );
      return dateCmp !== 0 ? dateCmp : a.name.localeCompare(b.name, "pt");
    });
}
