"use client";

import DataTable from "@/components/shared/table/DataTable";
import { Button } from "@/components/ui/button";
import { useToastManager } from "@/components/ui/toast";
import {
  deleteAdmin,
  getAllAdmins,
  updateAdmin,
} from "@/services/admin.service";
import type { IAdmin, IUpdateAdminPayload } from "@/types/admin.types";
import { Dialog } from "@base-ui/react/dialog";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { RefreshCw, ShieldCheck, Trash2 } from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import { adminColumns } from "./adminColumns";

type ActiveDialog = "edit" | "delete" | "view" | null;

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

function AdminEditDialog({
  open,
  admin,
  isSubmitting,
  onOpenChange,
  onSubmit,
}: {
  open: boolean;
  admin: IAdmin | null;
  isSubmitting: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (payload: IUpdateAdminPayload) => Promise<void>;
}) {
  const [form, setForm] = useState<IUpdateAdminPayload>({});
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }
    setForm({
      name: admin?.name ?? "",
      email: admin?.email ?? "",
      contactNumber: admin?.contactNumber ?? "",
      profilePhoto: admin?.profilePhoto ?? "",
    });
    setError(null);
  }, [admin, open]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const name = form.name?.trim();
    const email = form.email?.trim();
    if (!name || !email) {
      setError("Name and email are required.");
      return;
    }

    try {
      await onSubmit({
        name,
        email,
        contactNumber: form.contactNumber?.trim() || undefined,
        profilePhoto: form.profilePhoto?.trim() || undefined,
      });
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-sm" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 z-50 w-[min(32rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-2xl border bg-background p-6 shadow-2xl">
          <Dialog.Title className="text-xl font-semibold">
            Edit admin
          </Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-muted-foreground">
            Update this administrator's profile information.
          </Dialog.Description>

          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            {[
              { key: "name", label: "Name", type: "text" },
              { key: "email", label: "Email", type: "email" },
              { key: "contactNumber", label: "Contact number", type: "tel" },
              { key: "profilePhoto", label: "Profile photo URL", type: "url" },
            ].map((field) => (
              <label key={field.key} className="block space-y-1.5 text-sm">
                <span className="font-medium">{field.label}</span>
                <input
                  type={field.type}
                  required={field.key === "name" || field.key === "email"}
                  className="h-11 w-full rounded-xl border border-input bg-background px-3 outline-none transition focus-visible:border-primary/50 focus-visible:ring-4 focus-visible:ring-primary/10"
                  value={form[field.key as keyof IUpdateAdminPayload] ?? ""}
                  disabled={isSubmitting}
                  onChange={(event) => {
                    const value = event.currentTarget.value;
                    setForm((current) => ({
                      ...current,
                      [field.key]: value,
                    }));
                  }}
                />
              </label>
            ))}

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
              >
                {error}
              </p>
            )}

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                className=""
                disabled={isSubmitting}
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="submit" className="" disabled={isSubmitting}>
                {isSubmitting ? "Saving..." : "Save changes"}
              </Button>
            </div>
          </form>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function AdminDeleteDialog({
  open,
  admin,
  isSubmitting,
  onOpenChange,
  onConfirm,
}: {
  open: boolean;
  admin: IAdmin | null;
  isSubmitting: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => Promise<void>;
}) {
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setError(null);
    }
  }, [open]);

  const handleDelete = async () => {
    setError(null);
    try {
      await onConfirm();
    } catch (deleteError) {
      setError(getErrorMessage(deleteError));
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-sm" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 z-50 w-[min(28rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-2xl border bg-background p-6 shadow-2xl">
          <Dialog.Title className="text-lg font-semibold">
            Delete admin?
          </Dialog.Title>
          <Dialog.Description className="mt-2 text-sm text-muted-foreground">
            This soft-deletes{" "}
            <span className="font-medium text-foreground">
              {admin?.name}
            </span>
            . The admin will no longer appear in this list.
          </Dialog.Description>
          {error && (
            <p
              role="alert"
              className="mt-3 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
            >
              {error}
            </p>
          )}
          <div className="mt-6 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              className=""
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              className=""
              disabled={isSubmitting || !admin}
              onClick={() => void handleDelete()}
            >
              <Trash2 aria-hidden="true" className="size-4" />
              {isSubmitting ? "Deleting..." : "Delete"}
            </Button>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function AdminViewDialog({
  open,
  admin,
  onOpenChange,
}: {
  open: boolean;
  admin: IAdmin | null;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-sm" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 z-50 w-[min(34rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-2xl border bg-background p-6 shadow-2xl">
          <Dialog.Title className="text-xl font-semibold">
            {admin?.name || "Admin details"}
          </Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-muted-foreground">
            Administrator profile and account information.
          </Dialog.Description>
          {admin && (
            <dl className="mt-6 grid gap-3 rounded-xl border p-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground">Email</dt>
                <dd className="mt-1 font-medium">{admin.email}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Contact</dt>
                <dd className="mt-1 font-medium">
                  {admin.contactNumber || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Role</dt>
                <dd className="mt-1 font-medium">
                  {admin.user?.role || "ADMIN"}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Account status</dt>
                <dd className="mt-1 font-medium">
                  {admin.user?.status || "ACTIVE"}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-muted-foreground">Admin ID</dt>
                <dd className="mt-1 break-all font-medium">{admin.id}</dd>
              </div>
            </dl>
          )}
          <div className="mt-6 flex justify-end">
            <Button
              type="button"
              variant="outline"
              className=""
              onClick={() => onOpenChange(false)}
            >
              Close
            </Button>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export default function AdminManagement() {
  const queryClient = useQueryClient();
  const toast = useToastManager();
  const [activeDialog, setActiveDialog] = useState<ActiveDialog>(null);
  const [selectedAdmin, setSelectedAdmin] = useState<IAdmin | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const adminsQuery = useQuery({
    queryKey: ["admins", "all"],
    queryFn: getAllAdmins,
  });

  const admins = adminsQuery.data?.data.allAdmin ?? [];
  const filteredAdmins = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) {
      return admins;
    }
    return admins.filter((admin) =>
      [admin.name, admin.email, admin.contactNumber, admin.user?.role]
        .filter(Boolean)
        .some((value) => value?.toLowerCase().includes(term)),
    );
  }, [admins, searchTerm]);

  const closeDialogs = useCallback(() => {
    setActiveDialog(null);
    setSelectedAdmin(null);
  }, []);

  const onMutationSuccess = useCallback(
    async (title: string) => {
      toast.add({
        title,
        description: "The admin list has been updated.",
        type: "success",
      });
      await queryClient.invalidateQueries({ queryKey: ["admins"] });
      closeDialogs();
    },
    [closeDialogs, queryClient, toast],
  );

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: IUpdateAdminPayload;
    }) => updateAdmin(id, payload),
    onSuccess: () => onMutationSuccess("Admin updated successfully"),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteAdmin,
    onSuccess: () => onMutationSuccess("Admin deleted successfully"),
  });

  const handleUpdate = async (payload: IUpdateAdminPayload) => {
    if (!selectedAdmin) {
      throw new Error("Select an admin to edit.");
    }
    await updateMutation.mutateAsync({
      id: selectedAdmin.id,
      payload,
    });
  };

  const handleDelete = async () => {
    if (!selectedAdmin) {
      throw new Error("Select an admin to delete.");
    }
    await deleteMutation.mutateAsync(selectedAdmin.id);
  };

  const actions = useMemo(
    () => ({
      onView: (admin: IAdmin) => {
        setSelectedAdmin(admin);
        setActiveDialog("view");
      },
      onEdit: (admin: IAdmin) => {
        setSelectedAdmin(admin);
        setActiveDialog("edit");
      },
      onDelete: (admin: IAdmin) => {
        setSelectedAdmin(admin);
        setActiveDialog("delete");
      },
    }),
    [],
  );

  return (
    <section className="space-y-5">
      <header className="flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Admin dashboard
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">
            Admin management
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            View, edit, and manage administrator accounts.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          className=""
          disabled={adminsQuery.isFetching}
          onClick={() => void adminsQuery.refetch()}
        >
          <RefreshCw aria-hidden="true" className="size-4" />
          Refresh
        </Button>
      </header>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ShieldCheck aria-hidden="true" className="size-5" />
            </span>
            <div>
              <p className="text-sm text-muted-foreground">Active admins</p>
              <p className="text-2xl font-bold">{admins.length}</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <p className="text-sm text-muted-foreground">Super admins</p>
          <p className="mt-1 text-2xl font-bold">
            {
              admins.filter((admin) => admin.user?.role === "SUPER_ADMIN")
                .length
            }
          </p>
        </div>
      </div>

      {adminsQuery.isError && (
        <p
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
        >
          Could not load admins: {getErrorMessage(adminsQuery.error)}
        </p>
      )}

      <DataTable
        data={filteredAdmins}
        columns={adminColumns}
        actions={actions}
        isLoading={adminsQuery.isLoading || adminsQuery.isFetching}
        emptyMessage="No admins found."
        search={{
          label: "Find an admin",
          initialValue: searchTerm,
          placeholder: "Search by name, email, or role...",
          debounceMs: 400,
          onDebouncedChange: setSearchTerm,
        }}
      />

      <AdminEditDialog
        open={activeDialog === "edit"}
        admin={selectedAdmin}
        isSubmitting={updateMutation.isPending}
        onOpenChange={(open) => {
          if (!open) closeDialogs();
        }}
        onSubmit={handleUpdate}
      />
      <AdminDeleteDialog
        open={activeDialog === "delete"}
        admin={selectedAdmin}
        isSubmitting={deleteMutation.isPending}
        onOpenChange={(open) => {
          if (!open) closeDialogs();
        }}
        onConfirm={handleDelete}
      />
      <AdminViewDialog
        open={activeDialog === "view"}
        admin={selectedAdmin}
        onOpenChange={(open) => {
          if (!open) closeDialogs();
        }}
      />
    </section>
  );
}
