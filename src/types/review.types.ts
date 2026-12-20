export interface IReview {
  id: string;
  rating: number;
  comment?: string | null;
  appointmentId?: string;
  patientId?: string;
  doctorId?: string;
  createdAt?: string | Date;
  updatedAt?: string | Date;
  patient?: {
    id?: string;
    name?: string;
    email?: string;
  } | null;
  appointment?: {
    id?: string;
    status?: string;
    schedule?: {
      startDateTime?: string | Date;
      endDateTime?: string | Date;
    } | null;
  } | null;
}
