"use client";

import DataTable from "@/components/shared/table/DataTable";
import { Button } from "@/components/ui/button";
import { getMyPrescriptions } from "@/services/prescription.service";
import type { IPrescription } from "@/types/prescription.types";
import { Dialog } from "@base-ui/react/dialog";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  CalendarDays,
  FileText,
  RefreshCw,
  Stethoscope,
} from "lucide-react";
import { useMemo, useState } from "react";
import { patientPrescriptionColumns } from "./patientPrescriptionColumns";

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

const getDate = (value?: string | Date | null, pattern = "MMM d, yyyy") => {
  if (!value) {
    return "—";
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : format(date, pattern);
};

function PrescriptionDetailsDialog({
  open,
  prescription,
  onOpenChange,
}: {
  open: boolean;
  prescription: IPrescription | null;
  onOpenChange: (open: boolean) => void;
}) {
  const doctor =
    prescription?.doctor ?? prescription?.appointment?.doctor;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-sm" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[min(38rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border bg-background p-6 shadow-2xl">
          <Dialog.Title className="text-xl font-semibold">
            Prescription details
          </Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-muted-foreground">
            Review your doctor's instructions and follow-up information.
          </Dialog.Description>

          {prescription && (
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
                    {doctor?.name || "Unknown doctor"}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {doctor?.designation || doctor?.email || "No designation"}
                  </p>
                </div>
                <div className="rounded-xl border bg-muted/20 p-4">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <CalendarDays
                      aria-hidden="true"
                      className="size-4 text-primary"
                    />
                    Appointment
                  </div>
                  <p className="mt-3 font-medium">
                    {getDate(
                      prescription.appointment?.schedule?.startDateTime,
                      "EEEE, MMM d, yyyy",
                    )}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {getDate(
                      prescription.appointment?.schedule?.startDateTime,
                      "h:mm a",
                    )}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border p-4">
                <p className="text-sm font-medium">Instructions</p>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
                  {prescription.instructions}
                </p>
              </div>

              <dl className="grid gap-3 rounded-xl border p-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-muted-foreground">Issued on</dt>
                  <dd className="mt-1 font-medium">
                    {getDate(prescription.createdAt)}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Follow-up date</dt>
                  <dd className="mt-1 font-medium">
                    {getDate(prescription.followUpDate)}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-muted-foreground">Prescription ID</dt>
                  <dd className="mt-1 break-all font-medium">
                    {prescription.id}
                  </dd>
                </div>
              </dl>

              {prescription.pdfUrl && (
                <Button asChild className="w-full">
                  <a
                    href={prescription.pdfUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <FileText aria-hidden="true" className="size-4" />
                    Open prescription PDF
                  </a>
                </Button>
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

export default function PatientPrescriptionManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPrescription, setSelectedPrescription] =
    useState<IPrescription | null>(null);
  const [viewOpen, setViewOpen] = useState(false);

  const prescriptionsQuery = useQuery({
    queryKey: ["prescriptions", "mine"],
    queryFn: getMyPrescriptions,
  });

  const prescriptions = prescriptionsQuery.data?.data ?? [];
  const filteredPrescriptions = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) {
      return prescriptions;
    }
    return prescriptions.filter((prescription) =>
      [
        prescription.doctor?.name,
        prescription.doctor?.email,
        prescription.doctor?.designation,
        prescription.appointment?.doctor?.name,
        prescription.appointment?.doctor?.email,
        prescription.appointment?.doctor?.designation,
        prescription.instructions,
      ].some((value) => value?.toLowerCase().includes(term)),
    );
  }, [prescriptions, searchTerm]);

  const followUpCount = prescriptions.filter(
    (prescription) => prescription.followUpDate,
  ).length;
  const pdfCount = prescriptions.filter(
    (prescription) => prescription.pdfUrl,
  ).length;

  const actions = useMemo(
    () => ({
      onView: (prescription: IPrescription) => {
        setSelectedPrescription(prescription);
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
            My prescriptions
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Review your doctor's instructions and prescription PDFs.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          className=""
          disabled={prescriptionsQuery.isFetching}
          onClick={() => void prescriptionsQuery.refetch()}
        >
          <RefreshCw aria-hidden="true" className="size-4" />
          Refresh
        </Button>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <p className="text-sm text-muted-foreground">Prescriptions</p>
          <p className="mt-1 text-2xl font-bold">{prescriptions.length}</p>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <p className="text-sm text-muted-foreground">Follow-ups</p>
          <p className="mt-1 text-2xl font-bold">{followUpCount}</p>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <p className="text-sm text-muted-foreground">PDFs available</p>
          <p className="mt-1 text-2xl font-bold">{pdfCount}</p>
        </div>
      </div>

      {prescriptionsQuery.isError && (
        <p
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
        >
          Could not load prescriptions:{" "}
          {getErrorMessage(prescriptionsQuery.error)}
        </p>
      )}

      <DataTable
        data={filteredPrescriptions}
        columns={patientPrescriptionColumns}
        actions={actions}
        isLoading={
          prescriptionsQuery.isLoading || prescriptionsQuery.isFetching
        }
        emptyMessage="No prescriptions found."
        search={{
          label: "Find a prescription",
          initialValue: searchTerm,
          placeholder: "Search doctor or instructions...",
          debounceMs: 400,
          onDebouncedChange: setSearchTerm,
        }}
      />

      <PrescriptionDetailsDialog
        open={viewOpen}
        prescription={selectedPrescription}
        onOpenChange={(open) => {
          setViewOpen(open);
          if (!open) {
            setSelectedPrescription(null);
          }
        }}
      />
    </section>
  );
}
