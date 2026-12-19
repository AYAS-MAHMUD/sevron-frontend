import type { DataTableFeatures } from "@/components/shared/table/DataTable";
import { Badge } from "@/components/ui/badge";
import type { IAppointment } from "@/types/appointment";
import type { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";

const getDateTime = (value?: string | Date, pattern = "MMM d, yyyy") => {
  if (!value) {
    return "—";
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : format(date, pattern);
};

const getStatusClass = (status?: string) => {
  switch (status) {
    case "COMPLETED":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";
    case "INPROGRESS":
      return "border-sky-200 bg-sky-50 text-sky-700";
    case "CANCELED":
      return "border-destructive/30 bg-destructive/5 text-destructive";
    default:
      return "border-amber-200 bg-amber-50 text-amber-700";
  }
};

export const appointmentColumns: ColumnDef<
  DataTableFeatures,
  IAppointment
>[] = [
  {
    id: "patient",
    accessorFn: (appointment) =>
      appointment.patient?.name ?? appointment.patient?.email ?? "",
    header: "Patient",
    cell: ({ row }) => (
      <div className="min-w-44">
        <p className="font-medium">
          {row.original.patient?.name || "Unknown patient"}
        </p>
        <p className="text-xs text-muted-foreground">
          {row.original.patient?.email || "No email"}
        </p>
      </div>
    ),
  },
  {
    id: "doctor",
    accessorFn: (appointment) =>
      appointment.doctor?.name ?? appointment.doctor?.email ?? "",
    header: "Doctor",
    cell: ({ row }) => (
      <div className="min-w-44">
        <p className="font-medium">
          {row.original.doctor?.name || "Unknown doctor"}
        </p>
        <p className="text-xs text-muted-foreground">
          {row.original.doctor?.designation || "No designation"}
        </p>
      </div>
    ),
  },
  {
    id: "schedule",
    accessorFn: (appointment) =>
      appointment.schedule?.startDateTime
        ? new Date(appointment.schedule.startDateTime).getTime()
        : 0,
    header: "Schedule",
    cell: ({ row }) => (
      <div className="min-w-36">
        <p className="text-sm font-medium">
          {getDateTime(row.original.schedule?.startDateTime)}
        </p>
        <p className="text-xs text-muted-foreground">
          {getDateTime(
            row.original.schedule?.startDateTime,
            "h:mm a",
          )}
          {" – "}
          {getDateTime(row.original.schedule?.endDateTime, "h:mm a")}
        </p>
      </div>
    ),
  },
  {
    id: "status",
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.original.status ?? "SCHEDULED";
      return (
        <Badge
          variant="outline"
          className={getStatusClass(status)}
        >
          {status}
        </Badge>
      );
    },
  },
  {
    id: "paymentStatus",
    accessorKey: "paymentStatus",
    header: "Payment",
    cell: ({ row }) => {
      const paymentStatus = row.original.paymentStatus ?? "UNPAID";
      return (
        <Badge
          variant="outline"
          className={
            paymentStatus === "PAID"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-amber-200 bg-amber-50 text-amber-700"
          }
        >
          {paymentStatus}
        </Badge>
      );
    },
  },
  {
    id: "createdAt",
    accessorKey: "createdAt",
    header: "Booked",
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">
        {getDateTime(row.original.createdAt)}
      </span>
    ),
  },
];
