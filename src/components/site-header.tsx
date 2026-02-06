/**
 * SiteHeader Component
 * 
 * Üst başlık bileşeni - sidebar toggle ve sayfa başlığını içerir
 * Tüm dashboard sayfalarında görünür
 */

import { useLocation } from "react-router-dom"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"

export function SiteHeader() {
  const location = useLocation();

  const getPageTitle = () => {
    const path = location.pathname;
    
    if (path.includes('/dashboard/patients')) {
      return "Poliklinik Yönetim Sistemi";
    } else if (path.includes('/dashboard/appointments')) {
      return "Poliklinik Randevu Yönetimi";
    }
    
    return "Poliklinik Yönetim Sistemi";
  }

  return (
    <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mx-2 data-[orientation=vertical]:h-4"
        />
        <h1 className="text-base font-medium">{getPageTitle()}</h1>
        <div className="ml-auto flex items-center gap-2">
          {/* GitHub linki kaldırılabilir veya gizlenebilir */}
        </div>
      </div>
    </header>
  )
}
