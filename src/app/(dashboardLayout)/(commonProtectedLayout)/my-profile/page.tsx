import { getUserInfo } from "@/services/auth.service";
import type { IProfile } from "@/types/profile.types";
import { format } from "date-fns";
import {
  Activity,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Mail,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

const getDate = (value?: string | Date) => {
  if (!value) {
    return "—";
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : format(date, "MMM d, yyyy");
};

const getRoleLabel = (role: IProfile["role"]) =>
  role.toLowerCase().replace("_", " ");

const InfoItem = ({
  label,
  value,
}: {
  label: string;
  value?: string | number | null;
}) => (
  <div className="rounded-xl border bg-muted/20 p-3.5">
    <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
      {label}
    </dt>
    <dd className="mt-1.5 break-words text-sm font-medium">
      {value === undefined || value === null || value === ""
        ? "—"
        : String(value)}
    </dd>
  </div>
);

const StatCard = ({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: ReactNode;
}) => (
  <div className="rounded-xl border bg-card p-4 shadow-sm">
    <div className="flex items-center gap-3">
      <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
        {icon}
      </span>
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-2xl font-bold">{value}</p>
      </div>
    </div>
  </div>
);

const PatientProfile = ({ profile }: { profile: IProfile }) => {
  const patient = profile.patient;
  const health = patient?.patientHealthData;

  if (!patient) {
    return null;
  }

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Appointments"
          value={patient.appointments?.length ?? 0}
          icon={<CalendarDays aria-hidden="true" className="size-5" />}
        />
        <StatCard
          label="Prescriptions"
          value={patient.prescriptions?.length ?? 0}
          icon={<Activity aria-hidden="true" className="size-5" />}
        />
        <StatCard
          label="Medical reports"
          value={patient.medicalReports?.length ?? 0}
          icon={<BadgeCheck aria-hidden="true" className="size-5" />}
        />
        <StatCard
          label="Reviews"
          value={patient.reviews?.length ?? 0}
          icon={<CheckCircle2 aria-hidden="true" className="size-5" />}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border bg-card p-5 shadow-sm">
          <h2 className="font-semibold">Personal information</h2>
          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            <InfoItem label="Contact number" value={patient.contactNumber} />
            <InfoItem label="Address" value={patient.address} />
            <InfoItem label="Member since" value={getDate(patient.createdAt)} />
            <InfoItem label="Profile updated" value={getDate(patient.updatedAt)} />
          </dl>
        </section>

        <section className="rounded-2xl border bg-card p-5 shadow-sm">
          <h2 className="font-semibold">Health overview</h2>
          {health ? (
            <dl className="mt-4 grid gap-3 sm:grid-cols-2">
              <InfoItem label="Gender" value={health.gender} />
              <InfoItem
                label="Date of birth"
                value={getDate(health.dateOfBirth)}
              />
              <InfoItem label="Blood group" value={health.bloodGroup} />
              <InfoItem label="Height" value={health.height} />
              <InfoItem label="Weight" value={health.weight} />
              <InfoItem
                label="Marital status"
                value={health.maritalStatus}
              />
              <InfoItem
                label="Allergies"
                value={health.hasAllergies ? "Yes" : "No"}
              />
              <InfoItem
                label="Diabetes"
                value={health.hasDiabetes ? "Yes" : "No"}
              />
              <InfoItem
                label="Smoking"
                value={health.smokingStatus ? "Yes" : "No"}
              />
              <InfoItem
                label="Past surgeries"
                value={health.hasPastSurgeries ? "Yes" : "No"}
              />
            </dl>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">
              No health information has been added yet.
            </p>
          )}
        </section>
      </div>
    </>
  );
};

const DoctorProfile = ({ profile }: { profile: IProfile }) => {
  const doctor = profile.doctor;

  if (!doctor) {
    return null;
  }

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Appointments"
          value={doctor.appointments?.length ?? 0}
          icon={<CalendarDays aria-hidden="true" className="size-5" />}
        />
        <StatCard
          label="Prescriptions"
          value={doctor.prescriptions?.length ?? 0}
          icon={<Activity aria-hidden="true" className="size-5" />}
        />
        <StatCard
          label="Reviews"
          value={doctor.reviews?.length ?? 0}
          icon={<CheckCircle2 aria-hidden="true" className="size-5" />}
        />
        <StatCard
          label="Specialties"
          value={doctor.specialties?.length ?? 0}
          icon={<Stethoscope aria-hidden="true" className="size-5" />}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border bg-card p-5 shadow-sm">
          <h2 className="font-semibold">Professional information</h2>
          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            <InfoItem label="Registration number" value={doctor.registrationNumber} />
            <InfoItem label="Experience" value={doctor.experience ? `${doctor.experience} years` : "0 years"} />
            <InfoItem label="Gender" value={doctor.gender} />
            <InfoItem label="Appointment fee" value={doctor.appointmentFee !== undefined ? `${doctor.appointmentFee} BDT` : undefined} />
            <InfoItem label="Qualification" value={doctor.qualification} />
            <InfoItem label="Designation" value={doctor.designation} />
            <InfoItem label="Current workplace" value={doctor.currentWorkingPlace} />
            <InfoItem label="Average rating" value={doctor.averageRating?.toFixed(1)} />
          </dl>
        </section>

        <section className="rounded-2xl border bg-card p-5 shadow-sm">
          <h2 className="font-semibold">Contact and specialties</h2>
          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            <InfoItem label="Contact number" value={doctor.contactNumber} />
            <InfoItem label="Address" value={doctor.address} />
            <InfoItem label="Member since" value={getDate(doctor.createdAt)} />
            <InfoItem label="Profile updated" value={getDate(doctor.updatedAt)} />
          </dl>
          <div className="mt-4">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Specialties
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {doctor.specialties?.length ? (
                doctor.specialties.map((item, index) => (
                  <span
                    key={item.specialty?.id ?? index}
                    className="rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium text-primary"
                  >
                    {item.specialty?.title || "Specialty"}
                  </span>
                ))
              ) : (
                <span className="text-sm text-muted-foreground">
                  No specialties added.
                </span>
              )}
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

const AdminProfile = ({ profile }: { profile: IProfile }) => {
  const admin = profile.admin;

  if (!admin) {
    return null;
  }

  return (
    <section className="rounded-2xl border bg-card p-5 shadow-sm">
      <h2 className="font-semibold">Administrator information</h2>
      <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <InfoItem label="Contact number" value={admin.contactNumber} />
        <InfoItem label="Account role" value={profile.role} />
        <InfoItem label="Member since" value={getDate(admin.createdAt)} />
        <InfoItem label="Profile updated" value={getDate(admin.updatedAt)} />
      </dl>
      <div className="mt-4 rounded-xl border border-primary/15 bg-primary/5 p-4 text-sm text-muted-foreground">
        <ShieldCheck aria-hidden="true" className="mb-2 size-5 text-primary" />
        This account has administrator access to Sevron Healthcare.
      </div>
    </section>
  );
};

export default async function MyProfilePage() {
  const profile = await getUserInfo();

  if (!profile) {
    return (
      <section className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6">
        <h1 className="text-xl font-semibold">Profile unavailable</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          We could not load your profile. Please sign in again.
        </p>
      </section>
    );
  }

  const roleProfile =
    profile.patient ?? profile.doctor ?? profile.admin ?? null;
  const image = roleProfile?.profilePhoto || profile.image;
  const displayName = roleProfile?.name || profile.name;
  const displayEmail = roleProfile?.email || profile.email;

  return (
    <section className="space-y-5">
      <header className="overflow-hidden rounded-2xl border bg-card shadow-sm">
        <div className="h-24 bg-gradient-to-r from-primary/20 via-cyan-100 to-emerald-100" />
        <div className="px-5 pb-5 sm:px-6">
          <div className="-mt-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              {image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={image}
                  alt=""
                  className="size-20 rounded-2xl border-4 border-background bg-background object-cover shadow-sm"
                />
              ) : (
                <span className="flex size-20 items-center justify-center rounded-2xl border-4 border-background bg-primary text-2xl font-bold text-primary-foreground shadow-sm">
                  {displayName.charAt(0).toUpperCase()}
                </span>
              )}
              <div className="pb-1">
                <h1 className="text-2xl font-bold tracking-tight">
                  {displayName}
                </h1>
                <p className="mt-1 text-sm capitalize text-primary">
                  {getRoleLabel(profile.role)}
                </p>
              </div>
            </div>
            <Link
              href="/change-password"
              className="inline-flex h-9 items-center justify-center rounded-lg border border-border bg-background px-3 text-sm font-medium transition-colors hover:bg-muted"
            >
              Change password
            </Link>
          </div>
        </div>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <Mail aria-hidden="true" className="size-5 text-primary" />
          <p className="mt-3 text-xs text-muted-foreground">Email</p>
          <p className="mt-1 break-all text-sm font-medium">{displayEmail}</p>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <BadgeCheck aria-hidden="true" className="size-5 text-primary" />
          <p className="mt-3 text-xs text-muted-foreground">Email status</p>
          <p className="mt-1 text-sm font-medium">
            {profile.emailVerified ? "Verified" : "Pending verification"}
          </p>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <ShieldCheck aria-hidden="true" className="size-5 text-primary" />
          <p className="mt-3 text-xs text-muted-foreground">Account status</p>
          <p className="mt-1 text-sm font-medium">{profile.status}</p>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <Clock3 aria-hidden="true" className="size-5 text-primary" />
          <p className="mt-3 text-xs text-muted-foreground">Member since</p>
          <p className="mt-1 text-sm font-medium">{getDate(profile.createdAt)}</p>
        </div>
      </div>

      {profile.patient && <PatientProfile profile={profile} />}
      {profile.doctor && <DoctorProfile profile={profile} />}
      {profile.admin && <AdminProfile profile={profile} />}

      {!profile.patient && !profile.doctor && !profile.admin && (
        <section className="rounded-2xl border bg-card p-5 shadow-sm">
          <h2 className="font-semibold">Account information</h2>
          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            <InfoItem label="Role" value={profile.role} />
            <InfoItem label="Status" value={profile.status} />
            <InfoItem label="Email verified" value={profile.emailVerified ? "Yes" : "No"} />
            <InfoItem label="User ID" value={profile.id} />
          </dl>
        </section>
      )}
    </section>
  );
}