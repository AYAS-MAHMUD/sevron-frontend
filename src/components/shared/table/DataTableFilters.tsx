"use client";

import { Button } from "@/components/ui/button";
import { ChevronDown, SlidersHorizontal } from "lucide-react";
import { useEffect, useState } from "react";

export interface DataTableFilterOption {
  label: string;
  value: string;
}

export interface DataTableRangeFilterValue {
  min?: number | string;
  max?: number | string;
}

export type DataTableFilterValue =
  | string
  | string[]
  | DataTableRangeFilterValue;

export type DataTableFilterValues = Record<
  string,
  DataTableFilterValue | undefined
>;

export type DataTableFilterConfig =
  | {
      id: string;
      label: string;
      type: "single-select" | "multi-select";
      options: DataTableFilterOption[];
    }
  | {
      id: string;
      label: string;
      type: "range";
    };

interface DataTableFiltersProps {
  filters: DataTableFilterConfig[];
  values: DataTableFilterValues;
  onFilterChange: (
    filterId: string,
    value: DataTableFilterValue | undefined,
  ) => void;
  onClearAll?: () => void;
  isLoading?: boolean;
}

const DataTableRangeFilter = ({
  filter,
  value,
  onChange,
  isLoading,
}: {
  filter: Extract<DataTableFilterConfig, { type: "range" }>;
  value?: DataTableRangeFilterValue;
  onChange: (value: DataTableFilterValue | undefined) => void;
  isLoading: boolean;
}) => {
  const [min, setMin] = useState(value?.min?.toString() ?? "");
  const [max, setMax] = useState(value?.max?.toString() ?? "");

  useEffect(() => {
    setMin(value?.min?.toString() ?? "");
    setMax(value?.max?.toString() ?? "");
  }, [value?.max, value?.min]);

  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-muted-foreground">
        {filter.label}
      </p>
      <form
        className="flex items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          onChange(
            min || max
              ? {
                  min: min || undefined,
                  max: max || undefined,
                }
              : undefined,
          );
        }}
      >
        <label className="min-w-0 flex-1 space-y-1">
          <span className="block text-[11px] text-muted-foreground">Min</span>
          <input
            type="number"
            min="0"
            step="0.01"
            className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm shadow-sm outline-none transition focus-visible:border-primary/50 focus-visible:ring-4 focus-visible:ring-primary/10"
            value={min}
            disabled={isLoading}
            onChange={(event) => setMin(event.currentTarget.value)}
          />
        </label>
        <label className="min-w-0 flex-1 space-y-1">
          <span className="block text-[11px] text-muted-foreground">Max</span>
          <input
            type="number"
            min="0"
            step="0.01"
            className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm shadow-sm outline-none transition focus-visible:border-primary/50 focus-visible:ring-4 focus-visible:ring-primary/10"
            value={max}
            disabled={isLoading}
            onChange={(event) => setMax(event.currentTarget.value)}
          />
        </label>
        <Button
          type="submit"
          variant="outline"
          className="h-10 rounded-lg px-3"
          disabled={isLoading}
        >
          Apply
        </Button>
      </form>
    </div>
  );
};

const DataTableFilters = ({
  filters,
  values,
  onFilterChange,
  onClearAll,
  isLoading = false,
}: DataTableFiltersProps) => {
  if (filters.length === 0 && !onClearAll) {
    return null;
  }

  const activeFilterCount = filters.reduce((count, filter) => {
    const value = values[filter.id];
    if (filter.type === "range") {
      const range =
        value && typeof value === "object" && !Array.isArray(value)
          ? value
          : undefined;
      const hasRangeValue = [range?.min, range?.max].some(
        (rangeValue) => rangeValue !== undefined && rangeValue !== "",
      );
      return count + Number(hasRangeValue);
    }

    return (
      count +
      Number(
        (Array.isArray(value) && value.length > 0) ||
          (typeof value === "string" && value.length > 0),
      )
    );
  }, 0);

  return (
    <section
      aria-label="Doctor filters"
      className="rounded-2xl border border-border/70 bg-card/70 p-4 shadow-sm sm:p-5"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <SlidersHorizontal aria-hidden="true" className="size-5" />
          </span>
          <div>
            <h3 className="text-sm font-semibold">Refine your results</h3>
            <p className="text-xs text-muted-foreground">
              Filter by specialty, gender, or consultation fee.
            </p>
          </div>
          {activeFilterCount > 0 && (
            <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
              {activeFilterCount} active
            </span>
          )}
        </div>
        {onClearAll && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="rounded-lg text-muted-foreground hover:text-foreground"
            disabled={isLoading || activeFilterCount === 0}
            onClick={onClearAll}
          >
            Clear filters
          </Button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filters.map((filter) => {
          const value = values[filter.id];

          if (filter.type === "range") {
            const rangeValue =
              value && typeof value === "object" && !Array.isArray(value)
                ? value
                : undefined;

            return (
              <DataTableRangeFilter
                key={filter.id}
                filter={filter}
                value={rangeValue}
                onChange={(nextValue) => onFilterChange(filter.id, nextValue)}
                isLoading={isLoading}
              />
            );
          }

          if (filter.type === "multi-select") {
            const selectedValues = Array.isArray(value) ? value : [];

            return (
              <div key={filter.id} className="min-w-0 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-muted-foreground">
                    {filter.label}
                  </span>
                  {selectedValues.length > 0 && (
                    <span className="text-[11px] font-medium text-primary">
                      {selectedValues.length} selected
                    </span>
                  )}
                </div>
                <div className="max-h-32 overflow-y-auto rounded-xl border border-input bg-background p-2.5 shadow-sm">
                  {filter.options.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {filter.options.map((option) => {
                        const selected = selectedValues.includes(option.value);
                        const nextValues = selected
                          ? selectedValues.filter((item) => item !== option.value)
                          : [...selectedValues, option.value];

                        return (
                          <button
                            key={option.value}
                            type="button"
                            aria-pressed={selected}
                            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                              selected
                                ? "border-primary bg-primary text-primary-foreground shadow-sm"
                                : "border-border bg-muted/40 text-muted-foreground hover:border-primary/30 hover:bg-primary/5 hover:text-foreground"
                            }`}
                            disabled={isLoading}
                            onClick={() =>
                              onFilterChange(
                                filter.id,
                                nextValues.length > 0 ? nextValues : undefined,
                              )
                            }
                          >
                            {option.label}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="px-1 py-2 text-xs text-muted-foreground">
                      No {filter.label.toLowerCase()} available.
                    </p>
                  )}
                </div>
              </div>
            );
          }

          const selectedValue = typeof value === "string" ? value : "";
          return (
            <label key={filter.id} className="block min-w-0 space-y-2">
              <span className="block text-xs font-medium text-muted-foreground">
                {filter.label}
              </span>
              <span className="relative block">
                <select
                  className="h-11 w-full appearance-none rounded-xl border border-input bg-background px-3 pr-10 text-sm shadow-sm outline-none transition focus-visible:border-primary/50 focus-visible:ring-4 focus-visible:ring-primary/10"
                  value={selectedValue}
                  disabled={isLoading}
                  onChange={(event) =>
                    onFilterChange(filter.id, event.currentTarget.value || undefined)
                  }
                >
                  <option value="">All {filter.label.toLowerCase()}</option>
                  {filter.options.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                />
              </span>
            </label>
          );
        })}
      </div>
    </section>
  );
};

export default DataTableFilters;
