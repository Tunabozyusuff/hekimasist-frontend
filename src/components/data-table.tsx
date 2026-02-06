/**
 * DataTable Component
 * 
 * Hasta listesi tablosu - CRUD işlemleri ve filtreleme özellikleri
 * 
 * Özellikler:
 * - Hasta arama ve filtreleme
 * - Toplu işlemler (silme, yazdırma, dışa aktarma)
 * - Sayfalama ve sıralama
 * - Responsive tasarım
 * 
 * TODO: Backend entegrasyonu tamamlanacak
 * - Kan grubu verisi (bloodType)
 * - Telefon numarası (phone)
 * - Şikayet bilgisi (complaint)
 * - Bekleme süresi (waitTime)
 * - Tetkik durumları (examinations)
 */

import * as React from "react"
import {
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight,
  IconLayoutColumns,
  IconPrinter,
  IconFileExport,
  IconAlertTriangle,
  IconX,
  IconClock,
  IconTrash,
  IconInfoCircle,
  IconPhone,
  IconPill,
  IconDotsVertical,
  IconAccessible,
  IconClockPause,
  IconUserX,
} from "@tabler/icons-react"
import {
  flexRender,
  getCoreRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
  type VisibilityState,
} from "@tanstack/react-table"
import { toast } from "sonner"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

import { useDispatch } from 'react-redux';
import type { Patient } from '@/types/patient'
import { deletePatient } from "@/features/patients/patientSlice"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useNavigate } from "react-router-dom";

export const schema = z.object({
  id: z.number(),
  tcNo: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  gender: z.string(),
  birthDate: z.string(),
  status: z.string().optional(),
})

/**
 * MockHeader - Sahte veri sütunları için bilgilendirme başlığı
 * Backend entegrasyonu yapılana kadar geçici veri kullanıldığını gösterir
 */
// MockHeader - SİLİNDİ

