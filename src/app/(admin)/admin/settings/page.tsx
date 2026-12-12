import { Suspense } from "react";
import { connection } from "next/server";
import PageHeader from "@/components/admin/PageHeader";
import SettingsForm from "@/components/admin/SettingsForm";
import { getAdminSettingsAction } from "@/lib/admin/adminActions";

function SettingsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-72 animate-pulse rounded-xl border bg-card" />
      <div className="h-52 animate-pulse rounded-xl border bg-card" />
    </div>
  );
}

async function SettingsContent() {
  await connection();
  const settings = await getAdminSettingsAction();
  return <SettingsForm initialSettings={settings} />;
}

export default function SettingsPage() {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <PageHeader
        title="Definições"
        description="Dados do salão e regras que o sistema aplica às reservas."
      />
      <Suspense fallback={<SettingsSkeleton />}>
        <SettingsContent />
      </Suspense>
    </div>
  );
}
