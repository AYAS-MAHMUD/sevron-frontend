"use client";

import DataTable from "@/components/shared/table/DataTable";
import { Button } from "@/components/ui/button";
import { useToastManager } from "@/components/ui/toast";
import {
  createSpecialty,
  deleteSpecialty,
  getSpecialties,
  updateSpecialty,
} from "@/services/specialty.service";
import type {
  ICreateSpecialtyPayload,
  ISpecialty,
  IUpdateSpecialtyPayload,
} from "@/types/specialty.types";
import { Dialog } from "@base-ui/react/dialog";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ImageIcon, Plus, RefreshCw, Trash2 } from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import { specialtyColumns } from "./specialtyColumns";

type ActiveDialog = "create" | "edit" | "delete" | null;

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

interface SpecialtyFormState {
  title: string;
  description: string;
  icon?: File;
}

function SpecialtyFormDialog({
  mode,
  open,
  specialty,
  isSubmitting,
  onOpenChange,
  onSubmit,
}: {
  mode: "create" | "edit";
  open: boolean;
  specialty?: ISpecialty;
  isSubmitting: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (payload: SpecialtyFormState) => Promise<void>;
}) {
  const [form, setForm] = useState<SpecialtyFormState>({
    title: "",
    description: "",
  });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    setForm({
      title: specialty?.title ?? "",
      description: specialty?.description ?? "",
    });
    setError(null);
  }, [open, specialty]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const title = form.title.trim();
    if (!title) {
      setError("Enter a specialty title.");
      return;
    }

    try {
      await onSubmit({
        title,
        description: form.description.trim(),
        icon: form.icon,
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
            {mode === "create" ? "Create specialty" : "Edit specialty"}
          </Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-muted-foreground">
            {mode === "create"
              ? "Add a specialty that doctors can select."
              : "Update this specialty's title, description, or icon."}
          </Dialog.Description>

          <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium">Title</span>
              <input
                required
                maxLength={100}
                className="h-11 w-full rounded-xl border border-input bg-background px-3 outline-none transition focus-visible:border-primary/50 focus-visible:ring-4 focus-visible:ring-primary/10"
                value={form.title}
                disabled={isSubmitting}
                onChange={(event) => {
                  const title = event.currentTarget.value;
                  setForm((current) => ({
                    ...current,
                    title,
                  }));
                }}
              />
            </label>

            <label className="block space-y-1.5 text-sm">
              <span className="font-medium">Description</span>
              <textarea
                rows={4}
                maxLength={5000}
                className="w-full resize-none rounded-xl border border-input bg-background px-3 py-2.5 outline-none transition focus-visible:border-primary/50 focus-visible:ring-4 focus-visible:ring-primary/10"
                value={form.description}
                disabled={isSubmitting}
                onChange={(event) => {
                  const description = event.currentTarget.value;
                  setForm((current) => ({
                    ...current,
                    description,
                  }));
                }}
              />
            </label>

            <label className="block space-y-1.5 text-sm">
              <span className="font-medium">Icon</span>
              <span className="flex items-center gap-3 rounded-xl border border-dashed p-3">
                <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <ImageIcon aria-hidden="true" className="size-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs text-muted-foreground">
                    PNG, JPG, or WEBP · max 5 MB
                  </span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="mt-1 block max-w-full text-xs"
                    disabled={isSubmitting}
                    onChange={(event) => {
                      const icon = event.currentTarget.files?.[0];
                      setForm((current) => ({
                        ...current,
                        icon,
                      }));
                    }}
                  />
                </span>
              </span>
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
                {isSubmitting
                  ? "Saving..."
                  : mode === "create"
                    ? "Create specialty"
                    : "Save changes"}
              </Button>
            </div>
          </form>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function DeleteSpecialtyDialog({
  open,
  specialty,
  isSubmitting,
  onOpenChange,
  onConfirm,
}: {
  open: boolean;
  specialty: ISpecialty | null;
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
            Delete specialty?
          </Dialog.Title>
          <Dialog.Description className="mt-2 text-sm text-muted-foreground">
            This permanently removes{" "}
            <span className="font-medium text-foreground">
              {specialty?.title}
            </span>
            . Doctors assigned to this specialty may be affected.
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
              disabled={isSubmitting || !specialty}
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

export default function SpecialtyManagement() {
  const queryClient = useQueryClient();
  const toast = useToastManager();
  const [activeDialog, setActiveDialog] = useState<ActiveDialog>(null);
  const [selectedSpecialty, setSelectedSpecialty] =
    useState<ISpecialty | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const specialtiesQuery = useQuery({
    queryKey: ["specialties"],
    queryFn: getSpecialties,
  });

  const specialties = specialtiesQuery.data?.data ?? [];
  const filteredSpecialties = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) {
      return specialties;
    }
    return specialties.filter(
      (specialty) =>
        specialty.title.toLowerCase().includes(term) ||
        specialty.description?.toLowerCase().includes(term),
    );
  }, [searchTerm, specialties]);

  const closeDialogs = useCallback(() => {
    setActiveDialog(null);
    setSelectedSpecialty(null);
  }, []);

  const onMutationSuccess = useCallback(
    async (title: string) => {
      toast.add({
        title,
        description: "The specialty list has been updated.",
        type: "success",
      });
      await queryClient.invalidateQueries({ queryKey: ["specialties"] });
      closeDialogs();
    },
    [closeDialogs, queryClient, toast],
  );

  const createMutation = useMutation({
    mutationFn: createSpecialty,
    onSuccess: () => onMutationSuccess("Specialty created successfully"),
  });
  const updateMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: IUpdateSpecialtyPayload;
    }) => updateSpecialty(id, payload),
    onSuccess: () => onMutationSuccess("Specialty updated successfully"),
  });
  const deleteMutation = useMutation({
    mutationFn: deleteSpecialty,
    onSuccess: () => onMutationSuccess("Specialty deleted successfully"),
  });

  const handleFormSubmit = async (form: SpecialtyFormState) => {
    const payload: ICreateSpecialtyPayload = {
      title: form.title,
      description: form.description,
      icon: form.icon,
    };

    if (activeDialog === "create") {
      await createMutation.mutateAsync(payload);
      return;
    }
    if (!selectedSpecialty) {
      throw new Error("Select a specialty to edit.");
    }
    await updateMutation.mutateAsync({
      id: selectedSpecialty.id,
      payload,
    });
  };

  const handleDelete = async () => {
    if (!selectedSpecialty) {
      throw new Error("Select a specialty to delete.");
    }
    await deleteMutation.mutateAsync(selectedSpecialty.id);
  };

  const actions = useMemo(
    () => ({
      onEdit: (specialty: ISpecialty) => {
        setSelectedSpecialty(specialty);
        setActiveDialog("edit");
      },
      onDelete: (specialty: ISpecialty) => {
        setSelectedSpecialty(specialty);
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
            Specialty management
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create and maintain specialties available to doctors.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            className=""
            disabled={specialtiesQuery.isFetching}
            onClick={() => void specialtiesQuery.refetch()}
          >
            <RefreshCw aria-hidden="true" className="size-4" />
            Refresh
          </Button>
          <Button
            type="button"
            className=""
            onClick={() => {
              setSelectedSpecialty(null);
              setActiveDialog("create");
            }}
          >
            <Plus aria-hidden="true" className="size-4" />
            Add specialty
          </Button>
        </div>
      </header>

      {specialtiesQuery.isError && (
        <p
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
        >
          Could not load specialties: {getErrorMessage(specialtiesQuery.error)}
        </p>
      )}

      <DataTable
        data={filteredSpecialties}
        columns={specialtyColumns}
        actions={actions}
        isLoading={specialtiesQuery.isLoading || specialtiesQuery.isFetching}
        emptyMessage="No specialties found."
        search={{
          label: "Find a specialty",
          initialValue: searchTerm,
          placeholder: "Search by title or description...",
          debounceMs: 400,
          onDebouncedChange: setSearchTerm,
        }}
        toolbarAction={
          <div className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">
              {specialties.length}
            </span>{" "}
            {specialties.length === 1 ? "specialty" : "specialties"}
          </div>
        }
      />

      <SpecialtyFormDialog
        mode="create"
        open={activeDialog === "create"}
        isSubmitting={createMutation.isPending}
        onOpenChange={(open) => {
          if (!open) closeDialogs();
        }}
        onSubmit={handleFormSubmit}
      />
      <SpecialtyFormDialog
        mode="edit"
        open={activeDialog === "edit"}
        specialty={selectedSpecialty ?? undefined}
        isSubmitting={updateMutation.isPending}
        onOpenChange={(open) => {
          if (!open) closeDialogs();
        }}
        onSubmit={handleFormSubmit}
      />
      <DeleteSpecialtyDialog
        open={activeDialog === "delete"}
        specialty={selectedSpecialty}
        isSubmitting={deleteMutation.isPending}
        onOpenChange={(open) => {
          if (!open) closeDialogs();
        }}
        onConfirm={handleDelete}
      />
    </section>
  );
}
