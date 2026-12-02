import { Badge } from "@/components/ui/badge";
import type { DataTableFeatures } from "@/components/shared/table/DataTable";
import type { ISchedule } from "@/types/schedule.types";
import type { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";

const formatDateTime = (value: string | Date, pattern: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Invalid date" : format(date, pattern);
};

export const scheduleColumns: ColumnDef<DataTableFeatures, ISchedule>[] = [
  {
    id: "startDateTime",
    accessorKey: "startDateTime",
    header: "Start",
    cell: ({ row }) => (
      <div className="min-w-32">
        <p className="text-sm font-medium">
          {formatDateTime(row.original.startDateTime, "MMM dd, yyyy")}
        </p>
        <p className="text-xs text-muted-foreground">
          {formatDateTime(row.original.startDateTime, "hh:mm a")}
        </p>
      </div>
    ),
  },
  {
    id: "endDateTime",
    accessorKey: "endDateTime",
    header: "End",
    cell: ({ row }) => (
      <div className="min-w-32">
        <p className="text-sm font-medium">
          {formatDateTime(row.original.endDateTime, "MMM dd, yyyy")}
        </p>
        <p className="text-xs text-muted-foreground">
          {formatDateTime(row.original.endDateTime, "hh:mm a")}
        </p>
      </div>
    ),
  },
  {
    id: "doctorSchedules",
    accessorKey: "doctorSchedules",
    header: "Doctor assignments",
    enableSorting: false,
    cell: ({ row }) => {
      const assignments = row.original.doctorSchedules ?? [];
      const doctors = assignments
        .map((assignment) => assignment.doctor?.name)
        .filter((name): name is string => Boolean(name));
      const unassignedCount = Math.max(0, assignments.length - doctors.length);

      if (assignments.length === 0) {
        return <span className="text-sm text-muted-foreground">Not assigned</span>;
      }

      return (
        <div className="flex max-w-56 flex-wrap gap-1">
          {doctors.slice(0, 2).map((doctorName) => (
            <Badge key={doctorName} variant="secondary">{doctorName}</Badge>
          ))}
          {unassignedCount > 0 && (
            <Badge variant="outline">{unassignedCount} assigned</Badge>
          )}
          {doctors.length > 2 && (
            <Badge variant="outline">+{doctors.length - 2} more</Badge>
          )}
        </div>
      );
    },
  },
  {
    id: "status",
    accessorKey: "doctorSchedules",
    header: "Status",
    enableSorting: false,
    cell: ({ row }) => {
      const assignments = row.original.doctorSchedules ?? [];
      const bookedCount = assignments.filter((assignment) => assignment.isBooked).length;
      const appointmentCount = row.original.appointments?.length ?? 0;
      const isBooked = bookedCount > 0 || appointmentCount > 0;

      return (
        <Badge
          variant={isBooked ? "default" : "outline"}
          className={isBooked ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-100" : ""}
        >
          {isBooked ? "Booked" : "Available"}
        </Badge>
      );
    },
  },
  {
    id: "createdAt",
    accessorKey: "createdAt",
    header: "Created",
    cell: ({ row }) => {
      const createdAt = row.original.createdAt;
      return createdAt
        ? <span className="text-sm">{formatDateTime(createdAt, "MMM dd, yyyy")}</span>
        : <span className="text-sm text-muted-foreground">—</span>;
    },
  },
];
