"use client";

import { Button } from "@/components/ui/button";
import DataTable from "@/components/shared/table/DataTable";
import type {
  DataTableFilterConfig,
  DataTableFilterValue,
  DataTableFilterValues,
} from "@/components/shared/table/DataTableFilters";
import {
  DoctorDeleteDialog,
  DoctorFormDialog,
  DoctorViewDialog,
  type DoctorFormSubmission,
} from "@/components/module/admin/doctorManagement/DoctorManagementDialogs";
import {
  createDoctor,
  deleteDoctor,
  getAllSpecialties,
  getDoctors,
  updateDoctor,
} from "@/services/doctor.service";
import type { PaginationMeta } from "@/types/api.types";
import type { IDoctor, ISpecialty } from "@/types/doctor.types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { PaginationState, SortingState } from "@tanstack/react-table";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { doctorColumns } from "./DoctorColums";
import { useToastManager } from "@/components/ui/toast";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const SPECIALTIES_FILTER_KEY = "specialties.specialty.title";
const APPOINTMENT_FEE_FILTER_KEY = "appointmentFee";
const APPOINTMENT_FEE_MIN_KEY = `${APPOINTMENT_FEE_FILTER_KEY}[gte]`;
const APPOINTMENT_FEE_MAX_KEY = `${APPOINTMENT_FEE_FILTER_KEY}[lte]`;

type ActiveDialog = "create" | "edit" | "delete" | "view" | null;
type QueryUpdate = string | string[] | null;

const readPositiveInteger = (value: string | null, fallback: number) => {
  if (!value) {
    return fallback;
  }

  const parsedValue = Number(value);
  return Number.isInteger(parsedValue) && parsedValue > 0
    ? parsedValue
    : fallback;
};

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

