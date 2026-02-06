/**
 * DashboardLayout Component
 * 
 * Ana dashboard düzeni - tüm dashboard sayfalarını sarar
 * Sidebar ve header yapısını sağlar
 * 
 * Özellikler:
 * - Responsive sidebar (offcanvas mode)
 * - Sticky header with breadcrumb
 * - Nested routing support (Outlet)
 */

import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"
import { Outlet } from "react-router-dom"

export default function DashboardLayout() {
  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
    >
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader />
        <div className="flex flex-1 flex-col">
          <section className="flex flex-1 flex-col">
             <Outlet />
          </section>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
