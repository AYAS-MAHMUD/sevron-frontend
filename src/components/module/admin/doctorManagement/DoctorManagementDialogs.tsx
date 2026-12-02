"use client";

import { Button } from "@/components/ui/button";
import {
  Gender,
  type ICreateDoctorPayload,
  type IDoctor,
  type IUpdateDoctorPayload,
  type ISpecialty,
} from "@/types/doctor.types";
import { Dialog } from "@base-ui/react/dialog";
import { useEffect, useState, type FormEvent } from "react";

export type DoctorFormSubmission =
  | { mode: "create"; payload: ICreateDoctorPayload }
  | { mode: "edit"; doctorId: string; payload: IUpdateDoctorPayload };

interface DoctorFormDialogProps {
  mode: "create" | "edit";
  open: boolean;
  doctor?: IDoctor;
  specialties: ISpecialty[];
  isLoadingSpecialties: boolean;
  isSubmitting: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (submission: DoctorFormSubmission) => Promise<void>;
}

interface DoctorFormState {
  name: string;
  email: string;
  password: string;
  contactNumber: string;
  address: string;
  registrationNumber: string;
  experience: string;
  gender: Gender | "";
  appointmentFee: string;
  qualification: string;
  currentWorkingPlace: string;
  designation: string;
  specialties: string[];
}

const getDoctorFormState = (doctor?: IDoctor): DoctorFormState => ({
  name: doctor?.name ?? "",
  email: doctor?.email ?? "",
  password: "",
  contactNumber: doctor?.contactNumber ?? "",
  address: doctor?.address ?? "",
  registrationNumber: doctor?.registrationNumber ?? "",
  experience: doctor?.experience?.toString() ?? "",
  gender: doctor?.gender ?? Gender.MALE,
  appointmentFee: doctor?.appointmentFee?.toString() ?? "",
  qualification: doctor?.qualification ?? "",
  currentWorkingPlace: doctor?.currentWorkingPlace ?? "",
  designation: doctor?.designation ?? "",
  specialties: doctor?.specialties.map(({ specialtyId }) => specialtyId) ?? [],
});

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

