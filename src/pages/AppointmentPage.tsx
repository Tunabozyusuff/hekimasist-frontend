import React, { useState, useRef, useEffect } from 'react';
import { toast } from "sonner";
import { format, addDays, startOfWeek } from 'date-fns';
import { tr } from 'date-fns/locale';
import { 
  IconCalendarPlus, 
  IconUser,
  IconPhone,
  IconId,
  IconCalendar,
  IconDroplet,
  IconGenderMale,
  IconStethoscope,
  IconAlertCircle,
  IconClock,
  IconChevronLeft,
  IconChevronRight,
  IconFilter,
  IconX,
  IconCheck,
  IconCalendarStats,
  IconUsers,
  IconClipboardCheck,
} from '@tabler/icons-react';


// FullCalendar imports
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import listPlugin from '@fullcalendar/list';
import type { EventClickArg, DateSelectArg, EventContentArg } from '@fullcalendar/core';

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// Service Imports
import { 
    getDoctors, 
    getComplaints, 
    getClinics,
    createAppointment, 
    updateAppointmentStatus,
    type Doctor,
    type Complaint,
    type Appointment
} from '@/services/appointmentService';

// Types
interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  backgroundColor: string;
  borderColor: string;
  textColor: string;
  extendedProps: Omit<Appointment, 'id' | 'start' | 'end'> & { doctorName?: string }; // Backend verisine göre adapte edilecek
}

// Priority Badge Component
const PriorityBadge = ({ priority }: { priority: 'URGENT' | 'CHRONIC' | 'NORMAL' }) => {
  const config = {
    URGENT: { label: 'ACİL', className: 'bg-red-100 text-red-700 border-red-200' },
    CHRONIC: { label: 'KRONİK', className: 'bg-amber-100 text-amber-700 border-amber-200' },
    NORMAL: { label: 'NORMAL', className: 'bg-blue-100 text-blue-700 border-blue-200' },
  };
  
  const { label, className } = config[priority || 'NORMAL']; // Fallback
  return <Badge variant="outline" className={cn("text-[10px] font-semibold", className)}>{label}</Badge>;
};

// Stats Card Component
const StatsCard = ({ icon: Icon, label, value, trend, trendUp }: { 
  icon: React.ElementType; 
  label: string; 
  value: string | number; 
  trend?: string;
  trendUp?: boolean;
}) => (
  <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-4">
    <div className="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center">
      <Icon className="w-6 h-6 text-slate-600" />
    </div>
    <div className="flex-1">
      <p className="text-2xl font-bold text-slate-900">{value}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
    {trend && (
      <div className={cn("text-xs font-medium", trendUp ? "text-green-600" : "text-red-600")}>
        {trend}
      </div>
    )}
  </div>
);

