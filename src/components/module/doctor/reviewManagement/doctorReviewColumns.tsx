import type { DataTableFeatures } from "@/components/shared/table/DataTable";
import type { IReview } from "@/types/review.types";
import type { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { Star } from "lucide-react";

const getDate = (value?: string | Date, pattern = "MMM d, yyyy") => {
  if (!value) {
    return "—";
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : format(date, pattern);
};

export const doctorReviewColumns: ColumnDef<
  DataTableFeatures,
  IReview
>[] = [
  {
    id: "patient",
    accessorFn: (review) =>
      review.patient?.name ?? review.patient?.email ?? "",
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
    id: "rating",
    accessorKey: "rating",
    header: "Rating",
    cell: ({ row }) => (
      <div className="flex items-center gap-1.5">
        <Star
          aria-hidden="true"
          className="size-4 fill-amber-400 text-amber-400"
        />
        <span className="font-medium">{row.original.rating.toFixed(1)}</span>
        <span className="text-muted-foreground">/ 5</span>
      </div>
    ),
  },
  {
    id: "comment",
    accessorKey: "comment",
    header: "Comment",
    cell: ({ row }) => (
      <p className="max-w-72 truncate text-sm text-muted-foreground">
        {row.original.comment || "No comment"}
      </p>
    ),
  },
  {
    id: "appointment",
    accessorFn: (review) =>
      review.appointment?.schedule?.startDateTime
        ? new Date(review.appointment.schedule.startDateTime).getTime()
        : 0,
    header: "Appointment",
    cell: ({ row }) => (
      <span className="text-sm">
        {getDate(row.original.appointment?.schedule?.startDateTime)}
      </span>
    ),
  },
  {
    id: "createdAt",
    accessorKey: "createdAt",
    header: "Reviewed",
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">
        {getDate(row.original.createdAt)}
      </span>
    ),
  },
];