export const DoctorFormDialog = ({
  mode,
  open,
  doctor,
  specialties,
  isLoadingSpecialties,
  isSubmitting,
  onOpenChange,
  onSubmit,
}: DoctorFormDialogProps) => {
  const [form, setForm] = useState(() => getDoctorFormState(doctor));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    setForm(getDoctorFormState(doctor));
    setError(null);
  }, [doctor, open]);

  const setField = <K extends keyof DoctorFormState>(
    key: K,
    value: DoctorFormState[K],
  ) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const appointmentFee = Number(form.appointmentFee);
    if (!Number.isFinite(appointmentFee) || appointmentFee < 0) {
      setError("Enter a valid, non-negative appointment fee.");
      return;
    }

    const experience = form.experience ? Number(form.experience) : undefined;
    if (experience !== undefined && (!Number.isFinite(experience) || experience < 0)) {
      setError("Experience must be a non-negative number.");
      return;
    }

    try {
      if (mode === "create") {
        if (form.gender !== Gender.MALE && form.gender !== Gender.FEMALE) {
          setError("Select a valid gender.");
          return;
        }

        await onSubmit({
          mode: "create",
          payload: {
            password: form.password,
            doctor: {
              name: form.name.trim(),
              email: form.email.trim(),
              contactNumber: form.contactNumber.trim(),
              address: form.address.trim() || undefined,
              registrationNumber: form.registrationNumber.trim(),
              experience,
              gender: form.gender,
              appointmentFee,
              qualification: form.qualification.trim(),
              currentWorkingPlace: form.currentWorkingPlace.trim(),
              designation: form.designation.trim(),
            },
            specialties: form.specialties,
          },
        });
        return;
      }

      if (!doctor) {
        setError("Select a doctor to edit.");
        return;
      }

      const currentSpecialtyIds = doctor.specialties.map(
        ({ specialtyId }) => specialtyId,
      );
      const specialtyChanges = [
        ...form.specialties
          .filter((specialtyId) => !currentSpecialtyIds.includes(specialtyId))
          .map((specialtyId) => ({ specialtyId })),
        ...currentSpecialtyIds
          .filter((specialtyId) => !form.specialties.includes(specialtyId))
          .map((specialtyId) => ({ specialtyId, shouldDelete: true })),
      ];

      await onSubmit({
        mode: "edit",
        doctorId: String(doctor.id),
        payload: {
          doctor: {
            name: form.name.trim(),
            contactNumber: form.contactNumber.trim(),
            address: form.address.trim() || undefined,
            registrationNumber: form.registrationNumber.trim(),
            experience,
            gender:
              form.gender === Gender.MALE || form.gender === Gender.FEMALE
                ? form.gender
                : undefined,
            appointmentFee,
            qualification: form.qualification.trim(),
            currentWorkingPlace: form.currentWorkingPlace.trim(),
            designation: form.designation.trim(),
          },
          ...(specialtyChanges.length ? { specialties: specialtyChanges } : {}),
        },
      });
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    }
  };

  const title = mode === "create" ? "Add doctor" : "Edit doctor";

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40" />
        <Dialog.Popup className="fixed inset-y-4 right-4 z-50 w-[min(42rem,calc(100vw-2rem))] overflow-y-auto rounded-xl border bg-background p-6 shadow-xl">
          <Dialog.Title className="text-xl font-semibold">{title}</Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-muted-foreground">
            {mode === "create"
              ? "Enter the doctor's information and account details."
              : "Update the doctor's information and specialties."}
          </Dialog.Description>

          <form className="mt-5 space-y-5" onSubmit={handleSubmit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1 text-sm">
                <span>Name</span>
                <input
                  required
                  className="h-9 w-full rounded-md border bg-background px-3"
                  value={form.name}
                  onChange={(event) => setField("name", event.currentTarget.value)}
                />
              </label>

              <label className="space-y-1 text-sm">
                <span>Email</span>
                <input
                  required
                  type="email"
                  readOnly={mode === "edit"}
                  className="h-9 w-full rounded-md border bg-background px-3 read-only:opacity-70"
                  value={form.email}
                  onChange={(event) => setField("email", event.currentTarget.value)}
                />
              </label>

              {mode === "create" && (
                <label className="space-y-1 text-sm">
                  <span>Password</span>
                  <input
                    required
                    type="password"
                    minLength={8}
                    className="h-9 w-full rounded-md border bg-background px-3"
                    value={form.password}
                    onChange={(event) => setField("password", event.currentTarget.value)}
                  />
                </label>
              )}

              <label className="space-y-1 text-sm">
                <span>Contact number</span>
                <input
                  required
                  className="h-9 w-full rounded-md border bg-background px-3"
                  value={form.contactNumber}
                  onChange={(event) => setField("contactNumber", event.currentTarget.value)}
                />
              </label>

              <label className="space-y-1 text-sm">
                <span>Registration number</span>
                <input
                  required
                  className="h-9 w-full rounded-md border bg-background px-3"
                  value={form.registrationNumber}
                  onChange={(event) => setField("registrationNumber", event.currentTarget.value)}
                />
              </label>

              <label className="space-y-1 text-sm">
                <span>Gender</span>
                <select
                  required
                  className="h-9 w-full rounded-md border bg-background px-3"
                  value={form.gender}
                  onChange={(event) => {
                    const value = event.currentTarget.value;
                    if (
                      value === Gender.MALE ||
                      value === Gender.FEMALE ||
                      value === Gender.OTHER
                    ) {
                      setField("gender", value);
                    }
                  }}
                >
                  <option value={Gender.MALE}>Male</option>
                  <option value={Gender.FEMALE}>Female</option>
                  {doctor?.gender === Gender.OTHER && (
                    <option value={Gender.OTHER}>Other</option>
                  )}
                </select>
              </label>

              <label className="space-y-1 text-sm">
                <span>Experience (years)</span>
                <input
                  type="number"
                  min="0"
                  step="1"
                  className="h-9 w-full rounded-md border bg-background px-3"
                  value={form.experience}
                  onChange={(event) => setField("experience", event.currentTarget.value)}
                />
              </label>

              <label className="space-y-1 text-sm">
                <span>Appointment fee</span>
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  className="h-9 w-full rounded-md border bg-background px-3"
                  value={form.appointmentFee}
                  onChange={(event) => setField("appointmentFee", event.currentTarget.value)}
                />
              </label>

              <label className="space-y-1 text-sm">
                <span>Qualification</span>
                <input
                  required
                  className="h-9 w-full rounded-md border bg-background px-3"
                  value={form.qualification}
                  onChange={(event) => setField("qualification", event.currentTarget.value)}
                />
              </label>

              <label className="space-y-1 text-sm">
                <span>Designation</span>
                <input
                  required
                  className="h-9 w-full rounded-md border bg-background px-3"
                  value={form.designation}
                  onChange={(event) => setField("designation", event.currentTarget.value)}
                />
              </label>

              <label className="space-y-1 text-sm">
                <span>Current workplace</span>
                <input
                  required
                  className="h-9 w-full rounded-md border bg-background px-3"
                  value={form.currentWorkingPlace}
                  onChange={(event) => setField("currentWorkingPlace", event.currentTarget.value)}
                />
              </label>

              <label className="space-y-1 text-sm sm:col-span-2">
                <span>Address</span>
                <textarea
                  className="min-h-20 w-full rounded-md border bg-background px-3 py-2"
                  value={form.address}
                  onChange={(event) => setField("address", event.currentTarget.value)}
                />
              </label>
            </div>

            <fieldset className="space-y-2">
              <legend className="text-sm font-medium">Specialties</legend>
              {isLoadingSpecialties ? (
                <p className="text-sm text-muted-foreground">Loading specialties...</p>
              ) : (
                <div className="flex flex-wrap gap-3">
                  {specialties.map((specialty) => (
                    <label
                      key={specialty.id}
                      className="flex items-center gap-2 text-sm"
                    >
                      <input
                        type="checkbox"
                        checked={form.specialties.includes(specialty.id)}
                        onChange={(event) => {
                          const nextSpecialties = event.currentTarget.checked
                            ? [...form.specialties, specialty.id]
                            : form.specialties.filter((id) => id !== specialty.id);
                          setField("specialties", nextSpecialties);
                        }}
                      />
                      {specialty.title}
                    </label>
                  ))}
                </div>
              )}
            </fieldset>

            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}

            <div className="flex justify-end gap-2 border-t pt-4">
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
                type="submit"
                className=""
                disabled={isSubmitting || isLoadingSpecialties}
              >
                {isSubmitting
                  ? "Saving..."
                  : mode === "create"
                    ? "Create doctor"
                    : "Save changes"}
              </Button>
            </div>
          </form>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

