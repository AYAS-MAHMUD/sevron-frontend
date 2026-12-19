import { getAllSpecialties } from "@/services/doctor.service";
import type { ISpecialty } from "@/types/doctor.types";
import { Stethoscope } from "lucide-react";

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

const DoctorsDashboard = async () => {
  let specialties: ISpecialty[] = [];
  let loadError: string | null = null;

  try {
    const response = await getAllSpecialties();
    specialties = response.data;
  } catch (error) {
    loadError = getErrorMessage(error);
  }

  return (
    <section className="space-y-5">
      <header className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          Doctor dashboard
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">
          Available specialties
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Browse the specialties currently available in Sevron Healthcare.
        </p>
      </header>

      {loadError && (
        <p
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
        >
          Could not load specialties: {loadError}
        </p>
      )}

      {!loadError && specialties.length === 0 && (
        <div className="rounded-2xl border border-dashed p-10 text-center">
          <Stethoscope
            aria-hidden="true"
            className="mx-auto size-8 text-muted-foreground"
          />
          <p className="mt-3 font-medium">No specialties available yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            The admin has not added any specialties.
          </p>
        </div>
      )}

      {specialties.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {specialties.map((specialty) => (
            <article
              key={specialty.id}
              className="rounded-2xl border bg-card p-5 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex items-start gap-4">
                {specialty.icon ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={specialty.icon}
                    alt=""
                    className="size-12 rounded-xl border object-cover"
                  />
                ) : (
                  <span className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Stethoscope aria-hidden="true" className="size-6" />
                  </span>
                )}
                <div className="min-w-0">
                  <h2 className="font-semibold">{specialty.title}</h2>
                  <p className="mt-1 line-clamp-3 text-sm text-muted-foreground">
                    {specialty.description || "No description provided."}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export default DoctorsDashboard;