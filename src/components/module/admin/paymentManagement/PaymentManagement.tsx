"use client";

import DataTable from "@/components/shared/table/DataTable";
import type {
  DataTableFilterConfig,
  DataTableFilterValue,
  DataTableFilterValues,
} from "@/components/shared/table/DataTableFilters";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getAllPayments } from "@/services/payment.service";
import type { IPayment } from "@/types/payment.types";
import { Dialog } from "@base-ui/react/dialog";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  CircleDollarSign,
  Download,
  RefreshCw,
  ReceiptText,
  UserRound,
  Stethoscope,
} from "lucide-react";
import { useMemo, useState } from "react";
import { paymentColumns } from "./paymentColumns";

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

const getDate = (value?: string | Date, pattern = "MMM d, yyyy") => {
  if (!value) {
    return "—";
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : format(date, pattern);
};

function PaymentViewDialog({
  open,
  payment,
  onOpenChange,
}: {
  open: boolean;
  payment: IPayment | null;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-sm" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[min(38rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border bg-background p-6 shadow-2xl">
          <Dialog.Title className="text-xl font-semibold">
            Payment details
          </Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-muted-foreground">
            Transaction, appointment, patient, and doctor information.
          </Dialog.Description>

          {payment && (
            <div className="mt-6 space-y-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border bg-muted/20 p-4">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <UserRound aria-hidden="true" className="size-4 text-primary" />
                    Patient
                  </div>
                  <p className="mt-3 font-medium">
                    {payment.appointment.patient.name}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {payment.appointment.patient.email}
                  </p>
                </div>
                <div className="rounded-xl border bg-muted/20 p-4">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <Stethoscope aria-hidden="true" className="size-4 text-primary" />
                    Doctor
                  </div>
                  <p className="mt-3 font-medium">
                    {payment.appointment.doctor.name}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {payment.appointment.doctor.designation || "Doctor"}
                  </p>
                </div>
              </div>

              <dl className="grid gap-3 rounded-xl border p-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-muted-foreground">Amount</dt>
                  <dd className="mt-1 text-lg font-semibold">
                    {payment.amount.toLocaleString()} BDT
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Status</dt>
                  <dd className="mt-1">
                    <Badge variant="outline">{payment.status}</Badge>
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-muted-foreground">Transaction ID</dt>
                  <dd className="mt-1 break-all font-medium">
                    {payment.transactionId}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Appointment date</dt>
                  <dd className="mt-1 font-medium">
                    {getDate(payment.appointment.schedule.startDateTime)}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Appointment time</dt>
                  <dd className="mt-1 font-medium">
                    {getDate(
                      payment.appointment.schedule.startDateTime,
                      "h:mm a",
                    )}
                    {" – "}
                    {getDate(
                      payment.appointment.schedule.endDateTime,
                      "h:mm a",
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Payment created</dt>
                  <dd className="mt-1 font-medium">
                    {getDate(payment.createdAt)}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Appointment status</dt>
                  <dd className="mt-1 font-medium">
                    {payment.appointment.status ?? "SCHEDULED"}
                  </dd>
                </div>
              </dl>

              {payment.invoiceUrl && (
                <a
                  href={payment.invoiceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm font-medium text-primary transition-colors hover:bg-primary/10"
                >
                  <span className="flex items-center gap-2">
                    <ReceiptText aria-hidden="true" className="size-4" />
                    Download invoice
                  </span>
                  <Download aria-hidden="true" className="size-4" />
                </a>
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

export default function PaymentManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedPayment, setSelectedPayment] = useState<IPayment | null>(
    null,
  );
  const [viewOpen, setViewOpen] = useState(false);

  const paymentsQuery = useQuery({
    queryKey: ["payments", "all"],
    queryFn: getAllPayments,
  });

  const payments = paymentsQuery.data?.data ?? [];
  const filteredPayments = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return payments.filter((payment) => {
      const matchesTerm =
        !term ||
        [
          payment.appointment.patient.name,
          payment.appointment.patient.email,
          payment.appointment.doctor.name,
          payment.appointment.doctor.email,
          payment.transactionId,
          payment.status,
        ].some((value) => value.toLowerCase().includes(term));
      const matchesStatus =
        !statusFilter || payment.status === statusFilter;
      return matchesTerm && matchesStatus;
    });
  }, [payments, searchTerm, statusFilter]);

  const paidPayments = payments.filter(
    (payment) => payment.status === "PAID",
  );
  const unpaidPayments = payments.filter(
    (payment) => payment.status === "UNPAID",
  );
  const failedPayments = payments.filter(
    (payment) => payment.status === "FAILED",
  );
  const paidAmount = paidPayments.reduce(
    (total, payment) => total + payment.amount,
    0,
  );

  const filterConfigs = useMemo<DataTableFilterConfig[]>(
    () => [
      {
        id: "status",
        label: "Payment status",
        type: "single-select",
        options: [
          { label: "Paid", value: "PAID" },
          { label: "Unpaid", value: "UNPAID" },
          { label: "Failed", value: "FAILED" },
        ],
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
      onView: (payment: IPayment) => {
        setSelectedPayment(payment);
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
            Admin dashboard
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">
            Payment management
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Review payment transactions, status, and generated invoices.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          className=""
          disabled={paymentsQuery.isFetching}
          onClick={() => void paymentsQuery.refetch()}
        >
          <RefreshCw aria-hidden="true" className="size-4" />
          Refresh
        </Button>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <CircleDollarSign aria-hidden="true" className="size-5" />
            </span>
            <div>
              <p className="text-sm text-muted-foreground">Collected</p>
              <p className="text-2xl font-bold">
                {paidAmount.toLocaleString()} BDT
              </p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <p className="text-sm text-muted-foreground">Paid payments</p>
          <p className="mt-1 text-2xl font-bold">{paidPayments.length}</p>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <p className="text-sm text-muted-foreground">Unpaid payments</p>
          <p className="mt-1 text-2xl font-bold">{unpaidPayments.length}</p>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <p className="text-sm text-muted-foreground">Failed payments</p>
          <p className="mt-1 text-2xl font-bold">{failedPayments.length}</p>
        </div>
      </div>

      {paymentsQuery.isError && (
        <p
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
        >
          Could not load payments: {getErrorMessage(paymentsQuery.error)}
        </p>
      )}

      <DataTable
        data={filteredPayments}
        columns={paymentColumns}
        actions={actions}
        isLoading={paymentsQuery.isLoading || paymentsQuery.isFetching}
        emptyMessage="No payments found."
        search={{
          label: "Find a payment",
          initialValue: searchTerm,
          placeholder: "Search patient, doctor, transaction, status...",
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

      <PaymentViewDialog
        open={viewOpen}
        payment={selectedPayment}
        onOpenChange={(open) => {
          setViewOpen(open);
          if (!open) {
            setSelectedPayment(null);
          }
        }}
      />
    </section>
  );
}
