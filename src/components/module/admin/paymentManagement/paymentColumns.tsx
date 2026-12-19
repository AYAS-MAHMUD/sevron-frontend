import type { DataTableFeatures } from "@/components/shared/table/DataTable";
import { Badge } from "@/components/ui/badge";
import type { IPayment } from "@/types/payment.types";
import type { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";

const getDate = (value?: string | Date, pattern = "MMM d, yyyy") => {
  if (!value) {
    return "—";
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : format(date, pattern);
};

const getStatusClass = (status: string) => {
  switch (status) {
    case "PAID":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";
    case "FAILED":
      return "border-destructive/30 bg-destructive/5 text-destructive";
    default:
      return "border-amber-200 bg-amber-50 text-amber-700";
  }
};

export const paymentColumns: ColumnDef<DataTableFeatures, IPayment>[] = [
  {
    id: "patient",
    accessorFn: (payment) =>
      payment.appointment.patient.name ??
      payment.appointment.patient.email,
    header: "Patient",
    cell: ({ row }) => (
      <div className="min-w-44">
        <p className="font-medium">
          {row.original.appointment.patient.name}
        </p>
        <p className="text-xs text-muted-foreground">
          {row.original.appointment.patient.email}
        </p>
      </div>
    ),
  },
  {
    id: "doctor",
    accessorFn: (payment) =>
      payment.appointment.doctor.name ??
      payment.appointment.doctor.email,
    header: "Doctor",
    cell: ({ row }) => (
      <div className="min-w-44">
        <p className="font-medium">
          {row.original.appointment.doctor.name}
        </p>
        <p className="text-xs text-muted-foreground">
          {row.original.appointment.doctor.designation || "Doctor"}
        </p>
      </div>
    ),
  },
  {
    id: "amount",
    accessorKey: "amount",
    header: "Amount",
    cell: ({ row }) => (
      <span className="font-semibold">
        {row.original.amount.toLocaleString()} BDT
      </span>
    ),
  },
  {
    id: "status",
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <Badge
        variant="outline"
        className={getStatusClass(row.original.status)}
      >
        {row.original.status}
      </Badge>
    ),
  },
  {
    id: "schedule",
    accessorFn: (payment) =>
      new Date(payment.appointment.schedule.startDateTime).getTime(),
    header: "Appointment",
    cell: ({ row }) => (
      <div className="min-w-36">
        <p className="text-sm font-medium">
          {getDate(row.original.appointment.schedule.startDateTime)}
        </p>
        <p className="text-xs text-muted-foreground">
          {getDate(
            row.original.appointment.schedule.startDateTime,
            "h:mm a",
          )}
        </p>
      </div>
    ),
  },
  {
    id: "createdAt",
    accessorKey: "createdAt",
    header: "Paid/Created",
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">
        {getDate(row.original.createdAt)}
      </span>
    ),
  },
];
