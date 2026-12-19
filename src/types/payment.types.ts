export type PaymentStatus = "PAID" | "UNPAID" | "FAILED";

export interface IPayment {
  id: string;
  amount: number;
  transactionId: string;
  status: PaymentStatus;
  invoiceUrl?: string | null;
  createdAt?: string | Date;
  updatedAt?: string | Date;
  appointment: {
    id: string;
    status?: string;
    paymentStatus?: PaymentStatus;
    createdAt?: string | Date;
    doctor: {
      id: string;
      name: string;
      email: string;
      designation?: string;
    };
    patient: {
      id: string;
      name: string;
      email: string;
    };
    schedule: {
      id: string;
      startDateTime: string | Date;
      endDateTime: string | Date;
    };
  };
}
