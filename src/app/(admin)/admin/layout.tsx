import { auth } from "@/auth";
import { Suspense } from "react";
import {
  SidebarProvider,
  SidebarTrigger,
  SidebarInset,
} from "@/components/ui/sidebar";
import {
  Home,
  CalendarDays,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  Settings,
  Sparkles,
  UserCog,
  Users,
} from "lucide-react";
import { Toaster } from "sonner";
import AppSidebar from "@/components/layout/AppSidebar";
import type { Metadata } from "next";
import Link from "next/link";
import { Cormorant_Garamond } from "next/font/google";
import { Separator } from "@/components/ui/separator";
import type { LinksType } from "@/types/appSidebarPropsType";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: {
    default: "Área Administrativa",
    template: "Área Administrativa - %s",
  },
};

const adminLinks: LinksType[] = [
  { title: "Início", href: "/", icon: <Home /> },
  {
    title: "Dashboard",
    href: "/admin/dashboard",
    icon: <LayoutDashboard />,
    exact: true,
  },
  { title: "Reservas", href: "/admin/reservations", icon: <ClipboardList /> },
  { title: "Calendário", href: "/admin/calendar", icon: <CalendarDays /> },
  { title: "Pagamentos", href: "/admin/payments", icon: <CreditCard /> },
  { title: "Clientes", href: "/admin/customers", icon: <Users /> },
  { title: "Serviços", href: "/admin/services", icon: <Sparkles /> },
  { title: "Utilizadores", href: "/admin/users", icon: <UserCog /> },
  { title: "Definições", href: "/admin/settings", icon: <Settings /> },
];

async function AdminSidebarWithUser () {
  const session = await auth();
  const userData = {
    name: session?.user.name ?? "",
    email: session?.user.email ?? "",
  }

  return (
    <AppSidebar
      userData={userData}
      links={adminLinks}
    />
  );
};

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider
      defaultOpen={false}
      style={
        {
          "--sidebar-width": "18rem",
          "--sidebar-width-icon": "3.75rem",
        } as React.CSSProperties
      }
    >
      <Suspense
        fallback={<div className="w-[3.75rem] shrink-0 border-r bg-sidebar" />}
      >
        <AdminSidebarWithUser />
      </Suspense>
      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center gap-3 border-b bg-background/80 px-4 backdrop-blur">
          <SidebarTrigger className="-ml-1 text-[#8a7226] hover:bg-[#a68f2e]/10 hover:text-[#8a7226]" />
          <Separator orientation="vertical" className="h-4" />
          <Link
            href="/"
            className={`${cormorant.className} flex items-center gap-2 text-xl text-[#8a7226]`}
          >
            Josefina Eventos
          </Link>
        </header>

        <div className="flex-1 p-4 md:p-6">
          {children}
          <Toaster richColors />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
