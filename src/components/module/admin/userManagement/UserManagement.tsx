"use client";

import DataTable from "@/components/shared/table/DataTable";
import type {
  DataTableFilterConfig,
  DataTableFilterValue,
  DataTableFilterValues,
} from "@/components/shared/table/DataTableFilters";
import {
  DoctorFormDialog,
  type DoctorFormSubmission,
} from "@/components/module/admin/doctorManagement/DoctorManagementDialogs";
import { Button } from "@/components/ui/button";
import { useToastManager } from "@/components/ui/toast";
import {
  createDoctor,
  getAllSpecialties,
} from "@/services/doctor.service";
import { createAdmin, getAllUsers } from "@/services/user.service";
import type { ICreateAdminPayload } from "@/types/admin.types";
import type { IUser } from "@/types/user.types";
import { Dialog } from "@base-ui/react/dialog";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { RefreshCw, ShieldPlus, Stethoscope } from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import { userColumns } from "./userColumns";

type ActiveDialog = "admin" | "doctor" | "view" | null;

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

interface AdminFormState {
  name: string;
  email: string;
  password: string;
  contactNumber: string;
  profilePhoto: string;
  role: "ADMIN" | "SUPER_ADMIN";
}

function CreateAdminDialog({
  open,
  isSubmitting,
  onOpenChange,
  onSubmit,
}: {
  open: boolean;
  isSubmitting: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (payload: ICreateAdminPayload) => Promise<void>;
}) {
  const [form, setForm] = useState<AdminFormState>({
    name: "",
    email: "",
    password: "",
    contactNumber: "",
    profilePhoto: "",
    role: "ADMIN",
  });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }
    setForm({
      name: "",
      email: "",
      password: "",
      contactNumber: "",
      profilePhoto: "",
      role: "ADMIN",
    });
    setError(null);
  }, [open]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const name = form.name.trim();
    const email = form.email.trim();
    if (name.length < 5 || name.length > 30) {
      setError("Name must be between 5 and 30 characters.");
      return;
    }
    if (form.password.length < 6 || form.password.length > 20) {
      setError("Password must be between 6 and 20 characters.");
      return;
    }

    try {
      await onSubmit({
        password: form.password,
        role: form.role,
        admin: {
          name,
          email,
          contactNumber: form.contactNumber.trim() || undefined,
          profilePhoto: form.profilePhoto.trim() || undefined,
        },
      });
      setForm({
        name: "",
        email: "",
        password: "",
        contactNumber: "",
        profilePhoto: "",
        role: "ADMIN",
      });
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-sm" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[min(34rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border bg-background p-6 shadow-2xl">
          <Dialog.Title className="text-xl font-semibold">
            Create admin
          </Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-muted-foreground">
            Add a new administrator account.
          </Dialog.Description>

          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium">Name</span>
              <input
                required
                minLength={5}
                maxLength={30}
                className="h-11 w-full rounded-xl border border-input bg-background px-3 outline-none transition focus-visible:border-primary/50 focus-visible:ring-4 focus-visible:ring-primary/10"
                value={form.name}
                disabled={isSubmitting}
                onChange={(event) => {
                  const name = event.currentTarget.value;
                  setForm((current) => ({ ...current, name }));
                }}
              />
            </label>
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium">Email</span>
              <input
                required
                type="email"
                className="h-11 w-full rounded-xl border border-input bg-background px-3 outline-none transition focus-visible:border-primary/50 focus-visible:ring-4 focus-visible:ring-primary/10"
                value={form.email}
                disabled={isSubmitting}
                onChange={(event) => {
                  const email = event.currentTarget.value;
                  setForm((current) => ({ ...current, email }));
                }}
              />
            </label>
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium">Password</span>
              <input
                required
                type="password"
                minLength={6}
                maxLength={20}
                className="h-11 w-full rounded-xl border border-input bg-background px-3 outline-none transition focus-visible:border-primary/50 focus-visible:ring-4 focus-visible:ring-primary/10"
                value={form.password}
                disabled={isSubmitting}
                onChange={(event) => {
                  const password = event.currentTarget.value;
                  setForm((current) => ({ ...current, password }));
                }}
              />
            </label>
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium">Role</span>
              <select
                className="h-11 w-full rounded-xl border border-input bg-background px-3 outline-none transition focus-visible:border-primary/50 focus-visible:ring-4 focus-visible:ring-primary/10"
                value={form.role}
                disabled={isSubmitting}
                onChange={(event) => {
                  const role = event.currentTarget.value as
                    | "ADMIN"
                    | "SUPER_ADMIN";
                  setForm((current) => ({ ...current, role }));
                }}
              >
                <option value="ADMIN">Admin</option>
                <option value="SUPER_ADMIN">Super admin</option>
              </select>
            </label>
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium">Contact number</span>
              <input
                minLength={11}
                maxLength={14}
                className="h-11 w-full rounded-xl border border-input bg-background px-3 outline-none transition focus-visible:border-primary/50 focus-visible:ring-4 focus-visible:ring-primary/10"
                value={form.contactNumber}
                disabled={isSubmitting}
                onChange={(event) => {
                  const contactNumber = event.currentTarget.value;
                  setForm((current) => ({ ...current, contactNumber }));
                }}
              />
            </label>
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium">Profile photo URL</span>
              <input
                type="url"
                className="h-11 w-full rounded-xl border border-input bg-background px-3 outline-none transition focus-visible:border-primary/50 focus-visible:ring-4 focus-visible:ring-primary/10"
                value={form.profilePhoto}
                disabled={isSubmitting}
                onChange={(event) => {
                  const profilePhoto = event.currentTarget.value;
                  setForm((current) => ({ ...current, profilePhoto }));
                }}
              />
            </label>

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
                {isSubmitting ? "Creating..." : "Create admin"}
              </Button>
            </div>
          </form>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function UserViewDialog({
  open,
  user,
  onOpenChange,
}: {
  open: boolean;
  user: IUser | null;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-sm" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 z-50 w-[min(34rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-2xl border bg-background p-6 shadow-2xl">
          <Dialog.Title className="text-xl font-semibold">
            {user?.name || "User details"}
          </Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-muted-foreground">
            Account and verification details.
          </Dialog.Description>
          {user && (
            <dl className="mt-6 grid gap-3 rounded-xl border p-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground">Email</dt>
                <dd className="mt-1 font-medium">{user.email}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Role</dt>
                <dd className="mt-1 font-medium">{user.role}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Status</dt>
                <dd className="mt-1 font-medium">{user.status}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Email verified</dt>
                <dd className="mt-1 font-medium">
                  {user.emailVerified ? "Yes" : "No"}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-muted-foreground">User ID</dt>
                <dd className="mt-1 break-all font-medium">{user.id}</dd>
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

export default function UserManagement() {
  const queryClient = useQueryClient();
  const toast = useToastManager();
  const [activeDialog, setActiveDialog] = useState<ActiveDialog>(null);
  const [selectedUser, setSelectedUser] = useState<IUser | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("");

  const usersQuery = useQuery({
    queryKey: ["users", "all"],
    queryFn: getAllUsers,
  });
  const specialtiesQuery = useQuery({
    queryKey: ["specialties"],
    queryFn: getAllSpecialties,
  });

  const users = usersQuery.data?.data.result ?? [];
  const specialties = specialtiesQuery.data?.data ?? [];
  const filteredUsers = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return users.filter((user) => {
      const matchesTerm =
        !term ||
        [user.name, user.email, user.role, user.status].some((value) =>
          value.toLowerCase().includes(term),
        );
      const matchesRole = !roleFilter || user.role === roleFilter;
      const matchesStatus = !statusFilter || user.status === statusFilter;
      return matchesTerm && matchesRole && matchesStatus;
    });
  }, [roleFilter, searchTerm, statusFilter, users]);

  const closeDialogs = useCallback(() => {
    setActiveDialog(null);
    setSelectedUser(null);
  }, []);

  const onMutationSuccess = useCallback(
    async (title: string) => {
      toast.add({
        title,
        description: "The user list has been updated.",
        type: "success",
      });
      await queryClient.invalidateQueries({ queryKey: ["users"] });
      closeDialogs();
    },
    [closeDialogs, queryClient, toast],
  );

  const createAdminMutation = useMutation({
    mutationFn: createAdmin,
    onSuccess: () => onMutationSuccess("Admin created successfully"),
  });
  const createDoctorMutation = useMutation({
    mutationFn: createDoctor,
    onSuccess: () => onMutationSuccess("Doctor created successfully"),
  });

  const handleCreateAdmin = async (payload: ICreateAdminPayload) => {
    await createAdminMutation.mutateAsync(payload);
  };

  const handleCreateDoctor = async (submission: DoctorFormSubmission) => {
    if (submission.mode !== "create") {
      throw new Error("Doctor creation is the only supported action here.");
    }
    await createDoctorMutation.mutateAsync(submission.payload);
  };

  const filterConfigs = useMemo<DataTableFilterConfig[]>(
    () => [
      {
        id: "role",
        label: "Role",
        type: "single-select",
        options: [
          { label: "Patient", value: "PATIENT" },
          { label: "Doctor", value: "DOCTOR" },
          { label: "Admin", value: "ADMIN" },
          { label: "Super admin", value: "SUPER_ADMIN" },
        ],
      },
      {
        id: "status",
        label: "Status",
        type: "single-select",
        options: [
          { label: "Active", value: "ACTIVE" },
          { label: "Blocked", value: "BLOCKED" },
          { label: "Deleted", value: "DELETED" },
        ],
      },
    ],
    [],
  );

  const filterValues = useMemo<DataTableFilterValues>(
    () => ({
      role: roleFilter || undefined,
      status: statusFilter || undefined,
    }),
    [roleFilter, statusFilter],
  );

  const handleFilterChange = (
    filterId: string,
    value: DataTableFilterValue | undefined,
  ) => {
    const nextValue = typeof value === "string" ? value : "";
    if (filterId === "role") {
      setRoleFilter(nextValue);
    }
    if (filterId === "status") {
      setStatusFilter(nextValue);
    }
  };

  const actions = useMemo(
    () => ({
      onView: (user: IUser) => {
        setSelectedUser(user);
        setActiveDialog("view");
      },
    }),
    [],
  );

  const patientCount = users.filter((user) => user.role === "PATIENT").length;
  const doctorCount = users.filter((user) => user.role === "DOCTOR").length;
  const adminCount = users.filter(
    (user) => user.role === "ADMIN" || user.role === "SUPER_ADMIN",
  ).length;

  return (
    <section className="space-y-5">
      <header className="flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Admin dashboard
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">
            User management
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Review accounts and create new admin or doctor users.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            className=""
            disabled={usersQuery.isFetching}
            onClick={() => void usersQuery.refetch()}
          >
            <RefreshCw aria-hidden="true" className="size-4" />
            Refresh
          </Button>
          <Button
            type="button"
            variant="outline"
            className=""
            disabled={specialtiesQuery.isLoading}
            onClick={() => setActiveDialog("doctor")}
          >
            <Stethoscope aria-hidden="true" className="size-4" />
            Add doctor
          </Button>
          <Button
            type="button"
            className=""
            onClick={() => setActiveDialog("admin")}
          >
            <ShieldPlus aria-hidden="true" className="size-4" />
            Add admin
          </Button>
        </div>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <p className="text-sm text-muted-foreground">Patients</p>
          <p className="mt-1 text-2xl font-bold">{patientCount}</p>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <p className="text-sm text-muted-foreground">Doctors</p>
          <p className="mt-1 text-2xl font-bold">{doctorCount}</p>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <p className="text-sm text-muted-foreground">Admins</p>
          <p className="mt-1 text-2xl font-bold">{adminCount}</p>
        </div>
      </div>

      {usersQuery.isError && (
        <p
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
        >
          Could not load users: {getErrorMessage(usersQuery.error)}
        </p>
      )}

      {specialtiesQuery.isError && (
        <p
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
        >
          Could not load specialties for doctor creation:{" "}
          {getErrorMessage(specialtiesQuery.error)}
        </p>
      )}

      <DataTable
        data={filteredUsers}
        columns={userColumns}
        actions={actions}
        isLoading={usersQuery.isLoading || usersQuery.isFetching}
        emptyMessage="No users found."
        search={{
          label: "Find a user",
          initialValue: searchTerm,
          placeholder: "Search name, email, role, or status...",
          debounceMs: 400,
          onDebouncedChange: setSearchTerm,
        }}
        filters={{
          configs: filterConfigs,
          values: filterValues,
          onFilterChange: handleFilterChange,
          onClearAll: () => {
            setRoleFilter("");
            setStatusFilter("");
          },
        }}
      />

      <CreateAdminDialog
        open={activeDialog === "admin"}
        isSubmitting={createAdminMutation.isPending}
        onOpenChange={(open) => {
          if (!open) closeDialogs();
        }}
        onSubmit={handleCreateAdmin}
      />
      <DoctorFormDialog
        mode="create"
        open={activeDialog === "doctor"}
        specialties={specialties}
        isLoadingSpecialties={specialtiesQuery.isLoading}
        isSubmitting={createDoctorMutation.isPending}
        onOpenChange={(open) => {
          if (!open) closeDialogs();
        }}
        onSubmit={handleCreateDoctor}
      />
      <UserViewDialog
        open={activeDialog === "view"}
        user={selectedUser}
        onOpenChange={(open) => {
          if (!open) closeDialogs();
        }}
      />
    </section>
  );
}
