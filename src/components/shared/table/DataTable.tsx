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
import { ArrowDown, ArrowUp, ArrowUpDown, MoreHorizontal } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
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
  initialValue?: string;
  placeholder?: string;
  debounceMs?: number;
  onDebouncedChange: (value: string) => void;
  isLoading: boolean;
}

const DataTableSearchControl = ({
  initialValue = "",
  placeholder,
  debounceMs = 500,
  onDebouncedChange,
  isLoading,
}: DataTableSearchControlProps) => {
  const [value, setValue] = useState(initialValue);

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
    <input
      type="search"
      className="h-9 min-w-56 rounded-md border bg-background px-3 text-sm"
      value={value}
      placeholder={placeholder}
      disabled={isLoading}
      onChange={(event) => setValue(event.currentTarget.value)}
    />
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
          <div className="mb-4 flex flex-wrap items-start gap-3">
            {search && (
              <DataTableSearchControl
                key={search.initialValue ?? ""}
                initialValue={search.initialValue}
                placeholder={search.placeholder}
                debounceMs={search.debounceMs}
                onDebouncedChange={search.onDebouncedChange}
                isLoading={hydratedIsLoading}
              />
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

            {toolbarAction && (
              <div className="ml-auto shrink-0">{toolbarAction}</div>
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