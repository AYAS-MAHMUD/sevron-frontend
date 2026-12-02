"use client";

import DataTable from "@/components/shared/table/DataTable";
import { Button } from "@/components/ui/button";
import {
  createSchedules,
  deleteSchedule,
  getScheduleById,
  getSchedules,
  updateSchedule,
} from "@/services/schedule.service";
import type { PaginationMeta } from "@/types/api.types";
import type {
  ICreateSchedulePayload,
  ISchedule,
  IUpdateSchedulePayload,
} from "@/types/schedule.types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { PaginationState, SortingState } from "@tanstack/react-table";
import { Dialog } from "@base-ui/react/dialog";
import { useToastManager } from "@/components/ui/toast";
import { format } from "date-fns";
import { CalendarDays, Clock3, Plus, RefreshCw } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { scheduleColumns } from "./scheduleColumns";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;

type ActiveDialog = "create" | "edit" | "view" | "delete" | null;
type ScheduleFormState = {
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
};

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

const readPositiveInteger = (value: string | null, fallback: number) => {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
};

const getDateFieldValue = (value: string | Date) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : format(date, "yyyy-MM-dd");
};

const getTimeFieldValue = (value: string | Date) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : format(date, "HH:mm");
};

const getScheduleFormState = (schedule?: ISchedule): ScheduleFormState => ({
  startDate: schedule ? getDateFieldValue(schedule.startDateTime) : "",
  endDate: schedule ? getDateFieldValue(schedule.endDateTime) : "",
  startTime: schedule ? getTimeFieldValue(schedule.startDateTime) : "",
  endTime: schedule ? getTimeFieldValue(schedule.endDateTime) : "",
});

