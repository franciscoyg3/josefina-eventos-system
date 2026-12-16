import { auth } from "@/auth";
import HeaderView from "./HeaderView";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/prisma/db";
import { connection } from "next/server";

async function getSpotName() {
  "use cache";
  cacheLife("days");
  cacheTag("placeSettings");

  const res = await db.orm.public.placeSettings
    .where({ id: 1 })
    .select("name")
    .first();

  if (!res) throw new Error("placeSettings (id: 1) não encontrado");

  return res.name;
}

export default async function Header() {
  await connection();
  const [session, spotName] = await Promise.all([auth(), getSpotName()]);

  const user = session?.user
    ? { name: session.user.name ?? null, role: session.user.role }
    : null;

  return <HeaderView user={user} spotName={spotName} />;
}