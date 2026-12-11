import { auth } from "@/auth";
import { Suspense } from "react";
import {
  SidebarProvider,
  SidebarTrigger,
  SidebarInset,
} from "@/components/ui/sidebar";
import {
  CalendarDays,
  ClipboardList,
  Home,
  User,
} from "lucide-react";
import AppSidebar from "@/components/layout/AppSidebar";
import type { Metadata } from "next";
import Link from "next/link";
import { Cormorant_Garamond } from "next/font/google";
import { Separator } from "@/components/ui/separator";
import type { LinksType } from "@/types/appSidebarPropsType";
import NewBookingButton from "@/components/bookings/NewBookingButton";
import { Toaster } from "@/components/ui/sonner";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: {
    default: "Área do Cliente",
    template: "Área do Cliente - %s",
  },
};

const customerLinks: LinksType[] = [
  { title: "Início",
    href: "/",
    icon: <Home />,
    exact: true },
  {
    title: "Calendário de Disponibilidade",
    href: "/customer/calendar",
    icon: <CalendarDays />,
  },
  {
    title: "As minhas reservas",
    href: "/customer/bookings",
    icon: <ClipboardList />,
  },
  { title: "Perfil",
    href: "/customer/profile",
    icon: <User /> },
];

async function CustomerSidebarWithUser () {
  const session = await auth();
  const userData = {
    name: session?.user.name ?? "",
    email: session?.user.email ?? "",
  }

  return (
    <AppSidebar
      userData={userData}
      links={customerLinks}
      action={<NewBookingButton />}
    />
  );
};

export default function CustomerLayout ({ children }: { children: React.ReactNode }) {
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
          fallback={
            <div className="w-[3.75rem] shrink-0 border-r bg-sidebar" />
          }
        >
          <CustomerSidebarWithUser />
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