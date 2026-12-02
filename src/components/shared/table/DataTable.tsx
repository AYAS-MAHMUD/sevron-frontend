"use client";

import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { PaginationMeta } from "@/types/api.types";
import {
  createPaginatedRowModel,
  createSortedRowModel,
  flexRender,
  rowPaginationFeature,
  rowSortingFeature,
  tableFeatures,
  useTable,
  type ColumnDef,
  type PaginationState,
  type RowData,
  type SortingState,
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown, MoreHorizontal, Search, X } from "lucide-react";
import { useEffect, useId, useMemo, useState } from "react";
import type { ReactNode } from "react";
import DataTableFilters, { DataTableFilterConfig, DataTableFilterValue, DataTableFilterValues } from "./DataTableFilters";


export const dataTableFeatures = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
});

export type DataTableFeatures = typeof dataTableFeatures;

const EMPTY_DATA: never[] = [];

interface DataTableSearchControlProps {
  label?: string;
  initialValue?: string;
  placeholder?: string;
  debounceMs?: number;
  onDebouncedChange: (value: string) => void;
  isLoading: boolean;
}

const DataTableSearchControl = ({
  label = "Search",
  initialValue = "",
  placeholder,
  debounceMs = 500,
  onDebouncedChange,
  isLoading,
}: DataTableSearchControlProps) => {
  const [value, setValue] = useState(initialValue);
  const inputId = useId();

  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  useEffect(() => {
    if (value === initialValue) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      onDebouncedChange(value.trim());
    }, debounceMs);

    return () => window.clearTimeout(timeoutId);
  }, [debounceMs, initialValue, onDebouncedChange, value]);

  return (
    <div className="block w-full min-w-0 sm:max-w-2xl">
      <label
        htmlFor={inputId}
        className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
      >
        {label}
      </label>
      <span className="relative block">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground transition-colors"
        />
        <input
          id={inputId}
          type="text"
          role="searchbox"
          autoComplete="off"
          className="h-11 w-full rounded-xl border border-input bg-background pl-10 pr-10 text-sm shadow-sm outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground/80 focus-visible:border-primary/50 focus-visible:ring-4 focus-visible:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-60"
          value={value}
          placeholder={placeholder}
          aria-label={label}
          disabled={isLoading}
          onChange={(event) => setValue(event.currentTarget.value)}
        />
        {value && (
          <button
            type="button"
            className="absolute right-2 top-1/2 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Clear search"
            disabled={isLoading}
            onClick={() => setValue("")}
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        )}
      </span>
    </div>
  );
};

interface DataTableActions<TData> {
    onView ?: (data : TData) => void;
    onEdit ?: (data : TData) => void;
    onDelete ?: (data : TData) => void;
}

interface DataTableProps<TData extends RowData> {
    data : TData[];
    columns : ColumnDef<DataTableFeatures, TData>[];
    actions ?: DataTableActions<TData>;
  toolbarAction?: ReactNode;
    emptyMessage ?: string;
    isLoading ?: boolean;
    sorting ?: {
      state : SortingState;
      onSortingChange : (state : SortingState) => void;
    };
    pagination?: {
      state: PaginationState;
      onPaginationChange: (state: PaginationState) => void;
    };
    search?: {
      label?: string;
      initialValue?: string;
      placeholder?: string;
      debounceMs?: number;
      onDebouncedChange: (value: string) => void;
    };
    filters?: {
      configs: DataTableFilterConfig[];
      values: DataTableFilterValues;
      onFilterChange: (filterId: string, value: DataTableFilterValue | undefined) => void;
      onClearAll?: () => void;
    };
    meta?: PaginationMeta;
}


