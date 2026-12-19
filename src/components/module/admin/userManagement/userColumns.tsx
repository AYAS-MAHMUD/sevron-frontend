import type { DataTableFeatures } from "@/components/shared/table/DataTable";
import { Badge } from "@/components/ui/badge";
import type { IUser } from "@/types/user.types";
import type { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";

const getDate = (value?: string | Date) => {
  if (!value) {
    return "—";
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : format(date, "MMM d, yyyy");
};

const getRoleClass = (role: string) => {
  switch (role) {
    case "SUPER_ADMIN":
      return "border-violet-200 bg-violet-50 text-violet-700";
    case "ADMIN":
      return "border-primary/20 bg-primary/5 text-primary";
    case "DOCTOR":
      return "border-sky-200 bg-sky-50 text-sky-700";
    default:
      return "border-emerald-200 bg-emerald-50 text-emerald-700";
  }
};

export const userColumns: ColumnDef<DataTableFeatures, IUser>[] = [
  {
    id: "name",
    accessorKey: "name",
    header: "User",
    cell: ({ row }) => (
      <div className="flex min-w-52 items-center gap-3">
        {row.original.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={row.original.image}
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
    id: "role",
    accessorKey: "role",
    header: "Role",
    cell: ({ row }) => (
      <Badge
        variant="outline"
        className={getRoleClass(row.original.role)}
      >
        {row.original.role}
      </Badge>
    ),
  },
  {
    id: "status",
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <Badge
        variant="outline"
        className={
          row.original.status === "BLOCKED" || row.original.status === "DELETED"
            ? "border-destructive/30 bg-destructive/5 text-destructive"
            : "border-emerald-200 bg-emerald-50 text-emerald-700"
        }
      >
        {row.original.status}
      </Badge>
    ),
  },
  {
    id: "emailVerified",
    accessorKey: "emailVerified",
    header: "Email",
    cell: ({ row }) => (
      <Badge
        variant="outline"
        className={
          row.original.emailVerified
            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
            : "border-amber-200 bg-amber-50 text-amber-700"
        }
      >
        {row.original.emailVerified ? "Verified" : "Pending"}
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
