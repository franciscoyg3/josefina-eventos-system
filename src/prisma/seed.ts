import { db } from "@/prisma/db";
import bcrypt from "bcryptjs";

async function main() {
  const adminMail = process.env.SEED_ADMIN_MAIL;
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  const adminPhone = process.env.SEED_ADMIN_PHONE;

  if (!adminMail || !adminPhone || !adminPassword) {
    throw new Error(
      "Define SEED_ADMIN_EMAIL, SEED_ADMIN_PHONE e SEED_ADMIN_PASSWORD no .env",
    );
  }

  await db.orm.public.users.upsert({
    create: {
      name: "Adminstrator",
      email: adminMail,
      phone: adminPhone,
      password: await bcrypt.hash(adminPassword, 12),
      role: "admin",
    },
    update: {},
    conflictOn: { email: adminMail },
  });

  const services = [
    {
      name: "Catering",
      description: "Serviço de comida e bebida para os convidados.",
      category: "extra",
      billingType: "perGuest",
      price: "5000.00",
    },
    {
      name: "DJ",
      description: "DJ e equipamento de som durante o evento.",
      category: "extra",
      billingType: "perEvent",
      price: "80000.00",
    },
    {
      name: "Piscina",
      description: "Utilização da piscina, cobrada por hora.",
      category: "extra",
      billingType: "perHour",
      price: "15000.00",
    },
    {
      name: "Decoração",
      description: "Decoração temática do salão.",
      category: "extra",
      billingType: "perEvent",
      price: "60000.00",
    },
  ] as const;

  for (const service of services) {
    await db.orm.public.services.upsert({
      create: service,
      update: {},
      conflictOn: { name: service.name },
    });
  }

  await db.orm.public.placeSettings.upsert({
    create: {
      id: 1,
      name: "Josefina Eventos",
      email: "geral@josefinaeventos.ao",
      phone: "+244942006034",
      address: "Rua da Farmácia Central, Talatona, Luanda",
      maxCapacity: 200,
      minNoticeHours: 48,
      reviewDeadlineHours: 24,
      paymentDeadlineHours: 24,
    },
    update: {},
    conflictOn: { id: 1 },
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.close();
  });