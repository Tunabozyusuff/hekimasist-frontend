import { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { addPatient, updatePatient } from './patientSlice';
import type { Patient } from './patientSlice';
import type { AppDispatch } from '../../app/store';
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

import { toast } from "sonner"

interface AddPatientFormProps {
  patientToEdit: Patient | null;
  onCancelEdit: () => void;
}

export function AddPatientForm({ patientToEdit, onCancelEdit }: AddPatientFormProps) {
  const dispatch = useDispatch<AppDispatch>();
  const [formData, setFormData] = useState({
    tcNo: '',
    firstName: '',
    lastName: '',
    gender: '',
    birthDate: '',
    bloodType: '',
    phone: '',
    complaint: '',
    insurance: '',
  });

  // Düzenlenecek hasta verilerini forma doldur
  useEffect(() => {
    if (patientToEdit) {
      setFormData({
        tcNo: patientToEdit.tcNo,
        firstName: patientToEdit.firstName,
        lastName: patientToEdit.lastName,
        gender: patientToEdit.gender,
        birthDate: patientToEdit.birthDate,
        bloodType: patientToEdit.bloodType || '',
        phone: patientToEdit.phone || '',
        complaint: patientToEdit.complaint || '',
        insurance: patientToEdit.insurance || '',
      });
    } else {
      resetForm();
    }
  }, [patientToEdit]);

  const resetForm = () => {
    setFormData({
      tcNo: '',
      firstName: '',
      lastName: '',
      gender: '',
      birthDate: '',
      bloodType: '',
      phone: '',
      complaint: '',
      insurance: '',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.tcNo || !formData.firstName || !formData.lastName || !formData.gender || !formData.birthDate) {
      toast.error("Hata", {
        description: "Lütfen tüm alanları doldurunuz."
      });
      return;
    }
    // TC Kimlik No Validasyonu
    if (formData.tcNo.length !== 11 || !/^\d+$/.test(formData.tcNo)) {
      toast.error("Hata", {
        description: "TC Kimlik No 11 haneli rakamlardan oluşmalıdır."
      });
      return;
    }
    
    try {
      if (patientToEdit) {
        // GÜNCELLEME İŞLEMİ
        await dispatch(updatePatient({
          id: patientToEdit.id,
          ...formData
        })).unwrap();

        toast.success("Güncellendi", {
          description: "Hasta bilgileri başarıyla güncellendi.",
        });
        
        onCancelEdit(); // Düzenleme modundan çık
      } else {
        // EKLEME İŞLEMİ
        console.log("Form Data being sent:", formData); // Debug için
        await dispatch(addPatient(formData)).unwrap();
        
        toast.success("Eklendi", {
          description: "Yeni hasta eklendi ve veritabanına kaydedildi.",
        });
        onCancelEdit(); // Modalı kapat
      }

      resetForm();
    } catch (error: any) {
      // Redux thunk'tan gelen hata mesajı (rejectWithValue ile dönen)
      const errorMessage = typeof error === 'string' ? error : error?.message || 'Bir hata oluştu';
      
      // TC No duplicate kontrolü
      if (errorMessage.toLowerCase().includes('tc') || 
          errorMessage.toLowerCase().includes('zaten kayıtlı') ||
          errorMessage.toLowerCase().includes('duplicate') ||
          errorMessage.toLowerCase().includes('already exists')) {
        toast.error("TC Kimlik No Zaten Kayıtlı", {
          description: errorMessage,
        });
      } else {
        // Diğer hatalar
        toast.error("Hata", {
          description: errorMessage
        });
      }
    }
  };

  return (
    <div className="p-4 border rounded-lg shadow-sm bg-card text-card-foreground mb-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">
          {patientToEdit ? 'Hasta Düzenle' : 'Yeni Hasta Ekle'}
        </h2>
        {patientToEdit && (
          <Button variant="outline" size="sm" onClick={() => {
            onCancelEdit();
            resetForm();
          }}>
            Vazgeç
          </Button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">TC Kimlik No</label>
            <Input 
              placeholder="11 haneli TC No" 
              value={formData.tcNo}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, '');
                setFormData({...formData, tcNo: val});
              }}
              maxLength={11}
              disabled={!!patientToEdit} // TC No genelde değiştirilmez
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">Doğum Tarihi</label>
            <Input 
              type="date"
              max="9999-12-31"
              value={formData.birthDate}
              onChange={(e) => setFormData({...formData, birthDate: e.target.value})}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Ad</label>
            <Input 
              placeholder="Ad" 
              value={formData.firstName}
              onChange={(e) => setFormData({...formData, firstName: e.target.value})}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Soyad</label>
            <Input 
              placeholder="Soyad" 
              value={formData.lastName}
              onChange={(e) => setFormData({...formData, lastName: e.target.value})}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Cinsiyet</label>
            <Select 
              value={formData.gender} 
              onValueChange={(val) => setFormData({...formData, gender: val})}
            >
              <SelectTrigger>
                <SelectValue placeholder="Seçiniz" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ERKEK">Erkek</SelectItem>
                <SelectItem value="KADIN">Kadın</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Kan Grubu</label>
            <Select 
              value={formData.bloodType} 
              onValueChange={(val) => setFormData({...formData, bloodType: val})}
            >
              <SelectTrigger>
                <SelectValue placeholder="Seçiniz (Opsiyonel)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="A Rh+">A Rh+</SelectItem>
                <SelectItem value="A Rh-">A Rh-</SelectItem>
                <SelectItem value="B Rh+">B Rh+</SelectItem>
                <SelectItem value="B Rh-">B Rh-</SelectItem>
                <SelectItem value="AB Rh+">AB Rh+</SelectItem>
                <SelectItem value="AB Rh-">AB Rh-</SelectItem>
                <SelectItem value="0 Rh+">0 Rh+</SelectItem>
                <SelectItem value="0 Rh-">0 Rh-</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Telefon</label>
            <Input 
              placeholder="0555 123 45 67" 
              value={formData.phone}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, '');
                setFormData({...formData, phone: val});
              }}
              maxLength={11}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Şikayet</label>
            <Input 
              placeholder="Genel Muayene" 
              value={formData.complaint}
              onChange={(e) => setFormData({...formData, complaint: e.target.value})}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Güvence</label>
            <Select 
              value={formData.insurance} 
              onValueChange={(val) => setFormData({...formData, insurance: val})}
            >
              <SelectTrigger>
                <SelectValue placeholder="Seçiniz (Opsiyonel)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="SGK (Çalışan)">SGK (Çalışan)</SelectItem>
                <SelectItem value="SGK (Emekli)">SGK (Emekli)</SelectItem>
                <SelectItem value="Özel Sigorta">Özel Sigorta</SelectItem>
                <SelectItem value="Ücretli">Ücretli</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        
        <Button 
          type="submit" 
          className={`w-full md:w-auto ${patientToEdit ? 'bg-amber-500 hover:bg-amber-600' : ''}`}
        >
          {patientToEdit ? 'Güncelle' : 'Kaydet'}
        </Button>
      </form>
    </div>
  );
}

export default AddPatientForm;