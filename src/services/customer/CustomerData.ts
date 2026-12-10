import "server-only";
import bcrypt from "bcryptjs";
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

export async function updatePasswordService (password: string) {
    const session = await auth();
    if (!session?.user.email) return null;

    const savedPassword = await db.orm.public.users
        .where({ id: Number(session.user.id) })
        .select("password")
        .first();
    
    if (savedPassword?.password) {
        const isSameAsOld = await bcrypt.compare(password, savedPassword.password);
        if (isSameAsOld)
          return {
            error: { password: "Escolha uma palavra-passe diferente da antiga." },
          };
    }
    const passwordHash = await bcrypt.hash(password, 12);

    await db.orm.public.users
        .where({ id: Number(session.user.id) })
        .update({ password: passwordHash });
}