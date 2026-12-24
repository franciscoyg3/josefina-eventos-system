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
import NewBookingButton from "@/components/bookings/NewBookingButton";
import { Toaster } from "@/components/ui/sonner";

export const metadata: Metadata = {
  title: {
    default: "Área do Cliente",
    template: "Área do Cliente - %s",
  },
};

type LinksType = {
  title: string;
  href: string;
  icon: React.ReactNode;
  exact?: boolean;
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
          </header>

          <div className="flex-1 p-4 md:p-6">
            {children}
            <Toaster richColors />
          </div>
        </SidebarInset>
      </SidebarProvider>
    );
}