/**
 * AppSidebar Component
 * 
 * Ana sidebar bileşeni - HekimAsist uygulamasının sol menüsü
 * Hasta yönetimi, randevu, muayene gibi ana navigasyon öğelerini içerir
 * 
 * Özellikler:
 * - Responsive logo (açık/kapalı durumda farklı görseller)
 * - Medikal odaklı navigasyon menüsü
 * - Kullanıcı profil yönetimi
 */

"use client"

import * as React from "react"
import {
  IconCalendar,
  IconDashboard,
  IconFileText,
  IconHelp,
  IconPill,
  IconSearch,
  IconSettings,
  IconStethoscope,
  IconTestPipe,
  IconUsers,
  IconReceipt,

} from "@tabler/icons-react"

import { NavDocuments } from "@/components/nav-documents"
import { NavMain } from "@/components/nav-main"
import { NavSecondary } from "@/components/nav-secondary"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

import logoFull from "@/assets/hekimasist.svg"
import logoIcon from "@/assets/tek_hekimasist.svg"
import doctorAvatar from "@/assets/doktor.avif"

const data = {
  user: {
    name: "Dr. Enes",
    email: "enes@hekimasist.com",
    avatar: doctorAvatar,
  },
  navMain: [
    {
      title: "Ana Sayfa",
      url: "/dashboard",
      icon: IconDashboard,
      isActive: true,
    },
    {
      title: "Hasta Listesi",
      url: "/dashboard/patients",
      icon: IconUsers,
      items: [
        {
          title: "Tüm Hastalar",
          url: "/dashboard/patients",
        },
        {
          title: "Bekleyenler",
          url: "/dashboard/patients?tab=waiting",
        },
        {
          title: "Muayenede",
          url: "/dashboard/patients?tab=in-progress",
        },
        {
          title: "Tamamlananlar",
          url: "/dashboard/patients?tab=completed",
        },
      ],
    },

    {
      title: "Randevu Sistemi",
      url: "/dashboard/appointments",
      icon: IconCalendar,
    },

    {
      title: "Muayene İşlemleri",
      url: "/dashboard/examinations",
      icon: IconStethoscope,
    },
    {
      title: "Vezne & Fatura",
      url: "/dashboard/billing",
      icon: IconReceipt,
    },
  ],
  navSecondary: [
    {
      title: "Ayarlar",
      url: "/dashboard/settings",
      icon: IconSettings,
    },
    {
      title: "Yardım & Destek",
      url: "/dashboard/help",
      icon: IconHelp,
    },
    {
      title: "Ara",
      url: "/dashboard/search",
      icon: IconSearch,
    },
  ],
  documents: [
    {
      name: "Laboratuvar",
      url: "/dashboard/lab",
      icon: IconTestPipe,
    },
    {
      name: "E-Reçete",
      url: "/dashboard/prescription",
      icon: IconPill,
    },
    {
      name: "Raporlar",
      url: "/dashboard/reports",
      icon: IconFileText,
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { state } = useSidebar()
  
  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5 hover:bg-transparent"
            >
              <a href="/dashboard" className="flex items-center gap-2">
                {/* Sadece bir logo render et - state'e göre */}
                {state === "collapsed" ? (
                  <img 
                    src={logoIcon} 
                    alt="HekimAsist" 
                    className="size-8"
                  />
                ) : (
                  <img 
                    src={logoFull} 
                    alt="HekimAsist Logo" 
                    className="h-8 w-auto"
                  />
                )}
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
        <NavDocuments items={data.documents} />
        <NavSecondary items={data.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
    </Sidebar>
  )
}
