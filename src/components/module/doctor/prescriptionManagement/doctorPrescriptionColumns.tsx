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

export const doctorPrescriptionColumns: ColumnDef<
  DataTableFeatures,
  IPrescription
>[] = [
  {
    id: "patient",
    accessorFn: (prescription) =>
      prescription.patient?.name ??
      prescription.appointment?.patient?.name ??
      prescription.patient?.email ??
      prescription.appointment?.patient?.email ??
      "",
    header: "Patient",
    cell: ({ row }) => {
      const patient =
        row.original.patient ?? row.original.appointment?.patient;
      return (
        <div className="min-w-44">
          <p className="font-medium">{patient?.name || "Unknown patient"}</p>
          <p className="text-xs text-muted-foreground">
            {patient?.email || "No email"}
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
