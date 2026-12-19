import type { DataTableFeatures } from "@/components/shared/table/DataTable";
import { Badge } from "@/components/ui/badge";
import type { ISpecialty } from "@/types/specialty.types";
import type { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { ImageIcon } from "lucide-react";

const getDate = (value?: string | Date) => {
  if (!value) {
    return "—";
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : format(date, "MMM d, yyyy");
};

export const specialtyColumns: ColumnDef<
  DataTableFeatures,
  ISpecialty
>[] = [
  {
    id: "title",
    accessorKey: "title",
    header: "Specialty",
    cell: ({ row }) => (
      <div className="flex min-w-52 items-center gap-3">
        {row.original.icon ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={row.original.icon}
            alt=""
            className="size-10 rounded-xl border object-cover"
          />
        ) : (
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <ImageIcon aria-hidden="true" className="size-5" />
          </span>
        )}
        <div>
          <p className="font-medium">{row.original.title}</p>
          <p className="max-w-72 truncate text-xs text-muted-foreground">
            {row.original.description || "No description"}
          </p>
        </div>
      </div>
    ),
  },
  {
    id: "description",
    accessorKey: "description",
    header: "Description",
    enableSorting: false,
    cell: ({ row }) => (
      <p className="max-w-sm whitespace-normal text-sm text-muted-foreground">
        {row.original.description || "—"}
      </p>
    ),
  },
  {
    id: "status",
    header: "Status",
    enableSorting: false,
    cell: () => (
      <Badge
        variant="outline"
        className="border-emerald-200 bg-emerald-50 text-emerald-700"
      >
        Active
      </Badge>
    ),
  },
  {
    id: "createdAt",
    accessorKey: "createdAt",
    header: "Created",
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">
        {getDate(row.original.createdAt)}
      </span>
    ),
  },
];
