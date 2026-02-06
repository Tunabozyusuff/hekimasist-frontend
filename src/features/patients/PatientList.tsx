import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchPatients, deletePatient } from './patientSlice';
import type { Patient } from './patientSlice';
import type { RootState, AppDispatch } from '../../app/store';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Link } from 'react-router-dom';
import { Pencil, Trash2, FileText } from 'lucide-react';
import { toast } from "sonner";

interface PatientListProps {
  onEdit: (patient: Patient) => void;
}

export function PatientList({ onEdit }: PatientListProps) {
  const dispatch = useDispatch<AppDispatch>();
  const { patients, status, error } = useSelector((state: RootState) => state.patients);
  const [patientToDelete, setPatientToDelete] = useState<Patient | null>(null);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchPatients());
    }
  }, [status, dispatch]);

  const handleDelete = async () => {
    if (!patientToDelete) return;

    try {
      await dispatch(deletePatient(patientToDelete.id)).unwrap();
      toast.success("Hasta silindi", {
        description: `${patientToDelete.firstName} ${patientToDelete.lastName} başarıyla silindi.`
      });
      setPatientToDelete(null);
    } catch (err) {
      toast.error("Hata", {
        description: "Silme işlemi sırasında bir hata oluştu."
      });
      console.error(err);
    }
  };

  if (status === 'loading') {
    return <div className="text-center p-8 text-muted-foreground">Yükleniyor...</div>;
  }

  if (status === 'failed') {
    return <div className="text-center text-red-500 p-8">Hata: {error}</div>;
  }

  return (
    <div className="rounded-md border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>TC No</TableHead>
            <TableHead>Ad Soyad</TableHead>
            <TableHead>Cinsiyet</TableHead>
            <TableHead>Doğum Tarihi</TableHead>
            <TableHead className="text-right">İşlemler</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {patients.length === 0 ? (
             <TableRow>
                <TableCell colSpan={5} className="text-center h-24 text-muted-foreground">
                  Kayıtlı hasta bulunamadı.
                </TableCell>
             </TableRow>
          ) : (
            patients.map((patient) => (
              <TableRow key={patient.id}>
                <TableCell className="font-medium">{patient.tcNo}</TableCell>
                <TableCell>{patient.firstName} {patient.lastName}</TableCell>
                <TableCell>{patient.gender}</TableCell>
                <TableCell>{patient.birthDate}</TableCell>
                <TableCell className="text-right space-x-2">
                  <Link to={`/dashboard/patients/${patient.id}/examinations`}>
                    <Button 
                      variant="outline" 
                      size="icon" 
                      className="h-8 w-8"
                      title="Muayeneler"
                    >
                      <FileText className="h-4 w-4" />
                    </Button>
                  </Link>

                  <Button 
                    variant="outline" 
                    size="icon" 
                    className="h-8 w-8"
                    onClick={() => onEdit(patient)}
                    title="Düzenle"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  
                  <Button 
                    variant="destructive" 
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => setPatientToDelete(patient)}
                    title="Sil"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      <AlertDialog open={!!patientToDelete} onOpenChange={(open) => !open && setPatientToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hastayı silmek istediğinize emin misiniz?</AlertDialogTitle>
            <AlertDialogDescription>
              Bu işlem geri alınamaz. <b>{patientToDelete?.firstName} {patientToDelete?.lastName}</b> adlı hasta kaydı kalıcı olarak silinecektir.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Vazgeç</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              Sil
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
