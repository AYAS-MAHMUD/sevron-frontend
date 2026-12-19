"use client";

import DataTable from "@/components/shared/table/DataTable";
import type {
  DataTableFilterConfig,
  DataTableFilterValue,
  DataTableFilterValues,
} from "@/components/shared/table/DataTableFilters";
import { Button } from "@/components/ui/button";
import { useToastManager } from "@/components/ui/toast";
import {
  changeAppointmentStatus,
  getMyAppointments,
} from "@/services/appointment.service";
import type {
  IAppointment,
  IUpdateAppointmentPayload,
} from "@/types/appointment";
import { Dialog } from "@base-ui/react/dialog";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  RefreshCw,
  UserRound,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { doctorAppointmentColumns } from "./doctorAppointmentColumns";

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

const getDate = (value?: string | Date, pattern = "MMM d, yyyy") => {
  if (!value) {
    return "—";
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : format(date, pattern);
};

const STATUS_OPTIONS = [
  "SCHEDULED",
  "INPROGRESS",
  "COMPLETED",
  "CANCELED",
] as const;

function AppointmentDetailsDialog({
  open,
  appointment,
  isSubmitting,
  onOpenChange,
  onStatusChange,
}: {
  open: boolean;
  appointment: IAppointment | null;
  isSubmitting: boolean;
  onOpenChange: (open: boolean) => void;
  onStatusChange: (status: IUpdateAppointmentPayload["status"]) => Promise<void>;
}) {
  const [status, setStatus] = useState<IUpdateAppointmentPayload["status"]>(
    "SCHEDULED",
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open && appointment?.status) {
      setStatus(appointment.status as IUpdateAppointmentPayload["status"]);
      setError(null);
    }
  }, [appointment, open]);

  const handleOpenChange = (nextOpen: boolean) => {
    onOpenChange(nextOpen);
  };

  const handleStatusUpdate = async () => {
    setError(null);
    try {
      await onStatusChange(status);
    } catch (updateError) {
      setError(getErrorMessage(updateError));
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-sm" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 z-50 w-[min(36rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-2xl border bg-background p-6 shadow-2xl">
          <Dialog.Title className="text-xl font-semibold">
            Appointment details
          </Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-muted-foreground">
            Review the patient, schedule, and payment state.
          </Dialog.Description>

          {appointment && (
            <div className="mt-6 space-y-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border bg-muted/20 p-4">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <UserRound
                      aria-hidden="true"
                      className="size-4 text-primary"
                    />
                    Patient
                  </div>
                  <p className="mt-3 font-medium">
                    {appointment.patient?.name || "Unknown patient"}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {appointment.patient?.email || "No email"}
                  </p>
                </div>
                <div className="rounded-xl border bg-muted/20 p-4">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <CalendarDays
                      aria-hidden="true"
                      className="size-4 text-primary"
                    />
                    Schedule
                  </div>
                  <p className="mt-3 font-medium">
                    {getDate(
                      appointment.schedule?.startDateTime,
                      "EEEE, MMM d, yyyy",
                    )}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {getDate(
                      appointment.schedule?.startDateTime,
                      "h:mm a",
                    )}
                    {" – "}
                    {getDate(
                      appointment.schedule?.endDateTime,
                      "h:mm a",
                    )}
                  </p>
                </div>
              </div>

              <dl className="grid gap-3 rounded-xl border p-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-muted-foreground">Payment status</dt>
                  <dd className="mt-1 font-medium">
                    {appointment.paymentStatus ?? "UNPAID"}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Booked on</dt>
                  <dd className="mt-1 font-medium">
                    {getDate(appointment.createdAt)}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-muted-foreground">Appointment ID</dt>
                  <dd className="mt-1 break-all font-medium">
                    {appointment.id}
                  </dd>
                </div>
              </dl>

              <label className="block space-y-1.5 text-sm">
                <span className="font-medium">Appointment status</span>
                <select
                  className="h-11 w-full rounded-xl border border-input bg-background px-3 outline-none transition focus-visible:border-primary/50 focus-visible:ring-4 focus-visible:ring-primary/10"
                  value={status}
                  disabled={isSubmitting}
                  onChange={(event) =>
                    setStatus(
                      event.currentTarget
                        .value as IUpdateAppointmentPayload["status"],
                    )
                  }
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>

              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
                >
                  {error}
                </p>
              )}
            </div>
          )}

          <div className="mt-6 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              className=""
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
            >
              Close
            </Button>
            <Button
              type="button"
              className=""
              disabled={
                isSubmitting ||
                !appointment ||
                status === appointment.status
              }
              onClick={() => void handleStatusUpdate()}
            >
              <CheckCircle2 aria-hidden="true" className="size-4" />
              {isSubmitting ? "Saving..." : "Update status"}
            </Button>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export default function DoctorAppointmentManagement() {
  const queryClient = useQueryClient();
  const toast = useToastManager();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedAppointment, setSelectedAppointment] =
    useState<IAppointment | null>(null);
  const [viewOpen, setViewOpen] = useState(false);

  const appointmentsQuery = useQuery({
    queryKey: ["appointments", "mine"],
    queryFn: getMyAppointments,
  });

  const appointments = appointmentsQuery.data?.data ?? [];
  const filteredAppointments = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return appointments.filter((appointment) => {
      const matchesTerm =
        !term ||
        [
          appointment.patient?.name,
          appointment.patient?.email,
          appointment.status,
          appointment.paymentStatus,
        ].some((value) => value?.toLowerCase().includes(term));
      const matchesStatus =
        !statusFilter || (appointment.status ?? "SCHEDULED") === statusFilter;
      return matchesTerm && matchesStatus;
    });
  }, [appointments, searchTerm, statusFilter]);

  const closeDialog = useCallback(() => {
    setViewOpen(false);
    setSelectedAppointment(null);
  }, []);

  const statusMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: IUpdateAppointmentPayload;
    }) => changeAppointmentStatus(id, payload),
    onSuccess: async () => {
      toast.add({
        title: "Appointment status updated",
        description: "The appointment has been updated.",
        type: "success",
      });
      await queryClient.invalidateQueries({
        queryKey: ["appointments", "mine"],
      });
      closeDialog();
    },
  });

  const handleStatusChange = async (
    status: IUpdateAppointmentPayload["status"],
  ) => {
    if (!selectedAppointment) {
      throw new Error("Select an appointment to update.");
    }
    await statusMutation.mutateAsync({
      id: selectedAppointment.id,
      payload: { status },
    });
  };

  const filterConfigs = useMemo<DataTableFilterConfig[]>(
    () => [
      {
        id: "status",
        label: "Appointment status",
        type: "single-select",
        options: STATUS_OPTIONS.map((status) => ({
          label: status,
          value: status,
        })),
      },
    ],
    [],
  );
  const filterValues = useMemo<DataTableFilterValues>(
    () => ({ status: statusFilter || undefined }),
    [statusFilter],
  );
  const handleFilterChange = (
    _filterId: string,
    value: DataTableFilterValue | undefined,
  ) => {
    setStatusFilter(typeof value === "string" ? value : "");
  };

  const actions = useMemo(
    () => ({
      onView: (appointment: IAppointment) => {
        setSelectedAppointment(appointment);
        setViewOpen(true);
      },
    }),
    [],
  );

  const completedCount = appointments.filter(
    (appointment) => appointment.status === "COMPLETED",
  ).length;
  const inProgressCount = appointments.filter(
    (appointment) => appointment.status === "INPROGRESS",
  ).length;
  const scheduledCount = appointments.filter(
    (appointment) =>
      !appointment.status || appointment.status === "SCHEDULED",
  ).length;

  return (
    <section className="space-y-5">
      <header className="flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Doctor dashboard
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">
            My appointments
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Review assigned patients and update appointment progress.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          className=""
          disabled={appointmentsQuery.isFetching}
          onClick={() => void appointmentsQuery.refetch()}
        >
          <RefreshCw aria-hidden="true" className="size-4" />
          Refresh
        </Button>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <CalendarDays aria-hidden="true" className="size-5" />
            </span>
            <div>
              <p className="text-sm text-muted-foreground">Total</p>
              <p className="text-2xl font-bold">{appointments.length}</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <p className="text-sm text-muted-foreground">Scheduled</p>
          <p className="mt-1 text-2xl font-bold">{scheduledCount}</p>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <p className="text-sm text-muted-foreground">In progress</p>
          <p className="mt-1 text-2xl font-bold">{inProgressCount}</p>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <p className="text-sm text-muted-foreground">Completed</p>
          <p className="mt-1 text-2xl font-bold">{completedCount}</p>
        </div>
      </div>

      {appointmentsQuery.isError && (
        <p
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
        >
          Could not load appointments:{" "}
          {getErrorMessage(appointmentsQuery.error)}
        </p>
      )}

      <DataTable
        data={filteredAppointments}
        columns={doctorAppointmentColumns}
        actions={actions}
        isLoading={
          appointmentsQuery.isLoading || appointmentsQuery.isFetching
        }
        emptyMessage="No appointments found."
        search={{
          label: "Find an appointment",
          initialValue: searchTerm,
          placeholder: "Search patient, status, or payment...",
          debounceMs: 400,
          onDebouncedChange: setSearchTerm,
        }}
        filters={{
          configs: filterConfigs,
          values: filterValues,
          onFilterChange: handleFilterChange,
          onClearAll: () => setStatusFilter(""),
        }}
      />

      <AppointmentDetailsDialog
        open={viewOpen}
        appointment={selectedAppointment}
        isSubmitting={statusMutation.isPending}
        onOpenChange={(open) => {
          if (!open) closeDialog();
        }}
        onStatusChange={handleStatusChange}
      />
    </section>
  );
}
