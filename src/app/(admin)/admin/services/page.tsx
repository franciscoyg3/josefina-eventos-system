import { Suspense } from "react";
import { connection } from "next/server";
import PageHeader from "@/components/admin/PageHeader";
import ServicesManager from "@/components/admin/ServicesManager";
import { getAdminServicesAction } from "@/lib/admin/adminActions";

function ServicesSkeleton() {
  return <div className="h-80 animate-pulse rounded-xl border bg-card" />;
}

async function ServicesLoader() {
  await connection();
  const services = await getAdminServicesAction();
  return <ServicesManager initialServices={services} />;
}

export default function ServicesPage() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <PageHeader
        title="Serviços"
        description="Os serviços e os preços que os clientes veem ao criar uma reserva."
      />
      <Suspense fallback={<ServicesSkeleton />}>
        <ServicesLoader />
      </Suspense>
    </div>
  );
}
