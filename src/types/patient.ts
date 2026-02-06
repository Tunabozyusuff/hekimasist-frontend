export type VisitStatus = 'WAITING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
export type Priority = 'NORMAL' | 'URGENT' | 'CHRONIC' | 'PRIORITY';

export interface Patient {
  id: number;
  tcNo: string;
  firstName: string;
  lastName: string;
  fullName: string;      // Backend artık birleşik isim dönüyor
  gender: string;
  age: number;           // Backend hesaplayıp gönderiyor
  protocolNo: string;    // Örn: "101", "102"
  status: VisitStatus;
  priority: Priority;
  complaint: string;
  bloodType: string;
  phoneNumber: string;
  isFirstVisit: boolean;
  tests: string[];       // Örn: ["Hemogram", "EKG"]
  createdAt: string;     // ISO Date String
}

export interface PatientDTO {
  tcNo: string;
  firstName: string;
  lastName: string;
  birthDate?: string;
  gender?: string;
  complaint?: string;
  priority?: Priority;
  bloodType?: string;
  phoneNumber?: string;
  isFirstVisit?: boolean;
}
