import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/prisma/db";

const navLinks = [
    { label: "Início", href: "/" },
    { label: "Sobre", href: "/about" },
    { label: "Reservas", href: "/reservations" },
];

async function getSettingsInfo() {
  "use cache";
  cacheLife("days");
  cacheTag("placeSettings");

  const res = await db.orm.public.placeSettings
    .where({ id: 1 })
    .select("name", "email", "phone", "address")
    .first();

  return res ?? {
    name: "Josefina Eventos",
    email: "geral@josefina.ao",
    phone: "942006034",
    address: "Rua da Farmácia Central, Talatona",
  };
}

export default async function Footer() {
  "use cache";
  cacheLife("days");
  cacheTag("placeSettings");
  const placeSettings = await getSettingsInfo();

  return (
    <footer className="bg-background">
      <Separator />
      <div className="mx-auto grid max-w-5xl gap-10 px-6 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="flex flex-col justify-between gap-8">
          <div className="space-y-4">
            <h2 className="font-serif text-2xl text-[#8a7226]">
              {placeSettings.name}
            </h2>
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
              Onde a elegância encontra a perfeição. O seu parceiro de confiança
              para celebrações memoráveis.
            </p>
          </div>

          <p className="max-w-xs text-xs text-muted-foreground/80">
            © {new Date().getFullYear()} {placeSettings.name}. Desenvolvido por
            Cláudio Francisco.
          </p>
        </div>
        <nav aria-label="Navegação do rodapé" className="space-y-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Navegação
          </h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="transition-colors hover:text-foreground"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div id="contacts" className="space-y-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Contatos
          </h3>
          <address className="space-y-3 text-sm not-italic text-muted-foreground">
            <p>{placeSettings.address}</p>
            <p>
              <a
                href={`mailto:${placeSettings.email}`}
                className="transition-colors hover:text-foreground"
              >
                {placeSettings.email}
              </a>
            </p>
            <p>
              <a
                href={`tel:${placeSettings.phone.replace(/\s/g, "")}`}
                className="transition-colors hover:text-foreground"
              >
                {placeSettings.phone}
              </a>
            </p>
          </address>

          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<Link href="/reservations" />}
            className="border-[#8a7226] text-[#8a7226] hover:bg-[#8a7226] hover:text-white"
          >
            Pedir Orçamento
          </Button>
        </div>
      </div>
    </footer>
  );
};