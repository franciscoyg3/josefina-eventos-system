import { Suspense } from "react";
import { connection } from "next/server";
import PageHeader from "@/components/admin/PageHeader";
import CustomersTable from "@/components/admin/CustomersTable";
import { getAdminCustomersAction } from "@/lib/admin/adminActions";

function CustomersSkeleton() {
  return <div className="h-80 animate-pulse rounded-xl border bg-card" />;
}

async function CustomersContent() {
  await connection();
  const customers = await getAdminCustomersAction();
  return <CustomersTable customers={customers} />;
}

export default function CustomersPage() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <PageHeader
        title="Clientes"
        description="Quem já fez pedidos de reserva no salão."
      />
      <Suspense fallback={<CustomersSkeleton />}>
        <CustomersContent />
      </Suspense>
    </div>
  );
}
