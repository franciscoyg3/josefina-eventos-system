"use server";

import "server-only";
import { db } from "@/prisma/db";
import { auth } from "@/auth";

export async function getCustomerDataService () {
    const session = await auth();
    if (!session?.user.email) return null;
    const user = await db.orm.public.users
        .where({ id: Number(session.user.id) })
        .select("name", "email", "phone")
        .first();
    return user;
}