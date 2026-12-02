"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToastManager } from "@/components/ui/toast";
import {
  createMyDoctorSchedule,
  getAvailableDoctorSchedules,
  getMyDoctorSchedules,
} from "@/services/doctorSchedule.service";
import type { IDoctorSchedule } from "@/types/doctorSchedule.types";
import type { ISchedule } from "@/types/schedule.types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Dialog } from "@base-ui/react/dialog";
import { format, isToday, isTomorrow } from "date-fns";
import { CalendarDays, Check, Clock3, Plus, RefreshCw, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

const getDateTime = (value: string | Date, pattern: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Invalid date" : format(date, pattern);
};

const getDayLabel = (value: string | Date) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Other dates";
  }
  if (isToday(date)) {
    return `Today · ${format(date, "EEEE, MMM d")}`;
  }
  if (isTomorrow(date)) {
    return `Tomorrow · ${format(date, "EEEE, MMM d")}`;
  }
  return format(date, "EEEE, MMM d");
};

function BookSchedulesDialog({
  open,
  schedules,
  assignedScheduleIds,
  isLoading,
  isError,
  error,
  isSubmitting,
  onOpenChange,
  onRetry,
  onBook,
}: {
  open: boolean;
  schedules: ISchedule[];
  assignedScheduleIds: Set<string>;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  isSubmitting: boolean;
  onOpenChange: (open: boolean) => void;
  onRetry: () => void;
  onBook: (scheduleIds: string[]) => Promise<void>;
}) {
  const [selectedScheduleIds, setSelectedScheduleIds] = useState<string[]>([]);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setSelectedScheduleIds([]);
      setSubmitError(null);
    }
  }, [open]);

  const availableSchedules = useMemo(() => {
    const now = Date.now();
    return schedules.filter(
      (schedule) =>
        new Date(schedule.startDateTime).getTime() >= now &&
        !assignedScheduleIds.has(schedule.id),
    );
  }, [assignedScheduleIds, schedules]);

  const groupedSchedules = useMemo(() => {
    const groups = new Map<string, { label: string; schedules: ISchedule[] }>();
    for (const schedule of availableSchedules) {
      const date = new Date(schedule.startDateTime);
      const key = Number.isNaN(date.getTime())
        ? "invalid"
        : format(date, "yyyy-MM-dd");
      const group = groups.get(key) ?? {
        label: getDayLabel(schedule.startDateTime),
        schedules: [],
      };
      group.schedules.push(schedule);
      groups.set(key, group);
    }
    return Array.from(groups.values());
  }, [availableSchedules]);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setSelectedScheduleIds([]);
      setSubmitError(null);
    }
    onOpenChange(nextOpen);
  };

  const handleBook = async () => {
    setSubmitError(null);
    const now = Date.now();
    const futureScheduleIds = selectedScheduleIds.filter((scheduleId) => {
      const schedule = schedules.find((item) => item.id === scheduleId);
      return (
        schedule &&
        new Date(schedule.startDateTime).getTime() >= now &&
        !assignedScheduleIds.has(scheduleId)
      );
    });

    if (futureScheduleIds.length !== selectedScheduleIds.length) {
      setSubmitError(
        "A selected time slot is no longer available. Refresh the list and try again.",
      );
      setSelectedScheduleIds(futureScheduleIds);
      onRetry();
      return;
    }

    try {
      await onBook(futureScheduleIds);
    } catch (bookingError) {
      setSubmitError(getErrorMessage(bookingError));
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-sm" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 z-50 flex max-h-[90vh] w-[min(48rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border bg-background shadow-2xl">
          <div className="border-b bg-muted/20 p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <Dialog.Title className="text-xl font-semibold tracking-tight">
                  Book schedule slots
                </Dialog.Title>
                <Dialog.Description className="mt-1 text-sm text-muted-foreground">
                  Choose upcoming time slots created by the hospital. Past slots
                  are hidden.
                </Dialog.Description>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="shrink-0 rounded-full"
                aria-label="Close schedule booking dialog"
                onClick={() => handleOpenChange(false)}
              >
                <X aria-hidden="true" className="size-4" />
              </Button>
            </div>
          </div>

          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
            {isLoading && (
              <div className="flex items-center justify-center gap-3 rounded-xl border border-dashed p-10 text-sm text-muted-foreground">
                <span className="size-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                Loading upcoming slots...
              </div>
            )}

            {isError && (
              <div
                role="alert"
                className="flex flex-col items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <p className="text-sm text-destructive">
                  Could not load available schedules: {getErrorMessage(error)}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="shrink-0"
                  onClick={onRetry}
                >
                  Try again
                </Button>
              </div>
            )}

            {!isLoading && !isError && availableSchedules.length === 0 && (
              <div className="rounded-xl border border-dashed px-5 py-10 text-center">
                <CalendarDays className="mx-auto size-8 text-muted-foreground" />
                <p className="mt-3 font-medium">No upcoming slots available</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Check back later for new schedules from the hospital.
                </p>
              </div>
            )}

            {!isLoading &&
              !isError &&
              groupedSchedules.map((group) => (
                <section key={group.label} className="space-y-3">
                  <h3 className="text-sm font-semibold">{group.label}</h3>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {group.schedules.map((schedule) => {
                      const selected = selectedScheduleIds.includes(schedule.id);
                      return (
                        <button
                          key={schedule.id}
                          type="button"
                          aria-pressed={selected}
                          disabled={isSubmitting}
                          className={`flex items-center justify-between gap-3 rounded-xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60 ${
                            selected
                              ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                              : "bg-card hover:border-primary/40 hover:bg-muted/30"
                          }`}
                          onClick={() =>
                            setSelectedScheduleIds((current) =>
                              selected
                                ? current.filter((id) => id !== schedule.id)
                                : [...current, schedule.id],
                            )
                          }
                        >
                          <span className="flex min-w-0 items-center gap-3">
                            <span
                              className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${
                                selected
                                  ? "bg-primary text-primary-foreground"
                                  : "bg-muted text-muted-foreground"
                              }`}
                            >
                              <Clock3 className="size-4" />
                            </span>
                            <span className="min-w-0">
                              <span className="block font-medium">
                                {getDateTime(schedule.startDateTime, "h:mm a")}
                                {" – "}
                                {getDateTime(schedule.endDateTime, "h:mm a")}
                              </span>
                              <span className="block truncate text-xs text-muted-foreground">
                                {getDateTime(schedule.startDateTime, "MMM d, yyyy")}
                              </span>
                            </span>
                          </span>
                          <span
                            className={`flex size-5 shrink-0 items-center justify-center rounded-full border ${
                              selected
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-border"
                            }`}
                          >
                            {selected && <Check className="size-3" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              ))}

            {submitError && (
              <p
                role="alert"
                className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
              >
                {submitError}
              </p>
            )}
          </div>

          <div className="flex flex-col-reverse gap-3 border-t bg-muted/10 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="text-sm text-muted-foreground">
              {selectedScheduleIds.length} slot
              {selectedScheduleIds.length === 1 ? "" : "s"} selected
            </p>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                className=""
                disabled={isSubmitting}
                onClick={() => handleOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                className=""
                disabled={
                  isSubmitting ||
                  selectedScheduleIds.length === 0 ||
                  isLoading ||
                  isError
                }
                onClick={() => void handleBook()}
              >
                {isSubmitting ? "Booking..." : "Book selected"}
              </Button>
            </div>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export default function DoctorSchedulesTable() {
  const queryClient = useQueryClient();
  const toast = useToastManager();
  const [bookingOpen, setBookingOpen] = useState(false);

  const schedulesQuery = useQuery({
    queryKey: ["doctor-schedules", "mine"],
    queryFn: getMyDoctorSchedules,
  });
  const availableSchedulesQuery = useQuery({
    queryKey: ["doctor-schedules", "available"],
    queryFn: getAvailableDoctorSchedules,
    enabled: bookingOpen,
    staleTime: 30_000,
  });

  const doctorSchedules = schedulesQuery.data ?? [];
  const assignedScheduleIds = useMemo(
    () => new Set(doctorSchedules.map((doctorSchedule) => doctorSchedule.scheduleId)),
    [doctorSchedules],
  );
  const sortedDoctorSchedules = useMemo(
    () =>
      [...doctorSchedules].sort(
        (first, second) =>
          new Date(first.schedule.startDateTime).getTime() -
          new Date(second.schedule.startDateTime).getTime(),
      ),
    [doctorSchedules],
  );
  const upcomingCount = doctorSchedules.filter(
    (doctorSchedule) =>
      new Date(doctorSchedule.schedule.startDateTime).getTime() >= Date.now(),
  ).length;
  const patientBookedCount = doctorSchedules.filter(
    (doctorSchedule) => doctorSchedule.isBooked,
  ).length;

  const bookSchedulesMutation = useMutation({
    mutationFn: createMyDoctorSchedule,
    onSuccess: async (response) => {
      toast.add({
        title: "Schedule slots booked",
        description: `${response.data.count} schedule slot${response.data.count === 1 ? "" : "s"} added to your schedule.`,
        type: "success",
      });
      setBookingOpen(false);
      await queryClient.invalidateQueries({
        queryKey: ["doctor-schedules", "mine"],
      });
      await queryClient.invalidateQueries({
        queryKey: ["doctor-schedules", "available"],
      });
    },
    onError: (error) => {
      toast.add({
        title: "Could not book schedule slots",
        description: getErrorMessage(error),
        type: "error",
      });
    },
  });

  const handleBookSchedules = async (scheduleIds: string[]) => {
    if (scheduleIds.length === 0) {
      throw new Error("Select at least one upcoming schedule slot.");
    }
    await bookSchedulesMutation.mutateAsync({ scheduleIds });
  };

  return (
    <section className="space-y-5">
      <header className="flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Doctor dashboard
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">My schedules</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage the appointment slots assigned to your practice.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            className=""
            disabled={schedulesQuery.isFetching}
            onClick={() => void schedulesQuery.refetch()}
          >
            <RefreshCw className="size-4" />
            Refresh
          </Button>
          <Button
            type="button"
            className=""
            onClick={() => setBookingOpen(true)}
          >
            <Plus className="size-4" />
            Book schedules
          </Button>
        </div>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <p className="text-sm text-muted-foreground">Total assigned slots</p>
          <p className="mt-1 text-2xl font-bold">{doctorSchedules.length}</p>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <p className="text-sm text-muted-foreground">Upcoming slots</p>
          <p className="mt-1 text-2xl font-bold">{upcomingCount}</p>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <p className="text-sm text-muted-foreground">Patient-booked slots</p>
          <p className="mt-1 text-2xl font-bold">{patientBookedCount}</p>
        </div>
      </div>

      {schedulesQuery.isError && (
        <div
          role="alert"
          className="flex flex-col items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-sm text-destructive">
            Could not load your schedules: {getErrorMessage(schedulesQuery.error)}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className=""
            onClick={() => void schedulesQuery.refetch()}
          >
            Try again
          </Button>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
        <div className="border-b px-4 py-4 sm:px-6">
          <h2 className="font-semibold">Assigned schedule slots</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Slots you have selected from the hospital schedule.
          </p>
        </div>
        {schedulesQuery.isLoading ? (
          <div className="flex items-center justify-center gap-3 p-12 text-sm text-muted-foreground">
            <span className="size-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            Loading your schedules...
          </div>
        ) : schedulesQuery.isError ? (
          <div className="p-8 text-center text-sm text-muted-foreground">
            Your schedule list is unavailable until it can be loaded.
          </div>
        ) : sortedDoctorSchedules.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <CalendarDays className="mx-auto size-9 text-muted-foreground" />
            <p className="mt-3 font-medium">No schedule slots yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Book an upcoming slot to add it to your schedule.
            </p>
            <Button className="mt-4" onClick={() => setBookingOpen(true)}>
              <Plus className="size-4" />
              Browse available schedules
            </Button>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30 hover:bg-muted/30">
                <TableHead className="pl-5 sm:pl-6">Date</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedDoctorSchedules.map((doctorSchedule: IDoctorSchedule) => (
                <TableRow key={`${doctorSchedule.doctorId}-${doctorSchedule.scheduleId}`}>
                  <TableCell className="pl-5 font-medium sm:pl-6">
                    {getDateTime(
                      doctorSchedule.schedule.startDateTime,
                      "EEE, MMM d, yyyy",
                    )}
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-2 text-sm">
                      <Clock3 className="size-4 text-muted-foreground" />
                      {getDateTime(doctorSchedule.schedule.startDateTime, "h:mm a")}
                      {" – "}
                      {getDateTime(doctorSchedule.schedule.endDateTime, "h:mm a")}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={doctorSchedule.isBooked ? "default" : "outline"}
                      className={
                        doctorSchedule.isBooked
                          ? "border-emerald-200 bg-emerald-100 text-emerald-800 hover:bg-emerald-100"
                          : "border-sky-200 bg-sky-50 text-sky-800"
                      }
                    >
                      {doctorSchedule.isBooked
                        ? "Patient booked"
                        : "Available to patients"}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <BookSchedulesDialog
        open={bookingOpen}
        schedules={availableSchedulesQuery.data ?? []}
        assignedScheduleIds={assignedScheduleIds}
        isLoading={availableSchedulesQuery.isLoading}
        isError={availableSchedulesQuery.isError}
        error={availableSchedulesQuery.error}
        isSubmitting={bookSchedulesMutation.isPending}
        onOpenChange={setBookingOpen}
        onRetry={() => void availableSchedulesQuery.refetch()}
        onBook={handleBookSchedules}
      />
    </section>
  );
}
