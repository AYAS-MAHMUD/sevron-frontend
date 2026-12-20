import { getUserInfo } from "@/services/auth.service";
import { getMyAppointments } from "@/services/appointment.service";
import { getMyPrescriptions } from "@/services/prescription.service";
import type { IAppointment } from "@/types/appointment";
import type { IPrescription } from "@/types/prescription.types";
import { format } from "date-fns";
import {
  CalendarDays,
  ClipboardList,
  FileText,
  Stethoscope,
  UserRound,
} from "lucide-react";
import Link from "next/link";

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

const getDate = (value?: string | Date, pattern = "MMM d, yyyy") => {
  if (!value) {
    return "—";
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : format(date, pattern);
};

const PatientDashboardPage = async () => {
  const [profileResult, appointmentsResult, prescriptionsResult] =
    await Promise.allSettled([
      getUserInfo(),
      getMyAppointments(),
      getMyPrescriptions(),
    ]);

  const profile =
    profileResult.status === "fulfilled" ? profileResult.value : null;
  const appointments =
    appointmentsResult.status === "fulfilled"
      ? appointmentsResult.value.data
      : [];
  const prescriptions =
    prescriptionsResult.status === "fulfilled"
      ? prescriptionsResult.value.data
      : [];

  const appointmentError =
    appointmentsResult.status === "rejected"
      ? getErrorMessage(appointmentsResult.reason)
      : null;
  const prescriptionError =
    prescriptionsResult.status === "rejected"
      ? getErrorMessage(prescriptionsResult.reason)
      : null;

  const now = Date.now();
  const upcomingAppointments = appointments
    .filter((appointment) => {
      const startDate = appointment.schedule?.startDateTime;
      return (
        appointment.status !== "CANCELED" &&
        appointment.status !== "COMPLETED" &&
        (!startDate || new Date(startDate).getTime() >= now)
      );
    })
    .sort((first, second) => {
      const firstDate = first.schedule?.startDateTime;
      const secondDate = second.schedule?.startDateTime;
      return (
        (firstDate ? new Date(firstDate).getTime() : 0) -
        (secondDate ? new Date(secondDate).getTime() : 0)
      );
    });

  const nextAppointment = upcomingAppointments[0];
  const recentPrescriptions = [...prescriptions]
    .sort((first, second) => {
      const firstDate = first.createdAt;
      const secondDate = second.createdAt;
      return (
        (secondDate ? new Date(secondDate).getTime() : 0) -
        (firstDate ? new Date(firstDate).getTime() : 0)
      );
    })
    .slice(0, 3);

  const completedCount = appointments.filter(
    (appointment) => appointment.status === "COMPLETED",
  ).length;
  const scheduledCount = appointments.filter(
    (appointment) =>
      !appointment.status || appointment.status === "SCHEDULED",
  ).length;

  const patientName = profile?.patient?.name ?? profile?.name ?? "Patient";

  return (
    <section className="space-y-5">
      <header className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          Patient dashboard
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">
          Welcome back, {patientName}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage appointments, prescriptions, and your healthcare information.
        </p>
      </header>

      {(appointmentError || prescriptionError) && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
        >
          {appointmentError && (
            <p>Could not load appointments: {appointmentError}</p>
          )}
          {prescriptionError && (
            <p>Could not load prescriptions: {prescriptionError}</p>
          )}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Appointments"
          value={appointments.length}
          description={`${scheduledCount} scheduled`}
          icon={<CalendarDays aria-hidden="true" className="size-5" />}
        />
        <SummaryCard
          title="Completed"
          value={completedCount}
          description="Appointments finished"
          icon={<ClipboardList aria-hidden="true" className="size-5" />}
        />
        <SummaryCard
          title="Prescriptions"
          value={prescriptions.length}
          description="Issued by your doctors"
          icon={<FileText aria-hidden="true" className="size-5" />}
        />
        <SummaryCard
          title="Upcoming"
          value={upcomingAppointments.length}
          description="Appointments to attend"
          icon={<Stethoscope aria-hidden="true" className="size-5" />}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,.8fr)]">
        <div className="rounded-2xl border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">Next appointment</h2>
              <p className="text-sm text-muted-foreground">
                Your closest upcoming visit.
              </p>
            </div>
            <Link
              href="/dashboard/my-appointment"
              className="text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              View all
            </Link>
          </div>

          {nextAppointment ? (
            <NextAppointment appointment={nextAppointment} />
          ) : (
            <EmptyState
              title="No upcoming appointment"
              description="Book a visit with a doctor to see it here."
              href="/dashboard/book-appointment"
              linkLabel="Book appointment"
            />
          )}
        </div>

        <div className="rounded-2xl border bg-card p-5 shadow-sm">
          <h2 className="text-lg font-semibold">Quick actions</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Jump to the most-used patient services.
          </p>
          <div className="mt-4 grid gap-2">
            <QuickLink
              href="/dashboard/book-appointment"
              label="Book an appointment"
              description="Find a doctor and choose a schedule"
              icon={<CalendarDays aria-hidden="true" className="size-4" />}
            />
            <QuickLink
              href="/dashboard/my-appointment"
              label="My appointments"
              description="Review schedules and payment details"
              icon={<ClipboardList aria-hidden="true" className="size-4" />}
            />
            <QuickLink
              href="/dashboard/my-prescription"
              label="My prescriptions"
              description="Read instructions and open PDFs"
              icon={<FileText aria-hidden="true" className="size-4" />}
            />
            <QuickLink
              href="/my-profile"
              label="My profile"
              description="Update personal and health details"
              icon={<UserRound aria-hidden="true" className="size-4" />}
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border bg-card p-5 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Recent prescriptions</h2>
            <p className="text-sm text-muted-foreground">
              Your latest instructions from doctors.
            </p>
          </div>
          <Link
            href="/dashboard/my-prescription"
            className="text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            View all
          </Link>
        </div>

        {recentPrescriptions.length > 0 ? (
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {recentPrescriptions.map((prescription) => (
              <PrescriptionCard
                key={prescription.id}
                prescription={prescription}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No prescriptions yet"
            description="Prescriptions issued by your doctors will appear here."
            href="/dashboard/my-appointment"
            linkLabel="View appointments"
          />
        )}
      </div>
    </section>
  );
};

function SummaryCard({
  title,
  value,
  description,
  icon,
}: {
  title: string;
  value: number;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border bg-card p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="mt-1 text-2xl font-bold">{value}</p>
        </div>
        <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          {icon}
        </span>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">{description}</p>
    </div>
  );
}

function NextAppointment({ appointment }: { appointment: IAppointment }) {
  return (
    <div className="mt-5 rounded-xl border bg-muted/20 p-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {appointment.status ?? "SCHEDULED"}
          </p>
          <h3 className="mt-1 text-lg font-semibold">
            {appointment.doctor?.name || "Unknown doctor"}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {appointment.doctor?.designation ||
              appointment.doctor?.email ||
              "Doctor"}
          </p>
        </div>
        <div className="rounded-xl border bg-background p-3 text-sm">
          <p className="font-medium">
            {getDate(
              appointment.schedule?.startDateTime,
              "EEEE, MMM d, yyyy",
            )}
          </p>
          <p className="mt-1 text-muted-foreground">
            {getDate(appointment.schedule?.startDateTime, "h:mm a")}
            {" – "}
            {getDate(appointment.schedule?.endDateTime, "h:mm a")}
          </p>
        </div>
      </div>
    </div>
  );
}

function PrescriptionCard({
  prescription,
}: {
  prescription: IPrescription;
}) {
  const doctor =
    prescription.doctor ?? prescription.appointment?.doctor;
  return (
    <article className="rounded-xl border p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-medium">{doctor?.name || "Unknown doctor"}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Issued {getDate(prescription.createdAt)}
          </p>
        </div>
        <FileText aria-hidden="true" className="size-5 text-primary" />
      </div>
      <p className="mt-3 line-clamp-3 text-sm text-muted-foreground">
        {prescription.instructions}
      </p>
      {prescription.followUpDate && (
        <p className="mt-3 text-xs font-medium">
          Follow-up: {getDate(prescription.followUpDate)}
        </p>
      )}
    </article>
  );
}

function QuickLink({
  href,
  label,
  description,
  icon,
}: {
  href: string;
  label: string;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-xl border p-3 transition hover:bg-muted/30"
    >
      <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
        {icon}
      </span>
      <span>
        <span className="block text-sm font-medium">{label}</span>
        <span className="block text-xs text-muted-foreground">
          {description}
        </span>
      </span>
    </Link>
  );
}

function EmptyState({
  title,
  description,
  href,
  linkLabel,
}: {
  title: string;
  description: string;
  href: string;
  linkLabel: string;
}) {
  return (
    <div className="mt-5 rounded-xl border border-dashed p-6 text-center">
      <p className="font-medium">{title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      <Link
        href={href}
        className="mt-3 inline-block text-sm font-medium text-primary underline-offset-4 hover:underline"
      >
        {linkLabel}
      </Link>
    </div>
  );
}

export default PatientDashboardPage;