const columns: ColumnDef<Patient>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <div className="flex items-center justify-center">
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Tümünü seç"
        />
      </div>
    ),
    cell: ({ row }) => (
      <div className="flex items-center justify-center">
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Satırı seç"
        />
      </div>
    ),
    enableSorting: false,
    enableHiding: false,
    size: 40,
  },

  {
    accessorKey: "protocolNo",
    header: () => <div className="text-center w-full">Sıra No</div>,
    cell: ({ row }) => (
      <div className="flex justify-center">
         <span className="font-mono text-xs font-semibold text-slate-700 tracking-tight">
           {row.original.protocolNo || "-"}
         </span>
      </div>
    ),
    enableSorting: true,
    enableHiding: false,
    size: 90,
  },

  {
    id: "priority",
    header: "Öncelik",
    cell: ({ row }) => {
      const priority = (row.original as any).priority; // Backend'den gelen: URGENT, CHRONIC, PRIORITY, NORMAL
      
      const isUrgent = priority === 'URGENT' || priority === 'ACİL';
      const isChronic = priority === 'CHRONIC' || priority === 'KRONİK';
      const isPriority = priority === 'PRIORITY' || priority === 'ÖNCELİKLİ';

      return (
        <div className="flex items-center justify-start gap-1.5">
          {isUrgent ? (
            <>
              <IconAlertTriangle className="size-4 text-red-500" />
              <span className="text-xs text-red-600 font-bold">Acil</span>
            </>
          ) : isChronic ? (
            <>
              <IconPill className="size-4 text-amber-500" />
              <span className="text-xs text-amber-600 font-medium">Kronik</span>
            </>
          ) : isPriority ? (
            <>
              <IconAccessible className="size-4 text-blue-500" />
              <span className="text-xs text-blue-600 font-medium">Öncelikli</span>
            </>
          ) : (
             <span className="text-xs text-slate-400 font-medium ml-2">-</span>
          )}
        </div>
      );
    },
    enableSorting: false,
    enableHiding: false,
    size: 100,
  },

  {
    id: "status",
    header: "Durum",
    cell: ({ row }) => {
        const rawStatus = (row.original as any).status || 'WAITING'; // Varsayılan: Bekliyor
        
        // Backend Status Mapping
        let statusLabel = "Bekliyor";
        let statusColor = "bg-amber-500";
        let textColor = "text-amber-700";

        if (rawStatus === 'IN_PROGRESS' || rawStatus === 'MUAYENEDE') {
            statusLabel = "Muayenede";
            statusColor = "bg-blue-500";
            textColor = "text-blue-700";
        } else if (rawStatus === 'COMPLETED' || rawStatus === 'TAMAMLANDI') {
             statusLabel = "Tamamlandı";
             statusColor = "bg-green-500";
             textColor = "text-green-700";
        } else if (rawStatus === 'CANCELLED' || rawStatus === 'IPTAL') {
             statusLabel = "İptal";
             statusColor = "bg-red-500";
             textColor = "text-red-700";
        }

        return (
            <div className="flex items-center gap-1.5">
                <div className={`size-2 rounded-full ${statusColor}`} />
                <span className={`text-xs font-medium ${textColor}`}>
                    {statusLabel}
                </span>
            </div>
        )
    }
  },


  {
    id: "fullName",
    header: "Ad Soyad",
    accessorFn: (row) => `${row.firstName} ${row.lastName}`,
    cell: ({ row }) => (
      <div className="flex flex-col">
        <span className="font-medium text-sm">
          {row.original.firstName} {row.original.lastName}
        </span>
        <span className="text-[10px] text-muted-foreground font-mono">
           {row.original.tcNo}
        </span>
      </div>
    ),
  },

  {
    accessorKey: "ageGender",
    header: "Yaş/Cinsiyet",
    cell: ({ row }) => {
      const age = row.original.age || "-";
      const g = row.original.gender?.toUpperCase() || "";
      const genderLabel = (g === "ERKEK" || g === "MALE" || g === "M" || g === "E") ? "E" : (g === "KADIN" || g === "FEMALE" || g === "F" || g === "K") ? "K" : "-";
      return <div className="font-medium text-sm">{age} / {genderLabel}</div>;
    },
  },

  {
    accessorKey: "bloodType",
    header: "Kan Grubu",
    cell: ({ row }) => {
      // Kan grubu formatını düzenle: "A+" -> "A Rh+"
      const bloodType = row.original.bloodType || "";
      const formatted = bloodType.replace(/([ABO]+)([-+])/, '$1 Rh$2');
      return (
        <Badge variant="outline" className="font-mono text-xs">
          {formatted || "-"}
        </Badge>
      );
    },
  },

  {
    accessorKey: "phone",
    header: "Telefon",
    cell: ({ row }) => {
      return <div className="font-mono text-xs text-muted-foreground">{row.original.phoneNumber || "-"}</div>;
    },
  },

  {
    accessorKey: "complaint",
    header: "Şikayet",
    cell: ({ row }) => {
      const complaint = row.original.complaint || "-";
      return <div className="max-w-[150px] truncate text-sm text-muted-foreground" title={complaint}>{complaint}</div>;
    },
  },

  {
    accessorKey: "waitTime",
    header: "Süre",
    cell: ({ row }) => {
      // Gerçek veri yoksa tire göster
      const createdAt = row.original.createdAt;
      
      if (!createdAt) {
          return <div className="text-xs text-gray-400">-</div>;
      }

      const time = new Date(createdAt).toLocaleTimeString('tr-TR', {hour: '2-digit', minute:'2-digit'});

      return (
        <Tooltip>
          <TooltipTrigger>
             <div className="flex items-center gap-1 text-sm font-medium text-gray-600">
               <IconClock className="size-3.5" />
               {/* Gerçek bekleme süresi hesaplaması buraya eklenebilir */}
               <span>{time}</span>
             </div>
          </TooltipTrigger>
          <TooltipContent>
            Giriş Saati: {time}
          </TooltipContent>
        </Tooltip>
      );
    },
  },

  {
    id: "examinations",
    header: "Tetkikler",
    cell: ({ row }) => {
      // Mock verileri kaldırdık. Backend verisi (tests array) varsa gösterilebilir.
      const tests = row.original.tests || [];
      const hasTests = tests.length > 0;

      return (
        <div className="flex items-center gap-2">
            {!hasTests && <span className="text-xs text-gray-400">-</span>}
            {hasTests && (
                <Badge variant="secondary" className="text-[10px]">
                    {tests.length} Tetkik
                </Badge>
            )}
        </div>
      );
    }
  },

  {
    id: "actions",
    header: () => <div className="w-full text-left pl-2 font-semibold text-slate-500">İşlemler</div>,
    cell: ({ row, table }) => {
      const dispatch = useDispatch();
      const navigate = useNavigate();
      // @ts-ignore
      const currentTab = table.options.meta?.currentTab || 'waiting';
      // @ts-ignore
      const onPostponePatient = table.options.meta?.onPostponePatient;
      // @ts-ignore
      const onMarkAsNoShow = table.options.meta?.onMarkAsNoShow;
      // @ts-ignore
      const onCallPatient = table.options.meta?.onCallPatient;
      // @ts-ignore
      const onDeletePatient = table.options.meta?.onDeletePatient;
      
      const handleDelete = async () => {
        const patientName = `${row.original.firstName} ${row.original.lastName}`;
        
        try {
          // Backend'e silme isteği gönder
          dispatch(deletePatient(row.original.id) as any);
          
          // State'i güncelle
          if (onDeletePatient) {
            onDeletePatient(row.original.id);
          }
          
          toast.success(`${patientName} silindi`, {
            duration: 3000,
          });
        } catch (error) {
          toast.error('Hasta silinirken bir hata oluştu', {
            duration: 4000,
          });
        }
      };

      const handleCallPatient = async () => {
        const patientName = `${row.original.firstName} ${row.original.lastName}`;
        
        // Toast bildirimi göster
        toast.info(`${patientName} poliklinik odasına çağrılıyor...`, {
          duration: 4000,
          icon: '📢',
        });
        
        try {
          // Backend'e status güncelleme isteği gönder
          const { updatePatientStatus } = await import('@/services/patientService');
          await updatePatientStatus(row.original.id, 'IN_PROGRESS');
          
          // Başarılı toast
          toast.success(`${patientName} muayeneye alındı`, {
            duration: 3000,
          });
          
          // State'i güncelle (sayfa yenilemesi yerine)
          if (onCallPatient) {
            onCallPatient(row.original.id);
          }
        } catch (error) {
          toast.error('Hasta çağrılırken bir hata oluştu', {
            duration: 4000,
          });
        }
      };

      const handlePostpone = () => {
        const patientName = `${row.original.firstName} ${row.original.lastName}`;
        
        if (onPostponePatient) {
          onPostponePatient(row.original.id);
          toast.info(`${patientName} bir sıra ertelendi`, {
            duration: 3000,
            icon: '⏳',
          });
        }
      };

      const handleNoShow = async () => {
        const patientName = `${row.original.firstName} ${row.original.lastName}`;
        
        try {
          const { updatePatientStatus } = await import('@/services/patientService');
          await updatePatientStatus(row.original.id, 'CANCELLED');
          
          toast.warning(`${patientName} gelmedi olarak işaretlendi`, {
            duration: 3000,
            icon: '🚫',
          });
          
          if (onMarkAsNoShow) {
            onMarkAsNoShow(row.original.id);
          }
          
          window.location.reload();
        } catch (error) {
          toast.error('İşlem sırasında bir hata oluştu', {
            duration: 4000,
          });
        }
      };

      const handleViewPatient = () => {
        navigate(`/dashboard/examination/${row.original.id}`);
      };

      const handleDetail = () => {
        console.log('Detay göster:', row.original.id);
      };

      return (
        <div className="flex justify-start items-center gap-2">
          {/* Tab-specific action button */}
          {currentTab === 'waiting' && (
            <div className="flex items-center gap-1">
              <Button 
                size="sm" 
                onClick={handleCallPatient}
                variant="ghost"
                className="h-7 px-3 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                Çağır
              </Button>
              <Button 
                size="sm" 
                onClick={handlePostpone}
                variant="ghost"
                className="h-7 px-2 text-xs font-medium text-amber-600 hover:bg-amber-50"
                title="Bir sıra ertele"
              >
                <IconClockPause className="size-4" />
              </Button>
              <Button 
                size="sm" 
                onClick={handleNoShow}
                variant="ghost"
                className="h-7 px-2 text-xs font-medium text-orange-600 hover:bg-orange-50"
                title="Gelmedi olarak işaretle"
              >
                <IconUserX className="size-4" />
              </Button>
            </div>
          )}
          {(currentTab === 'all' || !currentTab) && (
            <Button 
              size="sm" 
              onClick={handleDetail}
              variant="ghost"
              className="h-7 px-3 text-xs font-medium text-slate-600 hover:bg-slate-100"
            >
              Detay
            </Button>
          )}
          {currentTab === 'in-progress' && (
            <Button 
              size="sm" 
              onClick={handleViewPatient}
              variant="outline"
              className="h-8 px-3 text-xs font-medium"
            >
              Görüntüle
            </Button>
          )}
          {currentTab === 'completed' && (
            <Button 
              size="sm" 
              onClick={handleDetail}
              variant="outline"
              className="h-8 px-3 text-xs font-medium"
            >
              Detay
            </Button>
          )}

          {/* Dikey Üç Nokta Menü */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <IconDotsVertical className="size-4 text-slate-500" />
                <span className="sr-only">İşlemler menüsü</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">

              <button 
                className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors hover:bg-accent hover:text-accent-foreground w-full text-left"
                onClick={() => console.log('Hasta detayı:', row.original.id)}
              >
                <IconInfoCircle className="size-4 mr-2" />
                Hasta Detayı
              </button>

              <button 
                className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors hover:bg-accent hover:text-accent-foreground w-full text-left"
                onClick={() => console.log('İletişim:', row.original.id)}
              >
                <IconPhone className="size-4 mr-2" />
                İletişim Bilgileri
              </button>

              <button 
                className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors hover:bg-accent hover:text-accent-foreground w-full text-left"
                onClick={() => console.log('Geçmiş:', row.original.id)}
              >
                <IconClock className="size-4 mr-2" />
                Geçmiş Muayeneler
              </button>

              <div className="h-px bg-border my-1" />

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <button className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors hover:bg-accent hover:text-accent-foreground w-full text-left text-destructive">
                    <IconTrash className="size-4 mr-2" />
                    Hastayı Sil
                  </button>
                </AlertDialogTrigger>
                <AlertDialogContent className="max-w-md">
                  <AlertDialogHeader>
                    <AlertDialogTitle>Hastayı Sil</AlertDialogTitle>
                    <AlertDialogDescription>
                      <strong>{row.original.firstName} {row.original.lastName}</strong> isimli hastayı silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>İptal</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                      Evet, Sil
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )
    },
    enableSorting: false,
    enableHiding: false,
  },
]

