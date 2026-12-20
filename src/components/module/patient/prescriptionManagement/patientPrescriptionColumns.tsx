import type { DataTableFeatures } from "@/components/shared/table/DataTable";
import type { IPrescription } from "@/types/prescription.types";
import type { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";

const getDate = (value?: string | Date | null, pattern = "MMM d, yyyy") => {
  if (!value) {
    return "—";
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : format(date, pattern);
};

export const patientPrescriptionColumns: ColumnDef<
  DataTableFeatures,
  IPrescription
>[] = [
  {
    id: "doctor",
    accessorFn: (prescription) =>
      prescription.doctor?.name ??
      prescription.appointment?.doctor?.name ??
      prescription.doctor?.email ??
      prescription.appointment?.doctor?.email ??
      "",
    header: "Doctor",
    cell: ({ row }) => {
      const doctor =
        row.original.doctor ?? row.original.appointment?.doctor;
      return (
        <div className="min-w-44">
          <p className="font-medium">{doctor?.name || "Unknown doctor"}</p>
          <p className="text-xs text-muted-foreground">
            {doctor?.designation || doctor?.email || "No designation"}
          </p>
        </div>
      );
    },
  },
  {
    id: "appointment",
    accessorFn: (prescription) =>
      prescription.appointment?.schedule?.startDateTime
        ? new Date(prescription.appointment.schedule.startDateTime).getTime()
        : 0,
    header: "Appointment",
    cell: ({ row }) => (
      <div className="min-w-36">
        <p className="text-sm font-medium">
          {getDate(row.original.appointment?.schedule?.startDateTime)}
        </p>
        <p className="text-xs text-muted-foreground">
          {getDate(
            row.original.appointment?.schedule?.startDateTime,
            "h:mm a",
          )}
        </p>
      </div>
    ),
  },
  {
    id: "followUpDate",
    accessorKey: "followUpDate",
    header: "Follow-up",
    cell: ({ row }) => (
      <span className="text-sm">
        {getDate(row.original.followUpDate)}
      </span>
    ),
  },
  {
    id: "createdAt",
    accessorKey: "createdAt",
    header: "Issued",
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">
        {getDate(row.original.createdAt)}
      </span>
    ),
  },
  {
    id: "pdf",
    header: "PDF",
    cell: ({ row }) =>
      row.original.pdfUrl ? (
        <a
          href={row.original.pdfUrl}
          target="_blank"
          rel="noreferrer"
          className="text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          Open PDF
        </a>
      ) : (
        <span className="text-sm text-muted-foreground">Not available</span>
      ),
  },
];
