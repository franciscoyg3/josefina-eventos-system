import "server-only";
import { auth } from "@/auth";
import { db } from "@/prisma/db";
import type { AdminPayment, PaymentStatus } from "@/types/adminTypes";

const PAYMENT_STATE_MAP: Record<
  "pending" | "paid" | "failed" | "expired" | "refunded",
  PaymentStatus
> = {
  paid: "PAID",
  pending: "PENDING",
  expired: "EXPIRED",
  failed: "FAILED",
  refunded: "REFUNDED",
};

/** Loads all payments with booking and customer details for the admin payments table. */
export async function getAdminPaymentsService(): Promise<AdminPayment[]> {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return [];
  }

  const rows = await db.orm.public.payments
    .select(
      "id",
      "bookingId",
      "amount",
      "paymentMethod",
      "state",
      "stripePaymentIntentId",
      "paymentDate",
      "createdAt",
    )
    .include("booking", (b) =>
      b.select("id").include("customer", (c) => c.select("name")),
    )
    .all();

  return rows
    .map((p) => {
      const date = (p.paymentDate ?? p.createdAt).toISOString();
      return {
        id: String(p.id),
        reference:
          p.stripePaymentIntentId ?? `PAG-${String(p.id).padStart(4, "0")}`,
        bookingCode: `JE-${String(p.bookingId).padStart(4, "0")}`,
        customerName: p.booking?.customer?.name ?? "Cliente",
        amount: Number(p.amount),
        method: p.paymentMethod ?? "Cartão",
        status: PAYMENT_STATE_MAP[p.state],
        date,
      };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}
