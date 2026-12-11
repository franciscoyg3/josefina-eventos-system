"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { SidebarMenuButton, useSidebar } from "@/components/ui/sidebar";

const sidebarButtonBase =
  "h-11 gap-3 [&>svg]:size-6! group-data-[collapsible=icon]:size-11! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0 group-data-[collapsible=icon]:p-0! group-data-[collapsible=icon]:[&>span]:hidden";

export default function NewBookingButton() {
  const { setOpenMobile } = useSidebar();

  return (
    <SidebarMenuButton
      tooltip="Nova reserva"
      className={`${sidebarButtonBase} justify-center bg-[#8a7226] font-medium text-white hover:bg-[#a68f2e]! hover:text-white! active:bg-[#a68f2e]! active:text-white!`}
      render={
        <Link href="/customer/bookings/new" onClick={() => setOpenMobile(false)} />
      }
    >
      <Plus />
      <span>Nova reserva</span>
    </SidebarMenuButton>
  );
}
