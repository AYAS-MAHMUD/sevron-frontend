import type { DataTableFeatures } from "@/components/shared/table/DataTable";
import { Badge } from "@/components/ui/badge";
import type { IAdmin } from "@/types/admin.types";
import type { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";

const getDate = (value?: string | Date) => {
  if (!value) {
    return "—";
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : format(date, "MMM d, yyyy");
};

export const adminColumns: ColumnDef<DataTableFeatures, IAdmin>[] = [
  {
    id: "name",
    accessorKey: "name",
    header: "Admin",
    cell: ({ row }) => (
      <div className="flex min-w-52 items-center gap-3">
        {row.original.profilePhoto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={row.original.profilePhoto}
            alt=""
            className="size-10 rounded-full border object-cover"
          />
        ) : (
          <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
            {row.original.name.charAt(0).toUpperCase()}
          </span>
        )}
        <div>
          <p className="font-medium">{row.original.name}</p>
          <p className="text-xs text-muted-foreground">{row.original.email}</p>
        </div>
      </div>
    ),
  },
  {
    id: "contactNumber",
    accessorKey: "contactNumber",
    header: "Contact",
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">
        {row.original.contactNumber || "—"}
      </span>
    ),
  },
  {
    id: "role",
    accessorFn: (admin) => admin.user?.role ?? "",
    header: "Role",
    cell: ({ row }) => (
      <Badge variant="outline" className="border-primary/20 bg-primary/5 text-primary">
        {row.original.user?.role || "ADMIN"}
      </Badge>
    ),
  },
  {
    id: "status",
    accessorFn: (admin) => admin.user?.status ?? "",
    header: "Status",
    cell: ({ row }) => (
      <Badge
        variant="outline"
        className={
          row.original.user?.status === "BLOCKED"
            ? "border-destructive/30 bg-destructive/5 text-destructive"
            : "border-emerald-200 bg-emerald-50 text-emerald-700"
        }
      >
        {row.original.user?.status || "ACTIVE"}
      </Badge>
    ),
  },
  {
    id: "createdAt",
    accessorKey: "createdAt",
    header: "Joined",
    cell: ({ row }) => (
      <span className="text-sm text-muted-foreground">
        {getDate(row.original.createdAt)}
      </span>
    ),
  },
];
