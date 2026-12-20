"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToastManager } from "@/components/ui/toast";
import { bookAppointment } from "@/services/appointment.service";
import { getDoctors } from "@/services/doctor.service";
import { getSchedules } from "@/services/schedule.service";
import type { IDoctor } from "@/types/doctor.types";
import type { ISchedule } from "@/types/schedule.types";
import { useMutation, useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  RefreshCw,
  Search,
  Stethoscope,
} from "lucide-react";
import { useMemo, useState } from "react";

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

const getDate = (value: string | Date, pattern = "MMM d, yyyy") => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : format(date, pattern);
};

const getInitials = (name?: string) =>
  name
    ?.split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "DR";

const getAvailableSchedules = (
  schedules: ISchedule[],
  doctorId: string,
) => {
  const now = Date.now();
  return schedules
    .filter((schedule) => {
      const assignment = schedule.doctorSchedules?.find(
        (item) => item.doctorId === doctorId,
      );
      return (
        assignment &&
        assignment.isBooked !== true &&
        new Date(schedule.startDateTime).getTime() >= now
      );
    })
    .sort(
      (first, second) =>
        new Date(first.startDateTime).getTime() -
        new Date(second.startDateTime).getTime(),
    );
};

export default function BookAppointmentManagement() {
  const toast = useToastManager();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDoctorId, setSelectedDoctorId] = useState("");
  const [selectedScheduleId, setSelectedScheduleId] = useState("");

  const doctorsQuery = useQuery({
    queryKey: ["doctors", "booking"],
    queryFn: () => getDoctors("limit=100&sortBy=name&sortOrder=asc"),
  });
  const schedulesQuery = useQuery({
    queryKey: ["schedules", "booking"],
    queryFn: () =>
      getSchedules("limit=100&sortBy=startDateTime&sortOrder=asc"),
  });

  const doctors = doctorsQuery.data?.data ?? [];
  const schedules = schedulesQuery.data?.data ?? [];
  const filteredDoctors = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) {
      return doctors;
    }
    return doctors.filter((doctor) =>
      [
        doctor.name,
        doctor.email,
        doctor.designation,
        doctor.currentWorkingPlace,
        ...doctor.specialties.map((item) => item.specialty.title),
      ].some((value) => value?.toLowerCase().includes(term)),
    );
  }, [doctors, searchTerm]);

  const selectedDoctor = doctors.find(
    (doctor) => doctor.id === selectedDoctorId,
  );
  const availableSchedules = selectedDoctor
    ? getAvailableSchedules(schedules, selectedDoctor.id)
    : [];

  const bookingMutation = useMutation({
    mutationFn: bookAppointment,
    onSuccess: (response) => {
      const result = response.data;
      toast.add({
        title: "Appointment booked",
        description: result.paymentUrl
          ? "Redirecting to secure payment..."
          : "Your appointment was created successfully.",
        type: "success",
      });

      if (result.paymentUrl) {
        window.location.assign(result.paymentUrl);
        return;
      }
      window.location.assign("/dashboard/my-appointment");
    },
  });

  const handleBooking = async () => {
    if (!selectedDoctorId || !selectedScheduleId) {
      throw new Error("Select a doctor and available schedule.");
    }
    await bookingMutation.mutateAsync({
      doctorId: selectedDoctorId,
      scheduleId: selectedScheduleId,
    });
  };

  const isLoading =
    doctorsQuery.isLoading ||
    schedulesQuery.isLoading ||
    doctorsQuery.isFetching ||
    schedulesQuery.isFetching;
  const hasError = doctorsQuery.isError || schedulesQuery.isError;

  return (
    <section className="space-y-5">
      <header className="flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Patient dashboard
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">
            Book an appointment
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Choose a doctor, select an available schedule, and continue to
            payment.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          className=""
          disabled={isLoading}
          onClick={() => {
            void doctorsQuery.refetch();
            void schedulesQuery.refetch();
          }}
        >
          <RefreshCw aria-hidden="true" className="size-4" />
          Refresh
        </Button>
      </header>

      {hasError && (
        <p
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
        >
          Could not load booking data:{" "}
          {getErrorMessage(doctorsQuery.error ?? schedulesQuery.error)}
        </p>
      )}

      {bookingMutation.isError && (
        <p
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
        >
          Could not book appointment:{" "}
          {getErrorMessage(bookingMutation.error)}
        </p>
      )}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(22rem,.85fr)]">
        <div className="space-y-4">
          <div className="rounded-2xl border bg-card p-4 shadow-sm">
            <label className="block text-sm font-medium" htmlFor="doctor-search">
              Find a doctor
            </label>
            <div className="relative mt-2">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <input
                id="doctor-search"
                type="search"
                value={searchTerm}
                placeholder="Search name, specialty, or workplace..."
                className="h-11 w-full rounded-xl border border-input bg-background pl-10 pr-3 text-sm outline-none transition focus-visible:border-primary/50 focus-visible:ring-4 focus-visible:ring-primary/10"
                onChange={(event) => setSearchTerm(event.currentTarget.value)}
              />
            </div>
          </div>

          {isLoading ? (
            <div className="rounded-2xl border p-8 text-center text-sm text-muted-foreground">
              Loading doctors and schedules...
            </div>
          ) : filteredDoctors.length === 0 ? (
            <div className="rounded-2xl border p-8 text-center text-sm text-muted-foreground">
              No doctors found.
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {filteredDoctors.map((doctor) => {
                const isSelected = doctor.id === selectedDoctorId;
                const scheduleCount = getAvailableSchedules(
                  schedules,
                  doctor.id,
                ).length;
                return (
                  <button
                    key={doctor.id}
                    type="button"
                    className={`rounded-2xl border p-4 text-left shadow-sm transition hover:border-primary/50 hover:bg-muted/20 ${
                      isSelected
                        ? "border-primary bg-primary/5 ring-2 ring-primary/15"
                        : "bg-card"
                    }`}
                    onClick={() => {
                      setSelectedDoctorId(doctor.id);
                      setSelectedScheduleId("");
                    }}
                  >
                    <div className="flex items-start gap-3">
                      <Avatar className="size-12">
                        <AvatarImage
                          src={doctor.profilePhoto}
                          alt={doctor.name}
                        />
                        <AvatarFallback>
                          {getInitials(doctor.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-semibold">{doctor.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {doctor.designation || "Doctor"}
                            </p>
                          </div>
                          {isSelected && (
                            <CheckCircle2
                              aria-hidden="true"
                              className="size-5 text-primary"
                            />
                          )}
                        </div>
                        <p className="mt-2 text-xs text-muted-foreground">
                          {doctor.currentWorkingPlace || "No workplace"}
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <Badge variant="secondary">
                        ${doctor.appointmentFee.toFixed(2)}
                      </Badge>
                      <Badge variant="outline">
                        {scheduleCount} slot{scheduleCount === 1 ? "" : "s"}
                      </Badge>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <aside className="h-fit rounded-2xl border bg-card p-5 shadow-sm lg:sticky lg:top-5">
          <div className="flex items-center gap-2">
            <CalendarDays aria-hidden="true" className="size-5 text-primary" />
            <h2 className="text-lg font-semibold">Available schedules</h2>
          </div>

          {!selectedDoctor ? (
            <p className="mt-5 rounded-xl border border-dashed p-5 text-center text-sm text-muted-foreground">
              Select a doctor to view available appointments.
            </p>
          ) : availableSchedules.length === 0 ? (
            <p className="mt-5 rounded-xl border border-dashed p-5 text-center text-sm text-muted-foreground">
              This doctor has no available schedules.
            </p>
          ) : (
            <div className="mt-4 space-y-2">
              {availableSchedules.map((schedule) => {
                const isSelected = schedule.id === selectedScheduleId;
                return (
                  <button
                    key={schedule.id}
                    type="button"
                    className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${
                      isSelected
                        ? "border-primary bg-primary/5"
                        : "hover:bg-muted/30"
                    }`}
                    onClick={() => setSelectedScheduleId(schedule.id)}
                  >
                    <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Clock3 aria-hidden="true" className="size-4" />
                    </span>
                    <span>
                      <span className="block text-sm font-medium">
                        {getDate(schedule.startDateTime, "EEEE, MMM d")}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {getDate(schedule.startDateTime, "h:mm a")}
                        {" – "}
                        {getDate(schedule.endDateTime, "h:mm a")}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {selectedDoctor && (
            <div className="mt-5 rounded-xl border bg-muted/20 p-4">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Stethoscope aria-hidden="true" className="size-4 text-primary" />
                Booking summary
              </div>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Doctor</dt>
                  <dd className="font-medium">{selectedDoctor.name}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Fee</dt>
                  <dd className="font-medium">
                    ${selectedDoctor.appointmentFee.toFixed(2)}
                  </dd>
                </div>
              </dl>
            </div>
          )}

          <Button
            type="button"
            className="mt-5 w-full"
            disabled={
              bookingMutation.isPending ||
              !selectedDoctorId ||
              !selectedScheduleId
            }
            onClick={() => void handleBooking()}
          >
            {bookingMutation.isPending
              ? "Booking..."
              : "Book and continue to payment"}
          </Button>
        </aside>
      </div>
    </section>
  );
}
