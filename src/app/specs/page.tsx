"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { StatusBadge } from "@/components/ui/status-badge";
import { requirements, snapshot } from "@/lib/specs/snapshots";
import {
  parseSpecsFilterParams,
  buildSpecsFilterParams,
  filterRequirements,
  type SpecsFilterState,
} from "@/lib/specs/filters";

type FilterCheckboxProps = {
  label: string;
  value: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

function FilterCheckbox({ label, value, checked, onChange }: FilterCheckboxProps) {
  return (
    <label className="flex items-center gap-2">
      <input
        type="checkbox"
        value={value}
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 rounded border-line"
        aria-label={label}
      />
      <span className="text-sm">{label}</span>
    </label>
  );
}

export default function SpecsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [filterState, setFilterState] = useState<SpecsFilterState | null>(null);

  const filters = useMemo(
    () => parseSpecsFilterParams(Object.fromEntries(searchParams)),
    [searchParams]
  );

  const currentFilters = filterState || filters;

  const filteredRequirements = useMemo(
    () => filterRequirements(requirements, currentFilters),
    [currentFilters]
  );

  const hasFilters =
    currentFilters.state.length > 0 ||
    currentFilters.maturity.length > 0 ||
    currentFilters.coverage.length > 0;

  const updateFilter = (
    filterType: "state" | "maturity" | "coverage",
    value: string,
    checked: boolean
  ) => {
    const currentList = currentFilters[filterType] as readonly string[];
    const nextList = checked
      ? currentList.includes(value)
        ? currentList
        : [...currentList, value]
      : currentList.filter((item) => item !== value);

    const updated = { ...currentFilters, [filterType]: nextList } as SpecsFilterState;
    const params = buildSpecsFilterParams(updated);
    const query = new URLSearchParams();

    // Add filter parameters
    Object.entries(params).forEach(([key, value]) => {
      query.set(key, value);
    });

    const queryString = query.toString();
    const href = queryString ? `?${queryString}` : "";
    router.push(href || ".");
    setFilterState(updated);
  };

  const clearFilters = () => {
    router.push(".");
    setFilterState({ state: [], maturity: [], coverage: [] });
  };

  return (
    <AppShell
      title="SEP snapshot"
      description="Inspect the exact upstream specification snapshot used by the rule pack."
    >
      <div className="grid gap-3 md:grid-cols-4">
        {[
          ["Version", snapshot.semanticVersion],
          ["Upstream", snapshot.upstreamCommit],
          ["Content hash", snapshot.contentHash],
          ["Rule pack", snapshot.rulePack],
        ].map(([label, value]) => (
          <div key={label} className="rounded-lg border border-line bg-surface p-4">
            <p className="text-xs text-muted">{label}</p>
            <p className="mt-2 break-all font-semibold">{value}</p>
          </div>
        ))}
      </div>

      {/* Filters Section */}
      <div className="mt-6 space-y-4 rounded-lg border border-line bg-canvas p-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Filters</h3>
          {hasFilters && (
            <button
              onClick={clearFilters}
              className="text-xs text-accent hover:underline"
              aria-label="Clear all filters"
            >
              Clear all
            </button>
          )}
        </div>

        <div className="space-y-3">
          {/* State Filter */}
          <fieldset className="space-y-2">
            <legend className="text-xs font-semibold text-muted">State</legend>
            <div className="space-y-1">
              <FilterCheckbox
                label="Added"
                value="added"
                checked={currentFilters.state.includes("added")}
                onChange={(checked) => updateFilter("state", "added", checked)}
              />
              <FilterCheckbox
                label="Changed"
                value="changed"
                checked={currentFilters.state.includes("changed")}
                onChange={(checked) => updateFilter("state", "changed", checked)}
              />
              <FilterCheckbox
                label="Deprecated"
                value="deprecated"
                checked={currentFilters.state.includes("deprecated")}
                onChange={(checked) => updateFilter("state", "deprecated", checked)}
              />
              <FilterCheckbox
                label="Removed"
                value="removed"
                checked={currentFilters.state.includes("removed")}
                onChange={(checked) => updateFilter("state", "removed", checked)}
              />
              <FilterCheckbox
                label="Unchanged"
                value="unchanged"
                checked={currentFilters.state.includes("unchanged")}
                onChange={(checked) => updateFilter("state", "unchanged", checked)}
              />
            </div>
          </fieldset>

          {/* Maturity Filter */}
          <fieldset className="space-y-2">
            <legend className="text-xs font-semibold text-muted">Maturity</legend>
            <div className="space-y-1">
              <FilterCheckbox
                label="Draft"
                value="draft"
                checked={currentFilters.maturity.includes("draft")}
                onChange={(checked) => updateFilter("maturity", "draft", checked)}
              />
              <FilterCheckbox
                label="FCP (Final Comment Period)"
                value="fcp"
                checked={currentFilters.maturity.includes("fcp")}
                onChange={(checked) => updateFilter("maturity", "fcp", checked)}
              />
              <FilterCheckbox
                label="Stable"
                value="stable"
                checked={currentFilters.maturity.includes("stable")}
                onChange={(checked) => updateFilter("maturity", "stable", checked)}
              />
            </div>
          </fieldset>

          {/* Coverage Filter */}
          <fieldset className="space-y-2">
            <legend className="text-xs font-semibold text-muted">Coverage</legend>
            <div className="space-y-1">
              <FilterCheckbox
                label="Covered"
                value="covered"
                checked={currentFilters.coverage.includes("covered")}
                onChange={(checked) => updateFilter("coverage", "covered", checked)}
              />
              <FilterCheckbox
                label="Partial"
                value="partial"
                checked={currentFilters.coverage.includes("partial")}
                onChange={(checked) => updateFilter("coverage", "partial", checked)}
              />
              <FilterCheckbox
                label="Missing"
                value="missing"
                checked={currentFilters.coverage.includes("missing")}
                onChange={(checked) => updateFilter("coverage", "missing", checked)}
              />
            </div>
          </fieldset>
        </div>
      </div>

      {/* Requirements Table */}
      <div className="mt-6 overflow-hidden rounded-lg border border-line bg-surface">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">SEP coverage matrix</caption>
          <thead className="border-b border-line bg-canvas text-xs uppercase text-muted">
            <tr>
              <th className="px-4 py-3">Requirement</th>
              <th className="px-4 py-3">Diff</th>
              <th className="px-4 py-3">Maturity</th>
              <th className="px-4 py-3">Coverage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filteredRequirements.length === 0 && requirements.length > 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-3 text-center text-sm text-muted">
                  No requirements match the selected filters.
                </td>
              </tr>
            ) : filteredRequirements.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-3 text-center text-sm text-muted">
                  No requirements available.
                </td>
              </tr>
            ) : (
              filteredRequirements.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-3">
                    <code>{item.id}</code> {item.title}
                  </td>
                  <td className="px-4 py-3 capitalize">{item.state}</td>
                  <td className="px-4 py-3 uppercase">{item.maturity}</td>
                  <td className="px-4 py-3">
                    <StatusBadge
                      status={
                        item.coverage === "covered"
                          ? "success"
                          : item.coverage === "partial"
                            ? "warning"
                            : "danger"
                      }
                    >
                      {item.coverage}
                    </StatusBadge>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        {hasFilters && filteredRequirements.length > 0 && (
          <div className="border-t border-line bg-canvas px-4 py-2 text-xs text-muted">
            Showing {filteredRequirements.length} of {requirements.length} requirements
          </div>
        )}
      </div>
    </AppShell>
  );
}
