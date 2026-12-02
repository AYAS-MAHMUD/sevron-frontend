"use client";

import { Button } from "@/components/ui/button";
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
      <label className="space-y-1 text-sm">
        <span className="block">{filter.label} min</span>
        <input
          type="number"
          min="0"
          step="0.01"
          className="h-9 w-28 rounded-md border bg-background px-2 text-sm"
          value={min}
          disabled={isLoading}
          onChange={(event) => setMin(event.currentTarget.value)}
        />
      </label>
      <label className="space-y-1 text-sm">
        <span className="block">{filter.label} max</span>
        <input
          type="number"
          min="0"
          step="0.01"
          className="h-9 w-28 rounded-md border bg-background px-2 text-sm"
          value={max}
          disabled={isLoading}
          onChange={(event) => setMax(event.currentTarget.value)}
        />
      </label>
      <Button type="submit" variant="outline" className="" disabled={isLoading}>
        Apply
      </Button>
    </form>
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

  return (
    <div className="flex flex-wrap items-end gap-3">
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
            <label key={filter.id} className="space-y-1 text-sm">
              <span className="block">{filter.label}</span>
              <select
                multiple
                className="h-20 min-w-36 rounded-md border bg-background px-2 py-1 text-sm"
                value={selectedValues}
                disabled={isLoading}
                onChange={(event) => {
                  const nextValues = Array.from(
                    event.currentTarget.selectedOptions,
                    (option) => option.value,
                  );
                  onFilterChange(filter.id, nextValues.length ? nextValues : undefined);
                }}
              >
                {filter.options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          );
        }

        const selectedValue = typeof value === "string" ? value : "";
        return (
          <label key={filter.id} className="space-y-1 text-sm">
            <span className="block">{filter.label}</span>
            <select
              className="h-9 min-w-36 rounded-md border bg-background px-2 text-sm"
              value={selectedValue}
              disabled={isLoading}
              onChange={(event) =>
                onFilterChange(filter.id, event.currentTarget.value || undefined)
              }
            >
              <option value="">All</option>
              {filter.options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        );
      })}

      {onClearAll && (
        <Button
          type="button"
          variant="ghost"
          className=""
          disabled={isLoading}
          onClick={onClearAll}
        >
          Clear filters
        </Button>
      )}
    </div>
  );
};

export default DataTableFilters;