function ScheduleFormDialog({
  mode,
  schedule,
  open,
  isSubmitting,
  onOpenChange,
  onSubmit,
}: {
  mode: "create" | "edit";
  schedule: ISchedule | null;
  open: boolean;
  isSubmitting: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (payload: ScheduleFormState) => Promise<void>;
}) {
  const [form, setForm] = useState<ScheduleFormState>(() => getScheduleFormState(schedule ?? undefined));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setForm(getScheduleFormState(schedule ?? undefined));
      setError(null);
    }
  }, [open, schedule]);

  const setField = (field: keyof ScheduleFormState, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (form.endDate < form.startDate) {
      setError("End date must be on or after the start date.");
      return;
    }
    if (form.endTime <= form.startTime) {
      setError("End time must be later than start time.");
      return;
    }

    try {
      await onSubmit(form);
    } catch (submitError) {
      setError(getErrorMessage(submitError));
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[min(34rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl border bg-background p-6 shadow-xl">
          <Dialog.Title className="text-xl font-semibold">
            {mode === "create" ? "Create schedules" : "Edit schedule"}
          </Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-muted-foreground">
            {mode === "create"
              ? "Generate 30-minute schedule slots for the selected dates and time range."
              : "Update the date and time for this schedule slot."}
          </Dialog.Description>

          <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1.5 text-sm">
                <span className="font-medium">Start date</span>
                <input
                  required
                  type="date"
                  className="h-10 w-full rounded-md border bg-background px-3"
                  value={form.startDate}
                  onChange={(event) => setField("startDate", event.currentTarget.value)}
                />
              </label>
              <label className="space-y-1.5 text-sm">
                <span className="font-medium">End date</span>
                <input
                  required
                  type="date"
                  min={form.startDate || undefined}
                  className="h-10 w-full rounded-md border bg-background px-3"
                  value={form.endDate}
                  onChange={(event) => setField("endDate", event.currentTarget.value)}
                />
              </label>
              <label className="space-y-1.5 text-sm">
                <span className="font-medium">Start time</span>
                <input
                  required
                  type="time"
                  className="h-10 w-full rounded-md border bg-background px-3"
                  value={form.startTime}
                  onChange={(event) => setField("startTime", event.currentTarget.value)}
                />
              </label>
              <label className="space-y-1.5 text-sm">
                <span className="font-medium">End time</span>
                <input
                  required
                  type="time"
                  className="h-10 w-full rounded-md border bg-background px-3"
                  value={form.endTime}
                  onChange={(event) => setField("endTime", event.currentTarget.value)}
                />
              </label>
            </div>

            {mode === "create" && (
              <p className="rounded-lg bg-muted/50 p-3 text-xs leading-5 text-muted-foreground">
                Schedules are generated in 30-minute intervals. Existing duplicate slots are skipped by the API.
              </p>
            )}
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

            <div className="flex justify-end gap-2 border-t pt-4">
              <Button type="button" variant="outline" className="" disabled={isSubmitting} onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" className="" disabled={isSubmitting}>
                {isSubmitting ? "Saving..." : mode === "create" ? "Create schedules" : "Save changes"}
              </Button>
            </div>
          </form>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function ScheduleViewDialog({
  scheduleId,
  open,
  onOpenChange,
}: {
  scheduleId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const scheduleQuery = useQuery({
    queryKey: ["schedule", scheduleId],
    queryFn: () => {
      if (!scheduleId) throw new Error("Select a schedule to view.");
      return getScheduleById(scheduleId);
    },
    enabled: open && Boolean(scheduleId),
  });
  const schedule = scheduleQuery.data?.data;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/40" />
        <Dialog.Popup className="fixed left-1/2 top-1/2 z-50 max-h-[85vh] w-[min(38rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl border bg-background p-6 shadow-xl">
          <Dialog.Title className="text-xl font-semibold">Schedule details</Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-muted-foreground">
            Time slot, assigned doctors, and appointment status.
          </Dialog.Description>

          {scheduleQuery.isLoading && <p className="mt-6 text-sm text-muted-foreground">Loading schedule...</p>}
          {scheduleQuery.isError && (
            <p role="alert" className="mt-6 text-sm text-destructive">
              Could not load schedule: {getErrorMessage(scheduleQuery.error)}
            </p>
          )}
          {schedule && (
            <div className="mt-6 space-y-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border p-4">
                  <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground"><CalendarDays className="size-4" /> Starts</p>
                  <p className="mt-2 font-semibold">{format(new Date(schedule.startDateTime), "PPP")}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{format(new Date(schedule.startDateTime), "p")}</p>
                </div>
                <div className="rounded-lg border p-4">
                  <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground"><Clock3 className="size-4" /> Ends</p>
                  <p className="mt-2 font-semibold">{format(new Date(schedule.endDateTime), "PPP")}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{format(new Date(schedule.endDateTime), "p")}</p>
                </div>
              </div>
              <div>
                <h3 className="text-sm font-semibold">Doctor assignments</h3>
                {(schedule.doctorSchedules?.length ?? 0) > 0 ? (
                  <ul className="mt-2 divide-y rounded-lg border">
                    {schedule.doctorSchedules?.map((assignment) => (
                      <li key={assignment.doctorId} className="flex items-center justify-between gap-3 p-3 text-sm">
                        <span>{assignment.doctor?.name ?? assignment.doctorId}</span>
                        <span className={assignment.isBooked ? "text-emerald-700" : "text-muted-foreground"}>
                          {assignment.isBooked ? "Booked" : "Available"}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm text-muted-foreground">No doctors assigned.</p>
                )}
              </div>
              <p className="text-sm text-muted-foreground">
                Appointments: {schedule.appointments?.length ?? 0}
              </p>
            </div>
          )}

          <div className="mt-6 flex justify-end border-t pt-4">
            <Button type="button" className="" onClick={() => onOpenChange(false)}>Close</Button>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function ScheduleDeleteDialog({
  schedule,
  open,
  isSubmitting,
  onOpenChange,
  onConfirm,
}: {
  schedule: ISchedule | null;
  open: boolean;
  isSubmitting: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => Promise<void>;
}) {
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) setError(null);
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
          <Dialog.Title className="text-lg font-semibold">Delete schedule?</Dialog.Title>
          <Dialog.Description className="mt-2 text-sm text-muted-foreground">
            This will permanently delete the selected schedule slot. This action cannot be undone.
          </Dialog.Description>
          {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
          <div className="mt-6 flex justify-end gap-2">
            <Button type="button" variant="outline" className="" disabled={isSubmitting} onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="button" variant="destructive" className="" disabled={isSubmitting || !schedule} onClick={handleDelete}>
              {isSubmitting ? "Deleting..." : "Delete"}
            </Button>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export default function ScheduleManagement({
  initialQueryString,
}: {
  initialQueryString: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchParamsString = searchParams.toString();
  const queryClient = useQueryClient();
  const toast = useToastManager();
  const [queryString, setQueryString] = useState(initialQueryString);
  const [activeDialog, setActiveDialog] = useState<ActiveDialog>(null);
  const [selectedSchedule, setSelectedSchedule] = useState<ISchedule | null>(null);

  useEffect(() => {
    if (new URLSearchParams(initialQueryString).toString() !== searchParamsString) {
      setQueryString(searchParamsString);
    }
  }, [initialQueryString, searchParamsString]);

  const currentParams = useMemo(() => new URLSearchParams(searchParamsString), [searchParamsString]);
  const updateParams = useCallback((updates: Record<string, string | null>, resetPage = true) => {
    const params = new URLSearchParams(searchParamsString);
    for (const [key, value] of Object.entries(updates)) {
      params.delete(key);
      if (value) params.set(key, value);
    }
    if (resetPage && !("page" in updates)) params.delete("page");
    const nextQuery = params.toString();
    router.replace(nextQuery ? `${pathname}?${nextQuery}` : pathname, { scroll: false });
  }, [pathname, router, searchParamsString]);

  const sortingState = useMemo<SortingState>(() => {
    const sortBy = currentParams.get("sortBy");
    const sortOrder = currentParams.get("sortOrder");
    if (!sortBy || (sortOrder !== "asc" && sortOrder !== "desc")) return [];
    return [{ id: sortBy, desc: sortOrder === "desc" }];
  }, [currentParams]);

  const paginationState = useMemo<PaginationState>(() => ({
    pageIndex: readPositiveInteger(currentParams.get("page"), DEFAULT_PAGE) - 1,
    pageSize: readPositiveInteger(currentParams.get("limit"), DEFAULT_LIMIT),
  }), [currentParams]);

  const schedulesQuery = useQuery({
    queryKey: ["schedules", queryString],
    queryFn: () => getSchedules(queryString),
  });
  const schedules = schedulesQuery.data?.data ?? [];
  const meta: PaginationMeta | undefined = schedulesQuery.data?.meta;

  const closeDialogs = useCallback(() => {
    setActiveDialog(null);
    setSelectedSchedule(null);
  }, []);

  const onMutationSuccess = useCallback(async (title: string) => {
    toast.add({
      title,
      description: "The schedule list has been updated.",
      type: "success",
    });
    await queryClient.invalidateQueries({ queryKey: ["schedules"] });
    await queryClient.invalidateQueries({ queryKey: ["schedule"] });
    closeDialogs();
  }, [closeDialogs, queryClient]);

  const createMutation = useMutation({
    mutationFn: (payload: ICreateSchedulePayload) => createSchedules(payload),
    onSuccess: () => onMutationSuccess("Schedules created successfully"),
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: IUpdateSchedulePayload }) =>
      updateSchedule(id, payload),
    onSuccess: () => onMutationSuccess("Schedule updated successfully"),
  });
  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteSchedule(id),
    onSuccess: () => onMutationSuccess("Schedule deleted successfully"),
  });

  const handleCreateSubmit = async (form: ScheduleFormState) => {
    const payload: ICreateSchedulePayload = { ...form };
    await createMutation.mutateAsync(payload);
  };

  const handleEditSubmit = async (form: ScheduleFormState) => {
    if (!selectedSchedule) throw new Error("Select a schedule to edit.");
    const payload: IUpdateSchedulePayload = { ...form };
    await updateMutation.mutateAsync({
      id: selectedSchedule.id,
      payload,
    });
  };

  const handleDelete = async () => {
    if (!selectedSchedule) throw new Error("Select a schedule to delete.");
    await deleteMutation.mutateAsync(selectedSchedule.id);
  };

  const actions = useMemo(() => ({
    onView: (schedule: ISchedule) => {
      setSelectedSchedule(schedule);
      setActiveDialog("view");
    },
    onEdit: (schedule: ISchedule) => {
      setSelectedSchedule(schedule);
      setActiveDialog("edit");
    },
    onDelete: (schedule: ISchedule) => {
      setSelectedSchedule(schedule);
      setActiveDialog("delete");
    },
  }), []);

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Admin dashboard</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">Schedule management</h1>
          <p className="mt-1 text-sm text-muted-foreground">Create and manage appointment time slots for your doctors.</p>
        </div>
        <div className="flex gap-2">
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
          <Button type="button" className="" onClick={() => setActiveDialog("create")}>
            <Plus className="size-4" />
            Create schedules
          </Button>
        </div>
      </div>

      {schedulesQuery.isError && (
        <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          Could not load schedules: {getErrorMessage(schedulesQuery.error)}
        </p>
      )}

      <DataTable
        data={schedules}
        columns={scheduleColumns}
        actions={actions}
        isLoading={schedulesQuery.isLoading || schedulesQuery.isFetching}
        emptyMessage="No schedules found."
        search={{
          initialValue: currentParams.get("searchTerm") ?? "",
          placeholder: "Search schedules...",
          debounceMs: 600,
          onDebouncedChange: (value) => updateParams({ searchTerm: value || null }),
        }}
        sorting={{
          state: sortingState,
          onSortingChange: (nextSorting) => {
            const sort = nextSorting[0];
            updateParams({
              sortBy: sort?.id ?? null,
              sortOrder: sort ? (sort.desc ? "desc" : "asc") : null,
            });
          },
        }}
        pagination={{
          state: paginationState,
          onPaginationChange: (nextPagination) => updateParams({
            page: String(nextPagination.pageIndex + 1),
            limit: String(nextPagination.pageSize),
          }, false),
        }}
        meta={meta}
      />

      <ScheduleFormDialog
        mode="create"
        schedule={null}
        open={activeDialog === "create"}
        isSubmitting={createMutation.isPending}
        onOpenChange={(open) => {
          if (!open) closeDialogs();
        }}
        onSubmit={handleCreateSubmit}
      />
      <ScheduleFormDialog
        mode="edit"
        schedule={selectedSchedule}
        open={activeDialog === "edit"}
        isSubmitting={updateMutation.isPending}
        onOpenChange={(open) => {
          if (!open) closeDialogs();
        }}
        onSubmit={handleEditSubmit}
      />
      <ScheduleViewDialog
        scheduleId={selectedSchedule?.id ?? null}
        open={activeDialog === "view"}
        onOpenChange={(open) => {
          if (!open) closeDialogs();
        }}
      />
      <ScheduleDeleteDialog
        schedule={selectedSchedule}
        open={activeDialog === "delete"}
        isSubmitting={deleteMutation.isPending}
        onOpenChange={(open) => {
          if (!open) closeDialogs();
        }}
        onConfirm={handleDelete}
      />
    </section>
  );
}