export interface IPrescription {
  id: string;
  appointmentId: string;
  patientId?: string;
  doctorId?: string;
  instructions: string;
  followUpDate?: string | Date | null;
  pdfUrl?: string | null;
  createdAt?: string | Date;
  updatedAt?: string | Date;
  appointment?: {
    id?: string;
    status?: string;
    schedule?: {
      startDateTime?: string | Date;
      endDateTime?: string | Date;
    } | null;
    patient?: {
      id?: string;
      name?: string;
      email?: string;
    } | null;
    doctor?: {
      id?: string;
      name?: string;
      email?: string;
      designation?: string;
    } | null;
  } | null;
  doctor?: {
    id?: string;
    name?: string;
    email?: string;
    designation?: string;
  } | null;
  patient?: {
    id?: string;
    name?: string;
    email?: string;
  } | null;
}

export interface ICreatePrescriptionPayload {
  appointmentId: string;
  instructions: string;
  followUpDate?: string;
}

export interface IUpdatePrescriptionPayload {
  instructions?: string;
  followUpDate?: string;
}
