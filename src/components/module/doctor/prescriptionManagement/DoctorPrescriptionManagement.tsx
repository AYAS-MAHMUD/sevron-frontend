"use client";

import DataTable from "@/components/shared/table/DataTable";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToastManager } from "@/components/ui/toast";
import { getMyAppointments } from "@/services/appointment.service";
import {
  createPrescription,
  deletePrescription,
  getMyPrescriptions,
  updatePrescription,
} from "@/services/prescription.service";
import type { IAppointment } from "@/types/appointment";
import type {
  ICreatePrescriptionPayload,
  IPrescription,
  IUpdatePrescriptionPayload,
} from "@/types/prescription.types";
import { Dialog } from "@base-ui/react/dialog";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  CalendarDays,
  FileText,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { doctorPrescriptionColumns } from "./doctorPrescriptionColumns";

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

const getDate = (value?: string | Date | null, pattern = "MMM d, yyyy") => {
  if (!value) {
    return "—";
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : format(date, pattern);
};

const getDateInputValue = (value?: string | Date | null) => {
  if (!value) {
    return "";
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : format(date, "yyyy-MM-dd");
};

function PrescriptionFormDialog({
  open,
  prescription,
  appointments,
  isSubmitting,
  onOpenChange,
  onSubmit,
}: {
  open: boolean;
  prescription: IPrescription | null;
  appointments: IAppointment[];
  isSubmitting: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (
    payload: ICreatePrescriptionPayload | IUpdatePrescriptionPayload,
  ) => Promise<void>;
}) {
  const [appointmentId, setAppointmentId] = useState("");
  const [instructions, setInstructions] = useState("");
  const [followUpDate, setFollowUpDate] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }
    setAppointmentId(prescription?.appointmentId ?? "");
    setInstructions(prescription?.instructions ?? "");
    setFollowUpDate(getDateInputValue(prescription?.followUpDate));
    setError(null);
  }, [open, prescription]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const trimmedInstructions = instructions.trim();
    if (!trimmedInstructions) {
      setError("Instructions cannot be empty.");
      return;
    }
    if (!prescription && !appointmentId) {
      setError("Select an appointment.");
      return;
    }

    try {
      await onSubmit({
        ...(prescription ? {} : { appointmentId }),
        instructions: trimmedInstructions,
        ...(followUpDate ? { followUpDate } : {}),
      });
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-sm" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[min(38rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border bg-background p-6 shadow-2xl">
          <Dialog.Title className="text-xl font-semibold">
            {prescription ? "Edit prescription" : "Create prescription"}
          </Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-muted-foreground">
            {prescription
              ? "Update the instructions or follow-up date."
              : "Choose an appointment and add the doctor's instructions."}
          </Dialog.Description>

          <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
            {!prescription && (
              <label className="block space-y-1.5 text-sm">
                <span className="font-medium">Appointment</span>
                <select
                  className="h-11 w-full rounded-xl border border-input bg-background px-3 outline-none transition focus-visible:border-primary/50 focus-visible:ring-4 focus-visible:ring-primary/10"
                  value={appointmentId}
                  disabled={isSubmitting}
                  onChange={(event: ChangeEvent<HTMLSelectElement>) =>
                    setAppointmentId(event.currentTarget.value)
                  }
                >
                  <option value="">Select an appointment</option>
                  {appointments.map((appointment) => (
                    <option key={appointment.id} value={appointment.id}>
                      {appointment.patient?.name || "Unknown patient"} —{" "}
                      {getDate(appointment.schedule?.startDateTime)}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <label className="block space-y-1.5 text-sm">
              <span className="font-medium">Instructions</span>
              <Textarea
                className=""
                rows={7}
                value={instructions}
                disabled={isSubmitting}
                placeholder="Enter medications, dosage, and care instructions..."
                onChange={(event: ChangeEvent<HTMLTextAreaElement>) =>
                  setInstructions(event.currentTarget.value)
                }
              />
            </label>

            <label className="block space-y-1.5 text-sm">
              <span className="font-medium">Follow-up date</span>
              <input
                type="date"
                className="h-11 w-full rounded-xl border border-input bg-background px-3 outline-none transition focus-visible:border-primary/50 focus-visible:ring-4 focus-visible:ring-primary/10"
                value={followUpDate}
                disabled={isSubmitting}
                onChange={(event) =>
                  setFollowUpDate(event.currentTarget.value)
                }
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
                {isSubmitting
                  ? "Saving..."
                  : prescription
                    ? "Save changes"
                    : "Create prescription"}
              </Button>
            </div>
          </form>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function DeletePrescriptionDialog({
  open,
  prescription,
  isSubmitting,
  onOpenChange,
  onDelete,
}: {
  open: boolean;
  prescription: IPrescription | null;
  isSubmitting: boolean;
  onOpenChange: (open: boolean) => void;
  onDelete: () => Promise<void>;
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
      await onDelete();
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
            Delete prescription?
          </Dialog.Title>
          <Dialog.Description className="mt-2 text-sm text-muted-foreground">
            This removes the prescription permanently. This action cannot be
            undone.
          </Dialog.Description>

          {prescription && (
            <p className="mt-4 rounded-xl border bg-muted/20 p-3 text-sm">
              Patient:{" "}
              <span className="font-medium">
                {prescription.patient?.name ??
                  prescription.appointment?.patient?.name ??
                  "Unknown patient"}
              </span>
            </p>
          )}

          {error && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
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
              disabled={isSubmitting || !prescription}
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

export default function DoctorPrescriptionManagement() {
  const queryClient = useQueryClient();
  const toast = useToastManager();
  const [searchTerm, setSearchTerm] = useState("");
  const [activePrescription, setActivePrescription] =
    useState<IPrescription | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const prescriptionsQuery = useQuery({
    queryKey: ["prescriptions", "mine"],
    queryFn: getMyPrescriptions,
  });
  const appointmentsQuery = useQuery({
    queryKey: ["appointments", "mine"],
    queryFn: getMyAppointments,
  });

  const prescriptions = prescriptionsQuery.data?.data ?? [];
  const appointments = appointmentsQuery.data?.data ?? [];
  const prescribedAppointmentIds = useMemo(
    () => new Set(prescriptions.map((item) => item.appointmentId)),
    [prescriptions],
  );
  const availableAppointments = useMemo(
    () =>
      appointments.filter(
        (appointment) => !prescribedAppointmentIds.has(appointment.id),
      ),
    [appointments, prescribedAppointmentIds],
  );
  const filteredPrescriptions = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) {
      return prescriptions;
    }
    return prescriptions.filter((prescription) =>
      [
        prescription.patient?.name,
        prescription.patient?.email,
        prescription.appointment?.patient?.name,
        prescription.appointment?.patient?.email,
        prescription.instructions,
      ].some((value) => value?.toLowerCase().includes(term)),
    );
  }, [prescriptions, searchTerm]);

  const closeForm = useCallback(() => {
    setFormOpen(false);
    setActivePrescription(null);
  }, []);
  const closeDelete = useCallback(() => {
    setDeleteOpen(false);
    setActivePrescription(null);
  }, []);

  const invalidatePrescriptions = useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: ["prescriptions", "mine"],
    });
  }, [queryClient]);

  const createMutation = useMutation({
    mutationFn: createPrescription,
    onSuccess: async () => {
      toast.add({
        title: "Prescription created",
        description: "The prescription is ready for the patient.",
        type: "success",
      });
      await invalidatePrescriptions();
      closeForm();
    },
  });
  const updateMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: IUpdatePrescriptionPayload;
    }) => updatePrescription(id, payload),
    onSuccess: async () => {
      toast.add({
        title: "Prescription updated",
        description: "The prescription changes were saved.",
        type: "success",
      });
      await invalidatePrescriptions();
      closeForm();
    },
  });
  const deleteMutation = useMutation({
    mutationFn: deletePrescription,
    onSuccess: async () => {
      toast.add({
        title: "Prescription deleted",
        description: "The prescription was removed.",
        type: "success",
      });
      await invalidatePrescriptions();
      closeDelete();
    },
  });

  const handleSubmit = async (
    payload: ICreatePrescriptionPayload | IUpdatePrescriptionPayload,
  ) => {
    if (activePrescription) {
      await updateMutation.mutateAsync({
        id: activePrescription.id,
        payload,
      });
      return;
    }
    await createMutation.mutateAsync(payload as ICreatePrescriptionPayload);
  };

  const handleDelete = async () => {
    if (!activePrescription) {
      throw new Error("Select a prescription to delete.");
    }
    await deleteMutation.mutateAsync(activePrescription.id);
  };

  const actions = useMemo(
    () => ({
      onEdit: (prescription: IPrescription) => {
        setActivePrescription(prescription);
        setFormOpen(true);
      },
      onDelete: (prescription: IPrescription) => {
        setActivePrescription(prescription);
        setDeleteOpen(true);
      },
    }),
    [],
  );

  const isFormSubmitting =
    createMutation.isPending || updateMutation.isPending;
  const isLoading =
    prescriptionsQuery.isLoading || prescriptionsQuery.isFetching;

  return (
    <section className="space-y-5">
      <header className="flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Doctor dashboard
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">
            My prescriptions
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create and manage prescriptions for your appointments.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            className=""
            disabled={isLoading}
            onClick={() => void prescriptionsQuery.refetch()}
          >
            <RefreshCw aria-hidden="true" className="size-4" />
            Refresh
          </Button>
          <Button
            type="button"
            className=""
            disabled={appointmentsQuery.isLoading}
            onClick={() => {
              setActivePrescription(null);
              setFormOpen(true);
            }}
          >
            <Plus aria-hidden="true" className="size-4" />
            New prescription
          </Button>
        </div>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <FileText aria-hidden="true" className="size-5" />
            </span>
            <div>
              <p className="text-sm text-muted-foreground">Prescriptions</p>
              <p className="text-2xl font-bold">{prescriptions.length}</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <p className="text-sm text-muted-foreground">
            Appointments available
          </p>
          <p className="mt-1 text-2xl font-bold">
            {availableAppointments.length}
          </p>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <CalendarDays aria-hidden="true" className="size-5 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">Follow-ups</p>
              <p className="text-2xl font-bold">
                {
                  prescriptions.filter(
                    (prescription) => prescription.followUpDate,
                  ).length
                }
              </p>
            </div>
          </div>
        </div>
      </div>

      {(prescriptionsQuery.isError || appointmentsQuery.isError) && (
        <p
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
        >
          Could not load prescription data:{" "}
          {getErrorMessage(
            prescriptionsQuery.error ?? appointmentsQuery.error,
          )}
        </p>
      )}

      <DataTable
        data={filteredPrescriptions}
        columns={doctorPrescriptionColumns}
        actions={actions}
        isLoading={isLoading}
        emptyMessage="No prescriptions found."
        search={{
          label: "Find a prescription",
          initialValue: searchTerm,
          placeholder: "Search patient or instructions...",
          debounceMs: 400,
          onDebouncedChange: setSearchTerm,
        }}
      />

      <PrescriptionFormDialog
        open={formOpen}
        prescription={activePrescription}
        appointments={availableAppointments}
        isSubmitting={isFormSubmitting}
        onOpenChange={(open) => {
          if (!open) closeForm();
        }}
        onSubmit={handleSubmit}
      />

      <DeletePrescriptionDialog
        open={deleteOpen}
        prescription={activePrescription}
        isSubmitting={deleteMutation.isPending}
        onOpenChange={(open) => {
          if (!open) closeDelete();
        }}
        onDelete={handleDelete}
      />
    </section>
  );
}