export default function AppointmentPage() {
  const calendarRef = useRef<FullCalendar>(null);
  
  // Data States
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [doctorsList, setDoctorsList] = useState<Doctor[]>([]);
  const [complaintsList, setComplaintsList] = useState<Complaint[]>([]);
  const [clinicsList, setClinicsList] = useState<any[]>([]);

  const [, setSelectedDate] = useState<Date | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [isNewAppointmentOpen, setIsNewAppointmentOpen] = useState(false);
  const [isEventDetailOpen, setIsEventDetailOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [currentView, setCurrentView] = useState<'dayGridMonth' | 'timeGridWeek' | 'timeGridDay' | 'listWeek'>('timeGridWeek');
  
  // Filters
  const [filterDoctor, setFilterDoctor] = useState<string>('all');
  const [filterClinic, setFilterClinic] = useState<string>('all');
  
  // Form State
  const [formData, setFormData] = useState({
    tcNo: '',
    fullName: '',
    phone: '',
    gender: '',
    birthDate: '',
    bloodType: '',
    doctor: '',
    complaint: '',
    priority: 'NORMAL' as 'URGENT' | 'CHRONIC' | 'NORMAL',
    appointmentDate: '',
    appointmentTime: '',
  });

  // Load Initial Data
  useEffect(() => {
      const loadData = async () => {
          try {
              const [docs, comps, clines] = await Promise.all([
                  getDoctors(),
                  getComplaints(),
                  getClinics()
              ]);
              console.log("✅ Doktorlar yüklendi:", docs.length);
              console.log("✅ Şikayetler yüklendi:", comps.length, comps);
              console.log("✅ Poliklinikler yüklendi:", clines.length);
              setDoctorsList(docs);
              setComplaintsList(comps);
              setClinicsList(clines);
          } catch (error) {
              console.error("❌ Veriler yüklenirken hata:", error);
              // Hata durumunda sessizce devam (veya toast)
          }
      };
      loadData();
  }, []);



  // Stats hesaplama (Backend verisine göre güncellenecek, şimdilik 0)
  const todayAppointments = events.filter(e => {
    const today = new Date();
    return e.start.toDateString() === today.toDateString();
  }).length;
  
  const weekAppointments = events.filter(e => {
    const today = new Date();
    const weekStart = startOfWeek(today, { weekStartsOn: 1 });
    const weekEnd = addDays(weekStart, 7);
    return e.start >= weekStart && e.start < weekEnd;
  }).length;

  const urgentCount = events.filter(e => e.extendedProps.priority === 'URGENT').length;

  // Event handlers
  const handleDateSelect = (selectInfo: DateSelectArg) => {
    setSelectedDate(selectInfo.start);
    setFormData(prev => ({
      ...prev,
      appointmentDate: format(selectInfo.start, 'yyyy-MM-dd'),
      appointmentTime: format(selectInfo.start, 'HH:mm'),
    }));
    setIsNewAppointmentOpen(true);
  };

  const handleEventClick = (clickInfo: EventClickArg) => {
    const event = events.find(e => e.id === clickInfo.event.id);
    if (event) {
      setSelectedEvent(event);
      setIsEventDetailOpen(true);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name === 'tcNo' && (!/^\d*$/.test(value) || value.length > 11)) return;
    if (name === 'phone' && (!/^\d*$/.test(value) || value.length > 11)) return;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: string, value: string) => {
    if (name === 'complaint') {
      const selectedComplaint = complaintsList.find(c => c.label === value);
      setFormData(prev => ({ 
        ...prev, 
        complaint: value,
        priority: selectedComplaint ? selectedComplaint.priority : 'NORMAL'
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.tcNo.length !== 11) {
      toast.error("Hata", { description: "TC Kimlik No 11 haneli olmalıdır." });
      return;
    }
    
    if (!formData.appointmentDate || !formData.appointmentTime) {
      toast.error("Eksik Bilgi", { description: "Lütfen tarih ve saat bilgilerini kontrol ediniz." });
      return;
    }

    if (!formData.doctor) {
      toast.error("Eksik Bilgi", { description: "Lütfen doktor seçiniz." });
      return;
    }

    setLoading(true);

    try {
      // Backend Servis Çağrısı
      await createAppointment(formData);

      toast.success("Randevu Oluşturuldu", {
        description: `Randevu başarıyla kaydedildi.`
      });

      // Form temizle
      setFormData({
        tcNo: '',
        fullName: '',
        phone: '',
        gender: '',
        birthDate: '',
        bloodType: '',
        doctor: '',
        complaint: '',
        priority: 'NORMAL',
        appointmentDate: '',
        appointmentTime: '',
      });
      
      setIsNewAppointmentOpen(false);
      // TODO: Randevuları yeniden yükle (Events refresh)

    } catch (error: any) {
      console.error("İstek Hatası:", error);
      toast.error("İşlem Başarısız", {
        description: error.message || "Bağlantı hatası oluştu."
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancelAppointment = async () => {
    if (selectedEvent) {
      try {
          // Backend çağrısı
          await updateAppointmentStatus(selectedEvent.id, 'CANCELLED');
          
          setEvents(prev => prev.filter(e => e.id !== selectedEvent.id)); // Optimistic UI
          
          toast.success("Randevu İptal Edildi", {
            description: `${selectedEvent.extendedProps.fullName || 'Hasta'} randevusu iptal edildi.`
          });
          setIsEventDetailOpen(false);
          setSelectedEvent(null);
      } catch (error) {
          toast.error("İptal işlemi başarısız oldu.");
      }
    }
  };

  // Takvim navigasyonu
  const handlePrev = () => {
    calendarRef.current?.getApi().prev();
  };

  const handleNext = () => {
    calendarRef.current?.getApi().next();
  };

  const handleToday = () => {
    calendarRef.current?.getApi().today();
  };

  const handleViewChange = (view: typeof currentView) => {
    setCurrentView(view);
    calendarRef.current?.getApi().changeView(view);
  };

  // Event render
  const renderEventContent = (eventInfo: EventContentArg) => {
    return (
      <div className="px-1.5 py-0.5 overflow-hidden">
        <div className="font-medium text-[11px] truncate">{eventInfo.event.title}</div>
        <div className="text-[9px] opacity-75 truncate">{eventInfo.event.extendedProps.doctorName}</div>
      </div>
    );
  };

  // Filtrelenmiş eventler
  const filteredEvents = events.filter(event => {
    if (filterDoctor !== 'all' && event.extendedProps.doctor !== filterDoctor) return false;
    return true;
  });

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] bg-slate-50/50">
      
      {/* Header Section */}
      <div className="bg-white border-b border-slate-200 px-6 py-6">
        
        {/* Stats Row */}
        <div className="grid grid-cols-4 gap-5">
          <StatsCard 
            icon={IconCalendar} 
            label="Bugünkü Randevular" 
            value={todayAppointments}
          />
          <StatsCard 
            icon={IconCalendarStats} 
            label="Bu Hafta" 
            value={weekAppointments}
          />
          <StatsCard 
            icon={IconAlertCircle} 
            label="Acil Randevular" 
            value={urgentCount}
          />
          <StatsCard 
            icon={IconUsers} 
            label="Toplam Randevu" 
            value={events.length}
          />
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left Sidebar - Filters & Quick Actions */}
        <div className="w-64 bg-white border-r border-slate-200 p-4 flex flex-col gap-4 overflow-y-auto">
          
          {/* View Switcher */}
          <div className="space-y-2">
            <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Görünüm</Label>
            <div className="grid grid-cols-2 gap-1">
              {[
                { key: 'timeGridWeek', label: 'Hafta' },
                { key: 'timeGridDay', label: 'Gün' },
                { key: 'dayGridMonth', label: 'Ay' },
                { key: 'listWeek', label: 'Liste' },
              ].map(view => (
                <Button
                  key={view.key}
                  variant={currentView === view.key ? "default" : "outline"}
                  size="sm"
                  className={cn(
                    "text-xs h-8",
                    currentView === view.key 
                      ? "bg-slate-900 text-white" 
                      : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                  )}
                  onClick={() => handleViewChange(view.key as typeof currentView)}
                >
                  {view.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Doctor Filter */}
          <div className="space-y-2">
            <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1">
              <IconFilter className="w-3 h-3" />
              Doktor Filtrele
            </Label>
            <Select value={filterDoctor} onValueChange={setFilterDoctor}>
              <SelectTrigger className="h-9 text-sm">
                <SelectValue placeholder="Tümü" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Doktorlar</SelectItem>
                {doctorsList.map(doc => (
                  <SelectItem key={doc.id} value={doc.id}>
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-2 h-2 rounded-full" 
                        style={{ backgroundColor: doc.color || '#ccc' }}
                      />
                      {doc.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Clinic Filter */}
          <div className="space-y-2">
            <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Poliklinik</Label>
            <Select value={filterClinic} onValueChange={setFilterClinic}>
              <SelectTrigger className="h-9 text-sm">
                <SelectValue placeholder="Tümü" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tüm Poliklinikler</SelectItem>
                {clinicsList.map(clinic => (
                  <SelectItem key={clinic.id} value={clinic.id}>
                     {clinic.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Legend */}
          <div className="space-y-2 mt-auto">
            <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Öncelik Renkleri</Label>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <div className="w-3 h-3 rounded-sm bg-red-100 border border-red-400" />
                <span>Acil</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <div className="w-3 h-3 rounded-sm bg-amber-100 border border-amber-400" />
                <span>Kronik</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <div className="w-3 h-3 rounded-sm bg-blue-100 border border-blue-400" />
                <span>Normal</span>
              </div>
            </div>
          </div>
        </div>

        {/* Calendar Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          
          {/* Calendar Toolbar */}
          <div className="bg-white border-b border-slate-200 px-4 py-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handlePrev} className="h-8 w-8 p-0">
                <IconChevronLeft className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={handleToday} className="h-8 px-3 text-xs">
                Bugün
              </Button>
              <Button variant="outline" size="sm" onClick={handleNext} className="h-8 w-8 p-0">
                <IconChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* FullCalendar */}
          <div className="flex-1 p-4 overflow-hidden">
            <div className="bg-white rounded-lg border border-slate-200 h-full overflow-hidden">
              <FullCalendar
                ref={calendarRef}
                plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin, listPlugin]}
                initialView={currentView}
                locale="tr"
                headerToolbar={false}
                height="100%"
                events={filteredEvents}
                selectable={true}
                selectMirror={true}
                dayMaxEvents={true}
                weekends={true}
                select={handleDateSelect}
                eventClick={handleEventClick}
                eventContent={renderEventContent}
                slotMinTime="08:00:00"
                slotMaxTime="18:00:00"
                slotDuration="00:15:00"
                slotLabelInterval="01:00:00"
                slotLabelFormat={{
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: false
                }}
                allDaySlot={false}
                nowIndicator={true}
                businessHours={{
                  daysOfWeek: [1, 2, 3, 4, 5],
                  startTime: '09:00',
                  endTime: '17:00',
                }}
                eventTimeFormat={{
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: false
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* New Appointment Dialog */}
      <Dialog open={isNewAppointmentOpen} onOpenChange={setIsNewAppointmentOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <IconCalendarPlus className="w-5 h-5 text-slate-700" />
              Yeni Randevu Oluştur
            </DialogTitle>
            <DialogDescription>
              Hasta bilgilerini ve randevu detaylarını giriniz.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            
            {/* Hasta Bilgileri */}
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <IconUser className="w-4 h-4" />
                Hasta Bilgileri
              </h4>
              
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="tcNo" className="text-xs font-medium text-slate-600">
                    TC Kimlik No <span className="text-red-500">*</span>
                  </Label>
                  <div className="relative">
                    <IconId className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input 
                      id="tcNo" 
                      name="tcNo" 
                      placeholder="11 haneli TC"
                      value={formData.tcNo}
                      onChange={handleInputChange}
                      maxLength={11}
                      className="pl-9 h-9 text-sm"
                      required
                    />
                  </div>
                </div>
                
                <div className="space-y-1.5">
                  <Label htmlFor="fullName" className="text-xs font-medium text-slate-600">
                    Ad Soyad <span className="text-red-500">*</span>
                  </Label>
                  <div className="relative">
                    <IconUser className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input 
                      id="fullName" 
                      name="fullName" 
                      placeholder="Ad Soyad"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      className="pl-9 h-9 text-sm"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="phone" className="text-xs font-medium text-slate-600">Telefon</Label>
                  <div className="relative">
                    <IconPhone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input 
                      id="phone" 
                      name="phone" 
                      placeholder="05XX..."
                      value={formData.phone}
                      onChange={handleInputChange}
                      maxLength={11}
                      className="pl-9 h-9 text-sm"
                    />
                  </div>
                </div>
                
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-slate-600">Cinsiyet</Label>
                  <Select value={formData.gender} onValueChange={(v) => handleSelectChange('gender', v)}>
                    <SelectTrigger className="h-9 text-sm w-full">
                      <IconGenderMale className="w-4 h-4 text-slate-400 mr-1" />
                      <SelectValue placeholder="Seçiniz" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ERKEK">Erkek</SelectItem>
                      <SelectItem value="KADIN">Kadın</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-slate-600">Kan Grubu</Label>
                  <Select value={formData.bloodType} onValueChange={(v) => handleSelectChange('bloodType', v)}>
                    <SelectTrigger className="h-9 text-sm w-full">
                      <IconDroplet className="w-4 h-4 text-slate-400 mr-1" />
                      <SelectValue placeholder="Seçiniz" />
                    </SelectTrigger>
                    <SelectContent>
                      {["A Rh+", "A Rh-", "B Rh+", "B Rh-", "AB Rh+", "AB Rh-", "0 Rh+", "0 Rh-"].map(bt => (
                        <SelectItem key={bt} value={bt}>{bt}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-1.5">
                  <Label htmlFor="birthDate" className="text-xs font-medium text-slate-600">Doğum Tarihi</Label>
                  <Input 
                    id="birthDate" 
                    name="birthDate" 
                    type="date"
                    value={formData.birthDate}
                    onChange={handleInputChange}
                    className="h-9 text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Randevu Bilgileri */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <h4 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <IconStethoscope className="w-4 h-4" />
                Randevu Bilgileri
              </h4>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="appointmentDate" className="text-xs font-medium text-slate-600">
                    Tarih <span className="text-red-500">*</span>
                  </Label>
                  <div className="relative">
                    <IconCalendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input 
                      id="appointmentDate" 
                      name="appointmentDate" 
                      type="date"
                      value={formData.appointmentDate}
                      onChange={handleInputChange}
                      className="pl-9 h-9 text-sm"
                      required
                    />
                  </div>
                </div>
                
                <div className="space-y-1.5">
                  <Label htmlFor="appointmentTime" className="text-xs font-medium text-slate-600">
                    Saat <span className="text-red-500">*</span>
                  </Label>
                  <div className="relative">
                    <IconClock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <Input 
                      id="appointmentTime" 
                      name="appointmentTime" 
                      type="time"
                      value={formData.appointmentTime}
                      onChange={handleInputChange}
                      className="pl-9 h-9 text-sm"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-slate-600">
                    Doktor <span className="text-red-500">*</span>
                  </Label>
                  <Select value={formData.doctor} onValueChange={(v) => handleSelectChange('doctor', v)}>
                    <SelectTrigger className="h-9 text-sm w-full">
                      <SelectValue placeholder="Doktor Seçiniz" />
                    </SelectTrigger>
                    <SelectContent>
                      {doctorsList.map(doc => (
                        <SelectItem key={doc.id} value={doc.id}>
                          <div className="flex items-center gap-2">
                            <div 
                              className="w-2 h-2 rounded-full" 
                              style={{ backgroundColor: doc.color || '#ccc' }}
                            />
                            <span>{doc.name}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-slate-600">
                    Şikayet / Sebep <span className="text-red-500">*</span>
                  </Label>
                  <Select value={formData.complaint} onValueChange={(v) => handleSelectChange('complaint', v)}>
                    <SelectTrigger className="h-9 text-sm w-full">
                      <SelectValue placeholder="Şikayet Seçiniz" />
                    </SelectTrigger>
                    <SelectContent className="max-h-[200px]">
                      {complaintsList.map(item => (
                        <SelectItem key={item.id} value={item.label}>
                          <div className="flex items-center gap-2">
                            <span>{item.label}</span>
                            <PriorityBadge priority={item.priority} />
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {formData.priority !== 'NORMAL' && (
                <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50">
                  <IconAlertCircle className={cn(
                    "w-4 h-4",
                    formData.priority === 'URGENT' ? "text-red-500" : "text-amber-500"
                  )} />
                  <span className="text-xs text-slate-600">
                    Bu randevu <strong>{formData.priority === 'URGENT' ? 'ACİL' : 'KRONİK'}</strong> öncelikli olarak işaretlenecektir.
                  </span>
                </div>
              )}
            </div>

            <DialogFooter className="pt-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setIsNewAppointmentOpen(false)}
                className="gap-1"
              >
                <IconX className="w-4 h-4" />
                İptal
              </Button>
              <Button 
                type="submit" 
                className="bg-slate-900 hover:bg-slate-800 gap-1"
                disabled={loading}
              >
                <IconCheck className="w-4 h-4" />
                {loading ? 'Kaydediliyor...' : 'Randevu Oluştur'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Event Detail Dialog */}
      <Dialog open={isEventDetailOpen} onOpenChange={setIsEventDetailOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <IconClipboardCheck className="w-5 h-5 text-slate-700" />
              Randevu Detayları
            </DialogTitle>
          </DialogHeader>

          {selectedEvent && (
            <div className="space-y-4 mt-2">
              {/* Hasta Bilgisi */}
              <div className="p-4 rounded-lg bg-slate-50 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-slate-900">{selectedEvent.extendedProps.fullName || 'İsimsiz'}</h4>
                  <PriorityBadge priority={selectedEvent.extendedProps.priority || 'NORMAL'} />
                </div>
                
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="flex items-center gap-2 text-slate-600">
                    <IconId className="w-4 h-4" />
                    <span>{selectedEvent.extendedProps.tcNo || '-'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <IconPhone className="w-4 h-4" />
                    <span>{selectedEvent.extendedProps.phone || '-'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <IconGenderMale className="w-4 h-4" />
                    <span>{selectedEvent.extendedProps.gender || '-'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <IconDroplet className="w-4 h-4" />
                    <span>{selectedEvent.extendedProps.bloodType || '-'}</span>
                  </div>
                </div>
              </div>

              {/* Randevu Bilgisi */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <IconCalendar className="w-4 h-4 text-slate-500" />
                  <span className="font-medium">
                    {format(selectedEvent.start, 'd MMMM yyyy, EEEE', { locale: tr })}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <IconClock className="w-4 h-4 text-slate-500" />
                  <span className="font-medium">
                    {format(selectedEvent.start, 'HH:mm')} - {format(selectedEvent.end, 'HH:mm')}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <IconStethoscope className="w-4 h-4 text-slate-500" />
                  <span className="font-medium">{selectedEvent.extendedProps.doctorName || '-'}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <IconAlertCircle className="w-4 h-4 text-slate-500" />
                  <span>{selectedEvent.extendedProps.complaint || '-'}</span>
                </div>
              </div>

              <DialogFooter className="pt-4">
                <Button 
                  variant="outline" 
                  onClick={() => setIsEventDetailOpen(false)}
                >
                  Kapat
                </Button>
                <Button 
                  variant="destructive"
                  onClick={handleCancelAppointment}
                  className="gap-1"
                >
                  <IconX className="w-4 h-4" />
                  Randevuyu İptal Et
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