const DataTable = <TData extends RowData,>({ data, columns, actions, toolbarAction, emptyMessage, isLoading, sorting, pagination, search, filters, meta } : DataTableProps<TData>) => {

    const [hasHydrated, setHasHydrated] = useState(false);

    useEffect(() => {
      setHasHydrated(true);
    }, []);

    const hydratedIsLoading = hasHydrated ? Boolean(isLoading) : false;
    const showLoadingOverlay = hydratedIsLoading;

    const tableData = data.length > 0 ? data : EMPTY_DATA;

    const tableColumns = useMemo<ColumnDef<DataTableFeatures, TData>[]>(() => {
      if (!actions) {
        return columns;
      }

      return [
        ...columns,
        {
          id: "actions",
          header: "Actions",
          enableSorting: false,
          cell: ({ row }) => {
            const rowData = row.original;

            return (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-8 w-8 p-0">
                    <span className="sr-only">Open Menu</span>
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>

                <DropdownMenuContent align="end">
                  {actions.onView && (
                    <DropdownMenuItem onClick={() => actions.onView?.(rowData)}>
                      View
                    </DropdownMenuItem>
                  )}
                  {actions.onEdit && (
                    <DropdownMenuItem onClick={() => actions.onEdit?.(rowData)}>
                      Edit
                    </DropdownMenuItem>
                  )}
                  {actions.onDelete && (
                    <DropdownMenuItem onClick={() => actions.onDelete?.(rowData)}>
                      Delete
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            );
          },
        },
      ];
    }, [actions, columns]);

    const table = useTable({
      features: dataTableFeatures,
      data: tableData,
      columns: tableColumns,
      manualSorting: !!sorting,
      manualPagination: !!pagination,
      pageCount: pagination ? meta?.totalPages ?? -1 : undefined,
      rowCount: pagination ? meta?.total : undefined,
      state: {
        ...(sorting ? { sorting: sorting.state } : {}),
        ...(pagination ? { pagination: pagination.state } : {}),
      },
      onSortingChange: sorting
        ? (updater) => {
          const nextSortingState = typeof updater === "function"
            ? updater(sorting.state)
            : updater;
          sorting.onSortingChange(nextSortingState);
        }
        : undefined,
      onPaginationChange: pagination
        ? (updater) => {
            const nextPaginationState =
              typeof updater === "function"
                ? updater(pagination.state)
                : updater;
            pagination.onPaginationChange(nextPaginationState);
          }
        : undefined,
    });
    return (
      <div className="relative">
        {showLoadingOverlay && (
          <div className="absolute inset-0 bg-background/50 backdrop-blur-sm z-10 flex items-center justify-center">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
              <span className="text-sm text-muted-foreground">Loading...</span>
            </div>
          </div>
        )}

        {(search || filters || toolbarAction) && (
          <div className="mb-5 space-y-3">
            {(search || toolbarAction) && (
              <div className="flex flex-col gap-4 rounded-2xl border border-border/70 bg-card p-4 shadow-sm sm:flex-row sm:items-end sm:justify-between sm:p-5">
                {search && (
                  <DataTableSearchControl
                    key={search.initialValue ?? ""}
                    label={search.label}
                    initialValue={search.initialValue}
                    placeholder={search.placeholder}
                    debounceMs={search.debounceMs}
                    onDebouncedChange={search.onDebouncedChange}
                    isLoading={hydratedIsLoading}
                  />
                )}

                {toolbarAction && (
                  <div className="shrink-0 sm:ml-auto">{toolbarAction}</div>
                )}
              </div>
            )}

            {filters && (
              <DataTableFilters
                filters={filters.configs}
                values={filters.values}
                onFilterChange={filters.onFilterChange}
                onClearAll={filters.onClearAll}
                isLoading={hydratedIsLoading}
              />
            )}
          </div>
        )}

        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((hg) => (
                <TableRow key={hg.id}>
                  {hg.headers.map((header) => (
                    <TableHead key={header.id}>
                      {header.isPlaceholder ? null : header.column.getCanSort() ? (
                        <Button
                          variant={"ghost"}
                          className="h-auto cursor-pointer p-0 font-semibold hover:bg-transparent hover:text-inherit focus-visible:ring-0"
                          onClick={header.column.getToggleSortingHandler()}
                        >
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}

                          {
                            header.column.getIsSorted() === "asc" ? (
                              <ArrowUp className="ml-1 h-4 w-4" />
                            ) : header.column.getIsSorted() === "desc" ? (
                              <ArrowDown className="ml-1 h-4 w-4" />
                            ) : <ArrowUpDown className="ml-1 h-4 w-4 opacity-50" />
                          }

                        </Button>
                      ) : (
                        flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )
                      )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel()?.rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id}>
                    {row.getAllCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={tableColumns.length}
                    className="h-24 text-center"
                  >
                    {emptyMessage || "No data available."}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>

          {pagination && (
            <div className="flex items-center justify-between gap-3 p-4">
              <span className="text-sm text-muted-foreground">
                {meta?.total !== undefined ? `${meta.total} results` : ""}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className=""
                  onClick={() => table.previousPage()}
                  disabled={hydratedIsLoading || !table.getCanPreviousPage()}
                >
                  Previous
                </Button>
                <span className="whitespace-nowrap text-sm">
                  Page {table.state.pagination.pageIndex + 1}
                  {meta?.totalPages ? ` of ${meta.totalPages}` : ""}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  className=""
                  onClick={() => table.nextPage()}
                  disabled={hydratedIsLoading || !table.getCanNextPage()}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
}

export default DataTable