const DoctorsTable = ({
  initialQueryString,
}: {
  initialQueryString: string;
}) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchParamsString = searchParams.toString();
  const queryClient = useQueryClient();
  const toast = useToastManager();
  const [queryString, setQueryString] = useState(initialQueryString);
  const [activeDialog, setActiveDialog] = useState<ActiveDialog>(null);
  const [selectedDoctor, setSelectedDoctor] = useState<IDoctor | null>(null);

  useEffect(() => {
    const initialUrlQuery = new URLSearchParams(initialQueryString).toString();
    if (initialUrlQuery !== searchParamsString) {
      setQueryString(searchParamsString);
    }
  }, [initialQueryString, searchParamsString]);

  const currentParams = useMemo(
    () => new URLSearchParams(searchParamsString),
    [searchParamsString],
  );

  const updateParams = useCallback(
    (updates: Record<string, QueryUpdate>, resetPage = true) => {
      const params = new URLSearchParams(searchParamsString);

      for (const [key, value] of Object.entries(updates)) {
        params.delete(key);
        if (Array.isArray(value)) {
          value.forEach((item) => params.append(key, item));
        } else if (value !== null && value !== "") {
          params.set(key, value);
        }
      }

      if (resetPage && !("page" in updates)) {
        params.delete("page");
      }

      const nextQueryString = params.toString();
      router.replace(
        nextQueryString ? `${pathname}?${nextQueryString}` : pathname,
        { scroll: false },
      );
    },
    [pathname, router, searchParamsString],
  );

  const searchTerm = currentParams.get("searchTerm") ?? "";
  const handleSearchChange = useCallback(
    (value: string) => {
      updateParams({ searchTerm: value || null });
    },
    [updateParams],
  );

  const handleFilterChange = useCallback(
    (filterId: string, value: DataTableFilterValue | undefined) => {
      if (filterId === "gender") {
        updateParams({ gender: typeof value === "string" ? value : null });
        return;
      }

      if (filterId === SPECIALTIES_FILTER_KEY) {
        updateParams({
          [SPECIALTIES_FILTER_KEY]: Array.isArray(value) ? value : null,
        });
        return;
      }

      if (filterId === APPOINTMENT_FEE_FILTER_KEY) {
        const range =
          value && typeof value === "object" && !Array.isArray(value)
            ? value
            : undefined;
        updateParams({
          [APPOINTMENT_FEE_MIN_KEY]: range?.min?.toString() || null,
          [APPOINTMENT_FEE_MAX_KEY]: range?.max?.toString() || null,
        });
      }
    },
    [updateParams],
  );

  const clearAllFilters = useCallback(() => {
    updateParams({
      gender: null,
      [SPECIALTIES_FILTER_KEY]: null,
      [APPOINTMENT_FEE_MIN_KEY]: null,
      [APPOINTMENT_FEE_MAX_KEY]: null,
    });
  }, [updateParams]);

  const sortingState = useMemo<SortingState>(() => {
    const sortBy = currentParams.get("sortBy");
    const sortOrder = currentParams.get("sortOrder");
    if (!sortBy || (sortOrder !== "asc" && sortOrder !== "desc")) {
      return [];
    }

    return [{ id: sortBy, desc: sortOrder === "desc" }];
  }, [currentParams]);

  const paginationState = useMemo<PaginationState>(
    () => ({
      pageIndex:
        readPositiveInteger(currentParams.get("page"), DEFAULT_PAGE) - 1,
      pageSize: readPositiveInteger(
        currentParams.get("limit"),
        DEFAULT_LIMIT,
      ),
    }),
    [currentParams],
  );

  const handleSortingChange = useCallback(
    (nextSorting: SortingState) => {
      const sort = nextSorting[0];
      updateParams({
        sortBy: sort?.id ?? null,
        sortOrder: sort ? (sort.desc ? "desc" : "asc") : null,
      });
    },
    [updateParams],
  );

  const handlePaginationChange = useCallback(
    (nextPagination: PaginationState) => {
      updateParams(
        {
          page: String(nextPagination.pageIndex + 1),
          limit: String(nextPagination.pageSize),
        },
        false,
      );
    },
    [updateParams],
  );

  const doctorsQuery = useQuery({
    queryKey: ["doctors", queryString],
    queryFn: () => getDoctors(queryString),
  });
  const specialtiesQuery = useQuery({
    queryKey: ["specialties"],
    queryFn: getAllSpecialties,
    staleTime: 1000 * 60 * 60 * 6,
    gcTime: 1000 * 60 * 60 * 24,
  });

  const specialties = useMemo<ISpecialty[]>(
    () => specialtiesQuery.data?.data ?? [],
    [specialtiesQuery.data?.data],
  );
  const doctors = doctorsQuery.data?.data ?? [];
  const meta: PaginationMeta | undefined = doctorsQuery.data?.meta;

  const filterConfigs = useMemo<DataTableFilterConfig[]>(
    () => [
      {
        id: "gender",
        label: "Gender",
        type: "single-select",
        options: [
          { label: "Male", value: "MALE" },
          { label: "Female", value: "FEMALE" },
          { label: "Other", value: "OTHER" },
        ],
      },
      {
        id: SPECIALTIES_FILTER_KEY,
        label: "Specialties",
        type: "multi-select",
        options: specialties.map((specialty) => ({
          label: specialty.title,
          value: specialty.title,
        })),
      },
      {
        id: APPOINTMENT_FEE_FILTER_KEY,
        label: "Fee range",
        type: "range",
      },
    ],
    [specialties],
  );

  const filterValues = useMemo<DataTableFilterValues>(
    () => ({
      gender: currentParams.get("gender") ?? undefined,
      [SPECIALTIES_FILTER_KEY]:
        currentParams.getAll(SPECIALTIES_FILTER_KEY).length > 0
          ? currentParams.getAll(SPECIALTIES_FILTER_KEY)
          : undefined,
      [APPOINTMENT_FEE_FILTER_KEY]: {
        min: currentParams.get(APPOINTMENT_FEE_MIN_KEY) ?? undefined,
        max: currentParams.get(APPOINTMENT_FEE_MAX_KEY) ?? undefined,
      },
    }),
    [currentParams],
  );

  const closeDialogs = useCallback(() => {
    setActiveDialog(null);
    setSelectedDoctor(null);
  }, []);

  const onMutationSuccess = useCallback(async (title: string) => {
    toast.add({
      title,
      description: "The doctor list has been updated.",
      type: "success",
    });
    await queryClient.invalidateQueries({ queryKey: ["doctors"] });
    closeDialogs();
  }, [closeDialogs, queryClient]);

  const createMutation = useMutation({
    mutationFn: createDoctor,
    onSuccess: () => onMutationSuccess("Doctor created successfully"),
  });
  const updateMutation = useMutation({
    mutationFn: ({
      doctorId,
      payload,
    }: {
      doctorId: string;
      payload: Parameters<typeof updateDoctor>[1];
    }) => updateDoctor(doctorId, payload),
    onSuccess: () => onMutationSuccess("Doctor updated successfully"),
  });
  const deleteMutation = useMutation({
    mutationFn: deleteDoctor,
    onSuccess: () => onMutationSuccess("Doctor deleted successfully"),
  });

  const handleDoctorFormSubmit = useCallback(
    async (submission: DoctorFormSubmission) => {
      if (submission.mode === "create") {
        await createMutation.mutateAsync(submission.payload);
        return;
      }

      await updateMutation.mutateAsync({
        doctorId: submission.doctorId,
        payload: submission.payload,
      });
    },
    [createMutation, updateMutation],
  );

  const handleDelete = useCallback(async () => {
    if (!selectedDoctor) {
      throw new Error("Select a doctor to delete.");
    }
    await deleteMutation.mutateAsync(String(selectedDoctor.id));
  }, [deleteMutation, selectedDoctor]);

  const tableActions = useMemo(
    () => ({
      onView: (doctor: IDoctor) => {
        setSelectedDoctor(doctor);
        setActiveDialog("view");
      },
      onEdit: (doctor: IDoctor) => {
        setSelectedDoctor(doctor);
        setActiveDialog("edit");
      },
      onDelete: (doctor: IDoctor) => {
        setSelectedDoctor(doctor);
        setActiveDialog("delete");
      },
    }),
    [],
  );

  return (
    <section className="space-y-3">
      {doctorsQuery.isError && (
        <p role="alert" className="text-sm text-destructive">
          Could not load doctors: {getErrorMessage(doctorsQuery.error)}
        </p>
      )}
      {specialtiesQuery.isError && (
        <p role="alert" className="text-sm text-destructive">
          Could not load specialties: {getErrorMessage(specialtiesQuery.error)}
        </p>
      )}

      <DataTable
        data={doctors}
        columns={doctorColumns}
        isLoading={doctorsQuery.isLoading || doctorsQuery.isFetching}
        emptyMessage="No doctors found."
        sorting={{
          state: sortingState,
          onSortingChange: handleSortingChange,
        }}
        pagination={{
          state: paginationState,
          onPaginationChange: handlePaginationChange,
        }}
        search={{
          label: "Find a doctor",
          initialValue: searchTerm,
          placeholder: "Search doctor by name, email...",
          debounceMs: 700,
          onDebouncedChange: handleSearchChange,
        }}
        filters={{
          configs: filterConfigs,
          values: filterValues,
          onFilterChange: handleFilterChange,
          onClearAll: clearAllFilters,
        }}
        toolbarAction={
          <Button
            type="button"
            className=""
            disabled={specialtiesQuery.isLoading}
            onClick={() => {
              setSelectedDoctor(null);
              setActiveDialog("create");
            }}
          >
            Add doctor
          </Button>
        }
        meta={meta}
        actions={tableActions}
      />

      <DoctorFormDialog
        mode="create"
        open={activeDialog === "create"}
        specialties={specialties}
        isLoadingSpecialties={specialtiesQuery.isLoading}
        isSubmitting={createMutation.isPending}
        onOpenChange={(open) => {
          if (!open) closeDialogs();
        }}
        onSubmit={handleDoctorFormSubmit}
      />

      <DoctorFormDialog
        mode="edit"
        open={activeDialog === "edit"}
        doctor={selectedDoctor ?? undefined}
        specialties={specialties}
        isLoadingSpecialties={specialtiesQuery.isLoading}
        isSubmitting={updateMutation.isPending}
        onOpenChange={(open) => {
          if (!open) closeDialogs();
        }}
        onSubmit={handleDoctorFormSubmit}
      />

      <DoctorDeleteDialog
        open={activeDialog === "delete"}
        doctor={selectedDoctor}
        isSubmitting={deleteMutation.isPending}
        onOpenChange={(open) => {
          if (!open) closeDialogs();
        }}
        onConfirm={handleDelete}
      />

      <DoctorViewDialog
        open={activeDialog === "view"}
        doctor={selectedDoctor}
        onOpenChange={(open) => {
          if (!open) closeDialogs();
        }}
      />
    </section>
  );
};

export default DoctorsTable;
