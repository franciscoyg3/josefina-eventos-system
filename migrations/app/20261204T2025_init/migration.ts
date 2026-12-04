#!/usr/bin/env -S node
import type { Contract as End } from "../../snapshots/fca47503f5e1e2f9542dee2d27dc555a725213b5cff0df37b9242395a804de37/contract";
import endContract from "../../snapshots/fca47503f5e1e2f9542dee2d27dc555a725213b5cff0df37b9242395a804de37/contract.json" with { type: "json" };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
  sql,
  rawSql,
} from "@prisma/orm-postgres/migration";

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: "public" }),
      this.createTable({
        schema: "public",
        table: "bookingServices",
        columns: [
          col("bookingId", "int4", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("quantity", "numeric(8,2)", {
            notNull: true,
            default: lit("1.00"),
            codecRef: {
              codecId: "pg/numeric@1",
              typeParams: { precision: 8, scale: 2 },
            },
          }),
          col("serviceId", "int4", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("unitPrice", "numeric(12,2)", {
            notNull: true,
            codecRef: {
              codecId: "pg/numeric@1",
              typeParams: { precision: 12, scale: 2 },
            },
          }),
        ],
        constraints: [primaryKey(["bookingId", "serviceId"])],
      }),
      this.createTable({
        schema: "public",
        table: "bookings",
        columns: [
          col("createdAt", "timestamptz(3)", {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: {
              codecId: "pg/timestamptz-date@1",
              typeParams: { precision: 3 },
            },
          }),
          col("customerId", "int4", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("endAt", "timestamptz(3)", {
            notNull: true,
            codecRef: {
              codecId: "pg/timestamptz-date@1",
              typeParams: { precision: 3 },
            },
          }),
          col("eventName", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("eventType", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("expiresAt", "timestamptz(3)", {
            codecRef: {
              codecId: "pg/timestamptz-date@1",
              typeParams: { precision: 3 },
            },
          }),
          col("guests", "int4", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("id", "SERIAL", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("notes", "text", { codecRef: { codecId: "pg/text@1" } }),
          col("rejectionReason", "text", {
            codecRef: { codecId: "pg/text@1" },
          }),
          col("startAt", "timestamptz(3)", {
            notNull: true,
            codecRef: {
              codecId: "pg/timestamptz-date@1",
              typeParams: { precision: 3 },
            },
          }),
          col("state", "text", {
            notNull: true,
            default: lit("underReview"),
            codecRef: { codecId: "pg/text@1" },
          }),
          col("totalAmount", "numeric(12,2)", {
            notNull: true,
            codecRef: {
              codecId: "pg/numeric@1",
              typeParams: { precision: 12, scale: 2 },
            },
          }),
          col("updatedAt", "timestamptz(3)", {
            notNull: true,
            codecRef: {
              codecId: "pg/timestamptz-date@1",
              typeParams: { precision: 3 },
            },
          }),
        ],
        constraints: [
          primaryKey(["id"]),
          checkExpression(
            "bookings_state_check_980f20bc",
            sql`"state" IN ('underReview', 'awaitingPayment', 'confirmed', 'rejected', 'expired', 'canceled')`,
          ),
        ],
      }),
      rawSql({
        id: "constraint.bookings_no_overlap",
        label: "Prevent overlapping bookings in awaitingPayment/confirmed",
        operationClass: "additive",
        target: { id: "postgres" },
        precheck: [
          {
            description: "the constraint does not exist yet",
            sql: "SELECT NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'bookings_no_overlap')",
          },
        ],
        execute: [
          {
            description: "create the exclusion constraint",
            sql: `ALTER TABLE "public"."bookings"
            ADD CONSTRAINT bookings_no_overlap
            EXCLUDE USING gist (tstzrange("startAt", "endAt") WITH &&)
            WHERE ("state" IN ('awaitingPayment', 'confirmed'))`,
          },
        ],
        postcheck: [
          {
            description: "the constraint exists",
            sql: "SELECT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'bookings_no_overlap')",
          },
        ],
      }),
      this.createTable({
        schema: "public",
        table: "passwordResetTokens",
        columns: [
          col("createdAt", "timestamptz(3)", {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: {
              codecId: "pg/timestamptz-date@1",
              typeParams: { precision: 3 },
            },
          }),
          col("expiresAt", "timestamptz(3)", {
            notNull: true,
            codecRef: {
              codecId: "pg/timestamptz-date@1",
              typeParams: { precision: 3 },
            },
          }),
          col("id", "SERIAL", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("tokenHash", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("usedAt", "timestamptz(3)", {
            codecRef: {
              codecId: "pg/timestamptz-date@1",
              typeParams: { precision: 3 },
            },
          }),
          col("userId", "int4", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
        ],
        constraints: [primaryKey(["id"])],
      }),
      this.createTable({
        schema: "public",
        table: "payments",
        columns: [
          col("amount", "numeric(12,2)", {
            notNull: true,
            codecRef: {
              codecId: "pg/numeric@1",
              typeParams: { precision: 12, scale: 2 },
            },
          }),
          col("bookingId", "int4", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("createdAt", "timestamptz(3)", {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: {
              codecId: "pg/timestamptz-date@1",
              typeParams: { precision: 3 },
            },
          }),
          col("currency", "text", {
            notNull: true,
            default: lit("aoa"),
            codecRef: { codecId: "pg/text@1" },
          }),
          col("id", "SERIAL", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("paymentDate", "timestamptz(3)", {
            codecRef: {
              codecId: "pg/timestamptz-date@1",
              typeParams: { precision: 3 },
            },
          }),
          col("paymentMethod", "text", { codecRef: { codecId: "pg/text@1" } }),
          col("state", "text", {
            notNull: true,
            default: lit("pending"),
            codecRef: { codecId: "pg/text@1" },
          }),
          col("stripePaymentIntentId", "text", {
            codecRef: { codecId: "pg/text@1" },
          }),
          col("stripeSessionId", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
        ],
        constraints: [
          primaryKey(["id"]),
          checkExpression(
            "payments_currency_check_68715621",
            sql`"currency" IN ('aoa')`,
          ),
          checkExpression(
            "payments_state_check_63f62be6",
            sql`"state" IN ('pending', 'paid', 'failed', 'expired', 'refunded')`,
          ),
        ],
      }),
      this.createTable({
        schema: "public",
        table: "placeSettings",
        columns: [
          col("address", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("email", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("id", "SERIAL", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("maxCapacity", "int4", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("minNoticeHours", "int4", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("name", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("paymentDeadlineHours", "int4", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("phone", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("reviewDeadlineHours", "int4", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("updatedAt", "timestamptz(3)", {
            notNull: true,
            codecRef: {
              codecId: "pg/timestamptz-date@1",
              typeParams: { precision: 3 },
            },
          }),
        ],
        constraints: [primaryKey(["id"])],
      }),
      this.createTable({
        schema: "public",
        table: "services",
        columns: [
          col("billingType", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("category", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("createdAt", "timestamptz(3)", {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: {
              codecId: "pg/timestamptz-date@1",
              typeParams: { precision: 3 },
            },
          }),
          col("description", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("id", "SERIAL", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("name", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("price", "numeric(12,2)", {
            notNull: true,
            codecRef: {
              codecId: "pg/numeric@1",
              typeParams: { precision: 12, scale: 2 },
            },
          }),
          col("state", "text", {
            notNull: true,
            default: lit("available"),
            codecRef: { codecId: "pg/text@1" },
          }),
        ],
        constraints: [
          primaryKey(["id"]),
          checkExpression(
            "services_billingType_check_b5988aca",
            sql`"billingType" IN ('perEvent', 'perGuest', 'perHour')`,
          ),
          checkExpression(
            "services_category_check_4a21a543",
            sql`"category" IN ('main', 'extra')`,
          ),
          checkExpression(
            "services_state_check_36f85e55",
            sql`"state" IN ('available', 'unavailable')`,
          ),
        ],
      }),
      this.createTable({
        schema: "public",
        table: "users",
        columns: [
          col("createdAt", "timestamptz(3)", {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: {
              codecId: "pg/timestamptz-date@1",
              typeParams: { precision: 3 },
            },
          }),
          col("email", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("id", "SERIAL", {
            notNull: true,
            codecRef: { codecId: "pg/int4@1" },
          }),
          col("name", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("password", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("phone", "text", {
            notNull: true,
            codecRef: { codecId: "pg/text@1" },
          }),
          col("role", "text", {
            notNull: true,
            default: lit("customer"),
            codecRef: { codecId: "pg/text@1" },
          }),
          col("updatedAt", "timestamptz(3)", {
            notNull: true,
            codecRef: {
              codecId: "pg/timestamptz-date@1",
              typeParams: { precision: 3 },
            },
          }),
        ],
        constraints: [
          primaryKey(["id"]),
          checkExpression(
            "users_role_check_b66bc0f0",
            sql`"role" IN ('customer', 'admin')`,
          ),
        ],
      }),
      this.addUnique({
        schema: "public",
        table: "passwordResetTokens",
        constraint: "passwordResetTokens_tokenHash_key",
        columns: ["tokenHash"],
      }),
      this.addUnique({
        schema: "public",
        table: "payments",
        constraint: "payments_stripePaymentIntentId_key",
        columns: ["stripePaymentIntentId"],
      }),
      this.addUnique({
        schema: "public",
        table: "payments",
        constraint: "payments_stripeSessionId_key",
        columns: ["stripeSessionId"],
      }),
      this.addUnique({
        schema: "public",
        table: "services",
        constraint: "services_name_key",
        columns: ["name"],
      }),
      this.addUnique({
        schema: "public",
        table: "users",
        constraint: "users_email_key",
        columns: ["email"],
      }),
      this.addUnique({
        schema: "public",
        table: "users",
        constraint: "users_phone_key",
        columns: ["phone"],
      }),
      this.createIndex({
        schema: "public",
        table: "bookingServices",
        index: "bookingServices_bookingId_idx_17848f4a",
        columns: ["bookingId"],
      }),
      this.createIndex({
        schema: "public",
        table: "bookingServices",
        index: "bookingServices_serviceId_idx_b5d9acbf",
        columns: ["serviceId"],
      }),
      this.createIndex({
        schema: "public",
        table: "bookings",
        index: "bookings_customerId_idx_b2a8a46c",
        columns: ["customerId"],
      }),
      this.createIndex({
        schema: "public",
        table: "bookings",
        index: "bookings_startAt_endAt_idx_9d707d87",
        columns: ["startAt", "endAt"],
      }),
      this.createIndex({
        schema: "public",
        table: "bookings",
        index: "bookings_state_expiresAt_idx_f1073f27",
        columns: ["state", "expiresAt"],
      }),
      this.createIndex({
        schema: "public",
        table: "passwordResetTokens",
        index: "passwordResetTokens_userId_idx_a489d58a",
        columns: ["userId"],
      }),
      this.createIndex({
        schema: "public",
        table: "payments",
        index: "payments_bookingId_idx_17848f4a",
        columns: ["bookingId"],
      }),
      this.addForeignKey({
        schema: "public",
        table: "bookingServices",
        foreignKey: {
          name: "bookingServices_bookingId_fkey",
          columns: ["bookingId"],
          references: { schema: "public", table: "bookings", columns: ["id"] },
          onDelete: "cascade",
        },
      }),
      this.addForeignKey({
        schema: "public",
        table: "bookingServices",
        foreignKey: {
          name: "bookingServices_serviceId_fkey",
          columns: ["serviceId"],
          references: { schema: "public", table: "services", columns: ["id"] },
          onDelete: "restrict",
        },
      }),
      this.addForeignKey({
        schema: "public",
        table: "bookings",
        foreignKey: {
          name: "bookings_customerId_fkey",
          columns: ["customerId"],
          references: { schema: "public", table: "users", columns: ["id"] },
        },
      }),
      this.addForeignKey({
        schema: "public",
        table: "passwordResetTokens",
        foreignKey: {
          name: "passwordResetTokens_userId_fkey",
          columns: ["userId"],
          references: { schema: "public", table: "users", columns: ["id"] },
          onDelete: "cascade",
        },
      }),
      this.addForeignKey({
        schema: "public",
        table: "payments",
        foreignKey: {
          name: "payments_bookingId_fkey",
          columns: ["bookingId"],
          references: { schema: "public", table: "bookings", columns: ["id"] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
