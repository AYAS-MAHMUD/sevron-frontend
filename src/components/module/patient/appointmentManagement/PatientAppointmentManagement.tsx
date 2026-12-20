"use client";

import DataTable from "@/components/shared/table/DataTable";
import { Button } from "@/components/ui/button";
import { getMyAppointments } from "@/services/appointment.service";
import type { IAppointment } from "@/types/appointment";
import { Dialog } from "@base-ui/react/dialog";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  CalendarDays,
  CreditCard,
  RefreshCw,
  Stethoscope,
  Video,
} from "lucide-react";
import { useMemo, useState } from "react";
import { patientAppointmentColumns } from "./patientAppointmentColumns";

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

const getDate = (value?: string | Date, pattern = "MMM d, yyyy") => {
  if (!value) {
    return "—";
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : format(date, pattern);
};

function AppointmentDetailsDialog({
  open,
  appointment,
  onOpenChange,
}: {
  open: boolean;
  appointment: IAppointment | null;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-sm" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 z-50 w-[min(36rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-2xl border bg-background p-6 shadow-2xl">
          <Dialog.Title className="text-xl font-semibold">
            Appointment details
          </Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-muted-foreground">
            Review your doctor, schedule, and payment information.
          </Dialog.Description>

          {appointment && (
            <div className="mt-6 space-y-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border bg-muted/20 p-4">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <Stethoscope
                      aria-hidden="true"
                      className="size-4 text-primary"
                    />
                    Doctor
                  </div>
                  <p className="mt-3 font-medium">
                    {appointment.doctor?.name || "Unknown doctor"}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {appointment.doctor?.designation ||
                      appointment.doctor?.email ||
                      "No designation"}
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
                  <dt className="text-muted-foreground">Appointment status</dt>
                  <dd className="mt-1 font-medium">
                    {appointment.status ?? "SCHEDULED"}
                  </dd>
                </div>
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
                <div>
                  <dt className="text-muted-foreground">Appointment ID</dt>
                  <dd className="mt-1 break-all font-medium">
                    {appointment.id}
                  </dd>
                </div>
              </dl>

              {(appointment.payment?.invoiceUrl ||
                appointment.videoCallingId) && (
                <div className="grid gap-3 sm:grid-cols-2">
                  {appointment.payment?.invoiceUrl && (
                    <a
                      href={appointment.payment.invoiceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2 rounded-xl border p-3 text-sm font-medium text-primary hover:bg-muted"
                    >
                      <CreditCard aria-hidden="true" className="size-4" />
                      View payment invoice
                    </a>
                  )}
                  {appointment.videoCallingId && (
                    <div className="flex items-center gap-2 rounded-xl border p-3 text-sm">
                      <Video
                        aria-hidden="true"
                        className="size-4 text-primary"
                      />
                      <span>
                        Video ID:{" "}
                        <span className="font-medium">
                          {appointment.videoCallingId}
                        </span>
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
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

export default function PatientAppointmentManagement() {
  const [searchTerm, setSearchTerm] = useState("");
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
    if (!term) {
      return appointments;
    }
    return appointments.filter((appointment) =>
      [
        appointment.doctor?.name,
        appointment.doctor?.email,
        appointment.doctor?.designation,
        appointment.status,
        appointment.paymentStatus,
      ].some((value) => value?.toLowerCase().includes(term)),
    );
  }, [appointments, searchTerm]);

  const scheduledCount = appointments.filter(
    (appointment) =>
      !appointment.status || appointment.status === "SCHEDULED",
  ).length;
  const inProgressCount = appointments.filter(
    (appointment) => appointment.status === "INPROGRESS",
  ).length;
  const completedCount = appointments.filter(
    (appointment) => appointment.status === "COMPLETED",
  ).length;

  const actions = useMemo(
    () => ({
      onView: (appointment: IAppointment) => {
        setSelectedAppointment(appointment);
        setViewOpen(true);
      },
    }),
    [],
  );

  return (
    <section className="space-y-5">
      <header className="flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Patient dashboard
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">
            My appointments
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            View your booked appointments, schedules, and payment details.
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
          <p className="text-sm text-muted-foreground">Total appointments</p>
          <p className="mt-1 text-2xl font-bold">{appointments.length}</p>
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
        columns={patientAppointmentColumns}
        actions={actions}
        isLoading={
          appointmentsQuery.isLoading || appointmentsQuery.isFetching
        }
        emptyMessage="No appointments found."
        search={{
          label: "Find an appointment",
          initialValue: searchTerm,
          placeholder: "Search doctor, status, or payment...",
          debounceMs: 400,
          onDebouncedChange: setSearchTerm,
        }}
      />

      <AppointmentDetailsDialog
        open={viewOpen}
        appointment={selectedAppointment}
        onOpenChange={(open) => {
          setViewOpen(open);
          if (!open) {
            setSelectedAppointment(null);
          }
        }}
      />
    </section>
  );
}
