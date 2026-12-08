import { auth } from "@/auth";
import HeaderView from "./HeaderView";

export default async function Header () {
    const session = await auth();
    const user = session?.user ? { name: session.user.name ?? null , role: session.user.role } : null;

    return <HeaderView user={user} />;
}