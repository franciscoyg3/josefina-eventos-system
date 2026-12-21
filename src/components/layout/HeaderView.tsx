"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MenuIcon, UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const navLinks = [
  { label: "Início", href: "/" },
  { label: "Sobre", href: "/about" },
  { label: "Contatos", href: "#contacts" },
  { label: "Reservas", href: "/reservations" },
];

type HeaderViewProps = {
  user: HeaderUser;
  spotName: string;
};

type HeaderUser = {
  name: string | null;
  role: "customer" | "admin";
} | null;

function AuthActions({
  user,
  mobile = false,
}: {
  user: HeaderUser;
  mobile?: boolean;
}) {
  if (!user) {
    return (
      <>
        {mobile ? (
          <Button
            nativeButton={false}
            render={<Link href="/login" />}
            variant="outline"
          >
            Iniciar Sessão
          </Button>
        ) : (
          <Link
            href="/login"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            Iniciar Sessão
          </Link>
        )}
        <Button
          nativeButton={false}
          render={<Link href="/register" />}
          size={mobile ? "default" : "sm"}
          className="bg-[#8a7226] px-8 text-white hover:bg-[#6f5b1e]"
        >
          Cadastrar
        </Button>
      </>
    );
  }

  const dashboardHref =
    user.role === "admin" ? "/admin/dashboard" : "/customer/calendar";
  const label = user.role === "admin" ? "Dashboard" : "Meu perfil";

  return (
    <Button
      nativeButton={false}
      render={<Link href={dashboardHref} />}
      variant={mobile ? "outline" : "ghost"}
      size={mobile ? "default" : "icon"}
      aria-label={label}
      className={
        mobile
          ? "gap-2 text-[#8a7226]"
          : "rounded-full p-6 text-[#8a7226] hover:bg-[#8a7226]/10 hover:text-[#8a7226]"
      }
    >
      <UserIcon className="size-7" />
      {mobile && label}
    </Button>
  );
}

export default function HeaderView({ user, spotName }: HeaderViewProps) {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="w-full bg-background">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
        <Link href="/" className="font-serif text-2xl text-[#8a7226]">
          {spotName}
        </Link>

        <nav
          aria-label="Navegação principal"
          className="hidden items-center gap-8 md:flex"
        >
          {navLinks.map((link) => {
            const Component = link.href.startsWith("#") ? "a" : Link;

            return (
              <Component
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={cn(
                  "text-sm text-muted-foreground transition-colors hover:text-foreground",
                  isActive(link.href)
                    ? "font-semibold text-foreground"
                    : "text-muted-foreground",
                )}
              >
                {link.label}
              </Component>
            );
          })}
        </nav>

        <div className="hidden items-center gap-6 md:flex">
          <AuthActions user={user} />
        </div>

        <Sheet>
          <SheetTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                aria-label="Abrir menu"
              />
            }
          >
            <MenuIcon />
          </SheetTrigger>

          <SheetContent side="right" className="w-72">
            <SheetHeader>
              <SheetTitle className="font-serif text-2xl font-normal text-[#8a7226]">
                {spotName}
              </SheetTitle>
            </SheetHeader>

            <nav
              aria-label="Navegação móvel"
              className="flex flex-col gap-4 px-4"
            >
              {navLinks.map((link) => {
                const Component = link.href.startsWith("#") ? "a" : Link;

                return (
                  <Component
                    key={link.href}
                    href={link.href}
                    aria-current={isActive(link.href) ? "page" : undefined}
                    className={cn(
                      "text-base transition-colors hover:text-foreground",
                      isActive(link.href)
                        ? "font-semibold text-foreground"
                        : "text-muted-foreground",
                    )}
                  >
                    {link.label}
                  </Component>
                );
              })}
            </nav>

            <div className="mt-auto flex flex-col gap-3 p-4">
              <AuthActions user={user} mobile />
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