interface DoctorDeleteDialogProps {
  open: boolean;
  doctor: IDoctor | null;
  isSubmitting: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => Promise<void>;
}

export const DoctorDeleteDialog = ({
  open,
  doctor,
  isSubmitting,
  onOpenChange,
  onConfirm,
}: DoctorDeleteDialogProps) => {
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
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 z-50 w-[min(28rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-xl border bg-background p-6 shadow-xl">
          <Dialog.Title className="text-lg font-semibold">Delete doctor?</Dialog.Title>
          <Dialog.Description className="mt-2 text-sm text-muted-foreground">
            This will delete {doctor?.name ?? "this doctor"}. This action cannot be undone.
          </Dialog.Description>
          {error && (
            <p role="alert" className="mt-3 text-sm text-destructive">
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
              disabled={isSubmitting || !doctor}
              onClick={handleDelete}
            >
              {isSubmitting ? "Deleting..." : "Delete"}
            </Button>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export const DoctorViewDialog = ({
  open,
  doctor,
  onOpenChange,
}: {
  open: boolean;
  doctor: IDoctor | null;
  onOpenChange: (open: boolean) => void;
}) => (
  <Dialog.Root open={open} onOpenChange={onOpenChange}>
    <Dialog.Portal>
      <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40" />
      <Dialog.Popup className="fixed left-1/2 top-1/2 z-50 max-h-[85vh] w-[min(36rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl border bg-background p-6 shadow-xl">
        <Dialog.Title className="text-lg font-semibold">
          {doctor?.name ?? "Doctor profile"}
        </Dialog.Title>
        <Dialog.Description className="mt-1 text-sm text-muted-foreground">
          Doctor profile details
        </Dialog.Description>
        {doctor && (
          <dl className="mt-5 grid gap-3 sm:grid-cols-2">
            <div><dt className="text-xs text-muted-foreground">Email</dt><dd>{doctor.email}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Contact</dt><dd>{doctor.contactNumber || "N/A"}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Registration</dt><dd>{doctor.registrationNumber}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Gender</dt><dd>{doctor.gender.toLowerCase()}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Experience</dt><dd>{doctor.experience ?? 0} years</dd></div>
            <div><dt className="text-xs text-muted-foreground">Appointment fee</dt><dd>${doctor.appointmentFee.toFixed(2)}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Qualification</dt><dd>{doctor.qualification}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Designation</dt><dd>{doctor.designation}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Workplace</dt><dd>{doctor.currentWorkingPlace}</dd></div>
            <div><dt className="text-xs text-muted-foreground">Status</dt><dd>{doctor.user.status.toLowerCase()}</dd></div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-muted-foreground">Specialties</dt>
              <dd>
                {doctor.specialties.length
                  ? doctor.specialties.map(({ specialty, specialtyId }) => (
                    <span key={specialtyId} className="mr-2 inline-block">
                      {specialty.title}
                    </span>
                  ))
                  : "None"}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-muted-foreground">Address</dt>
              <dd>{doctor.address || "N/A"}</dd>
            </div>
          </dl>
        )}
        <div className="mt-6 flex justify-end">
          <Button
            type="button"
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