export function DataTable({
  data: initialData,
  currentTab = 'waiting',
  onTabChange,
  tabCounts,
}: {
  data: Patient[]
  currentTab?: 'all' | 'waiting' | 'in-progress' | 'completed'
  onTabChange?: (tab: 'all' | 'waiting' | 'in-progress' | 'completed') => void
  tabCounts?: { all: number; waiting: number; inProgress: number; completed: number }
}) {
  const [data, setData] = React.useState(() => initialData)
  const [rowSelection, setRowSelection] = React.useState({})
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({})
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    []
  )
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [pagination, setPagination] = React.useState({
    pageIndex: 0,
    pageSize: 10,
  })

  // Redux data changes handling
  React.useEffect(() => {
    setData(initialData)
  }, [initialData])

  // Tab değişiminde 'status' kolonunu yönet
  React.useEffect(() => {
    setColumnVisibility(prev => ({
      ...prev,
      status: currentTab === 'all'
    }));
  }, [currentTab]);

  // Ertele fonksiyonu - hastayı bir sıra aşağı kaydır
  const handlePostponePatient = React.useCallback((patientId: number) => {
    setData(prevData => {
      const currentIndex = prevData.findIndex(p => p.id === patientId);
      if (currentIndex === -1 || currentIndex >= prevData.length - 1) {
        return prevData; // Son sırada ise veya bulunamazsa değişiklik yapma
      }
      
      const newData = [...prevData];
      // Swap işlemi
      [newData[currentIndex], newData[currentIndex + 1]] = [newData[currentIndex + 1], newData[currentIndex]];
      return newData;
    });
  }, []);

  // Gelmedi callback'i (opsiyonel yerel state güncellemesi için)
  const handleMarkAsNoShow = React.useCallback((patientId: number) => {
    setData(prevData => prevData.filter(p => p.id !== patientId));
  }, []);

  // Çağır callback'i - hastayı IN_PROGRESS'e çek ve listeden düşür
  const handleCallPatient = React.useCallback((patientId: number) => {
    setData(prevData => 
      prevData.map(p => 
        p.id === patientId 
          ? { ...p, status: 'IN_PROGRESS' as const }
          : p
      )
    );
  }, []);

  // Sil callback'i - hastayı listeden kaldır
  const handleDeletePatient = React.useCallback((patientId: number) => {
    setData(prevData => prevData.filter(p => p.id !== patientId));
  }, []);

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      columnVisibility,
      rowSelection,
      columnFilters,
      pagination,
    },
    meta: {
      currentTab, // Tab bilgisini table meta'ya ekle
      onPostponePatient: handlePostponePatient, // Ertele fonksiyonu
      onMarkAsNoShow: handleMarkAsNoShow, // Gelmedi fonksiyonu
      onCallPatient: handleCallPatient, // Çağır fonksiyonu
      onDeletePatient: handleDeletePatient, // Sil fonksiyonu
    },
    getRowId: (row) => row.id.toString(),
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
  })

  const selectedRows = table.getFilteredSelectedRowModel().rows;
  const hasSelection = selectedRows.length > 0;

  const handleBulkDelete = () => {
    if (confirm(`${selectedRows.length} hastayı silmek istediğinizden emin misiniz?`)) {
      console.log("Silinen hastalar:", selectedRows.map(r => r.original.id));
      table.resetRowSelection();
    }
  };

  const handleBulkPrint = () => {
    console.log("Yazdırılacak hastalar:", selectedRows.map(r => r.original));
  };

  const handleBulkExport = () => {
    console.log("Dışa aktarılacak hastalar:", selectedRows.map(r => r.original));
  };

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3">
        {/* Üst Satır: Tab'lar, Arama ve Filtreler - TEK SATIRDA */}
        <div className="flex items-center justify-between gap-4">
          {/* Sol: Tab'lar + Arama */}
          <div className="flex items-center gap-3 flex-1">
            {/* Tab'lar */}
            {onTabChange && tabCounts && (
              <Tabs value={currentTab} onValueChange={(value) => onTabChange(value as 'all' | 'waiting' | 'in-progress' | 'completed')} className="shrink-0">
                <TabsList className="h-9">
                  <TabsTrigger value="all" className="text-xs">
                    Tüm Hastalar
                    {tabCounts.all > 0 && (
                      <Badge variant="secondary" className="ml-1.5 rounded-full px-1.5 py-0 text-[10px] leading-tight">
                        {tabCounts.all}
                      </Badge>
                    )}
                  </TabsTrigger>
                  <TabsTrigger value="waiting" className="text-xs">
                    Bekleyenler
                    {tabCounts.waiting > 0 && (
                      <Badge variant="secondary" className="ml-1.5 rounded-full px-1.5 py-0 text-[10px] leading-tight">
                        {tabCounts.waiting}
                      </Badge>
                    )}
                  </TabsTrigger>
                  <TabsTrigger value="in-progress" className="text-xs">
                    Muayenede
                    {tabCounts.inProgress > 0 && (
                      <Badge variant="secondary" className="ml-1.5 rounded-full px-1.5 py-0 text-[10px] leading-tight">
                        {tabCounts.inProgress}
                      </Badge>
                    )}
                  </TabsTrigger>
                  <TabsTrigger value="completed" className="text-xs">
                    Tamamlananlar
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            )}
            
            {/* Arama */}
            <Input
              placeholder="TC No, Ad veya Soyad ile ara..."
              value={(table.getColumn("fullName")?.getFilterValue() as string) ?? ""}
              onChange={(event) =>
                table.getColumn("fullName")?.setFilterValue(event.target.value)
              }
              className="max-w-sm focus-visible:ring-0 focus-visible:ring-offset-0"
            />
            
            {table.getColumn("priority") && (
            <Select
              value={(table.getColumn("priority")?.getFilterValue() as string) ?? "all"}
              onValueChange={(value) =>
                table.getColumn("priority")?.setFilterValue(value === "all" ? "" : value)
              }
            >
              <SelectTrigger className="w-[180px] h-9">
                <SelectValue placeholder="Öncelik Durumu" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tümü</SelectItem>
                <SelectItem value="urgent">Acil</SelectItem>
                <SelectItem value="chronic">Kronik</SelectItem>
                <SelectItem value="priority">Öncelikli</SelectItem>
                <SelectItem value="normal">Normal</SelectItem>
              </SelectContent>
            </Select>
            )}
          </div>
          
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="h-9 ml-auto">
                  <IconLayoutColumns className="size-4 mr-2" />
                  <span className="hidden lg:inline">Kolonlar</span>
                  <IconChevronDown className="size-4 ml-2" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                {table
                  .getAllColumns()
                  .filter(
                    (column) =>
                      typeof column.accessorFn !== "undefined" &&
                      column.getCanHide()
                  )
                  .map((column) => {
                    const columnLabels: Record<string, string> = {
                      priority: "Öncelik",
                      protocolNo: "Sıra No",
                      fullName: "Ad Soyad",
                      ageGender: "Yaş/Cinsiyet",
                      tcNo: "TC No",
                      status: "Durum",
                      registrationTime: "Süre",
                      complaint: "Şikayet"
                    };

                    return (
                      <DropdownMenuCheckboxItem
                        key={column.id}
                        className="capitalize"
                        checked={column.getIsVisible()}
                        onCheckedChange={(value) =>
                          column.toggleVisibility(!!value)
                        }
                      >
                        {columnLabels[column.id] || column.id}
                      </DropdownMenuCheckboxItem>
                    )
                  })}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Alt Satır: Toplu İşlemler (Sadece seçim varsa göster) */}
        {hasSelection && (
          <div className="flex items-center gap-2 px-3 bg-muted rounded-md h-9">
            <span className="text-sm font-medium">
              {selectedRows.length} hasta seçildi
            </span>
            <div className="flex items-center gap-2 ml-auto">
              <Button variant="outline" size="sm" onClick={handleBulkPrint}>
                <IconPrinter className="size-4" />
                <span className="hidden sm:inline ml-1">Yazdır</span>
              </Button>
              <Button variant="outline" size="sm" onClick={handleBulkExport}>
                <IconFileExport className="size-4" />
                <span className="hidden sm:inline ml-1">Dışa Aktar</span>
              </Button>
              <Button variant="destructive" size="sm" onClick={handleBulkDelete}>
                <IconTrash className="size-4" />
                <span className="hidden sm:inline ml-1">Sil</span>
              </Button>
              <Button variant="outline" size="sm" onClick={() => table.resetRowSelection()}>
                 <IconX className="size-4" />
                 <span className="hidden sm:inline ml-1">İptal</span>
              </Button>

            </div>
          </div>
        )}
      </div>
      
        <div className="overflow-hidden rounded-lg border">
            <Table>
              <TableHeader className="bg-muted sticky top-0 z-10">
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => {
                      return (
                        <TableHead key={header.id} colSpan={header.colSpan} className="text-left">
                          {header.isPlaceholder
                            ? null
                            : flexRender(
                                header.column.columnDef.header,
                                header.getContext()
                              )}
                        </TableHead>
                      )
                    })}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody className="**:data-[slot=table-cell]:first:w-8">
                {table.getRowModel().rows?.length ? (
                    table.getRowModel().rows.map((row) => {
                      const priority = (row.original as any).priority;
                      const isUrgent = priority === 'URGENT' || priority === 'ACİL';
                      const isPriority = priority === 'PRIORITY' || priority === 'ÖNCELİKLİ';
                      
                      // Satır arka plan rengi
                      let rowClassName = "";
                      if (isUrgent) {
                        rowClassName = "bg-red-50 hover:bg-red-100";
                      } else if (isPriority) {
                        rowClassName = "bg-blue-50 hover:bg-blue-100";
                      }
                      
                      return (
                        <TableRow
                          key={row.id}
                          data-state={row.getIsSelected() && "selected"}
                          className={rowClassName}
                        >
                          {row.getVisibleCells().map((cell) => (
                            <TableCell key={cell.id} className="text-left">
                              {flexRender(
                                cell.column.columnDef.cell,
                                cell.getContext()
                              )}
                            </TableCell>
                          ))}
                        </TableRow>
                      );
                    })
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={columns.length}
                      className="h-24 text-center"
                    >
                      Sonuç bulunamadı.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
        </div>
        <div className="flex items-center justify-between px-4 py-4">
          <div className="text-muted-foreground hidden flex-1 text-sm lg:flex">
            {table.getFilteredSelectedRowModel().rows.length} /{" "}
            {table.getFilteredRowModel().rows.length} satır seçildi.
          </div>
          <div className="flex w-full items-center gap-8 lg:w-fit">
            <div className="hidden items-center gap-2 lg:flex">
                <p className="text-sm font-medium">Sayfa başına</p>
              <Select
                value={`${table.getState().pagination.pageSize}`}
                onValueChange={(value) => {
                  table.setPageSize(Number(value))
                }}
              >
                <SelectTrigger size="sm" className="w-20" id="rows-per-page">
                  <SelectValue
                    placeholder={table.getState().pagination.pageSize}
                  />
                </SelectTrigger>
                <SelectContent side="top">
                  {[10, 20, 30, 40, 50].map((pageSize) => (
                    <SelectItem key={pageSize} value={`${pageSize}`}>
                      {pageSize}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex w-fit items-center justify-center text-sm font-medium">
              Sayfa {table.getState().pagination.pageIndex + 1} /{" "}
              {table.getPageCount()}
            </div>
            <div className="ml-auto flex items-center gap-2 lg:ml-0">
              <Button
                variant="outline"
                className="hidden h-8 w-8 p-0 lg:flex"
                onClick={() => table.setPageIndex(0)}
                disabled={!table.getCanPreviousPage()}
              >
                <span className="sr-only">İlk sayfa</span>
                <IconChevronsLeft className="size-4" />
              </Button>
              <Button
                variant="outline"
                className="size-8"
                size="icon"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
              >
                <span className="sr-only">Önceki</span>
                <IconChevronLeft className="size-4" />
              </Button>
              <Button
                variant="outline"
                className="size-8"
                size="icon"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
              >
                <span className="sr-only">Sonraki</span>
                <IconChevronRight className="size-4" />
              </Button>
              <Button
                variant="outline"
                className="hidden size-8 lg:flex"
                size="icon"
                onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                disabled={!table.getCanNextPage()}
              >
                <span className="sr-only">Son sayfa</span>
                <IconChevronsRight className="size-4" />
              </Button>
            </div>
          </div>
        </div>
    </div>
  )
}
