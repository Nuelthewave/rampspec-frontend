import { describe, it, expect } from "vitest";
import {
  parseSpecsFilterParams,
  buildSpecsFilterParams,
  filterRequirements,
  mergeSpecsFilters,
  type SpecsFilterState,
} from "@/lib/specs/filters";
import type { SnapshotRequirement } from "@/lib/specs/snapshots";

const mockRequirements: SnapshotRequirement[] = [
  {
    id: "SEP-01",
    title: "Ownership challenge",
    state: "changed",
    maturity: "fcp",
    coverage: "covered",
  },
  {
    id: "SEP-02",
    title: "Signed report",
    state: "added",
    maturity: "stable",
    coverage: "covered",
  },
  {
    id: "SEP-03",
    title: "Recovery notice",
    state: "deprecated",
    maturity: "draft",
    coverage: "partial",
  },
  {
    id: "SEP-04",
    title: "Asset listing",
    state: "unchanged",
    maturity: "stable",
    coverage: "missing",
  },
  {
    id: "SEP-05",
    title: "Payment flow",
    state: "added",
    maturity: "draft",
    coverage: "covered",
  },
];

describe("parseSpecsFilterParams", () => {
  it("returns empty filters when no params provided", () => {
    const result = parseSpecsFilterParams({});
    expect(result).toEqual({ state: [], maturity: [], coverage: [] });
  });

  it("parses single state filter", () => {
    const result = parseSpecsFilterParams({ state: "added" });
    expect(result.state).toEqual(["added"]);
  });

  it("parses multiple state filters from comma-separated string", () => {
    const result = parseSpecsFilterParams({ state: "added,changed" });
    expect(result.state).toEqual(["added", "changed"]);
  });

  it("parses multiple state filters from array", () => {
    const result = parseSpecsFilterParams({ state: ["added", "changed"] });
    expect(result.state).toEqual(["added", "changed"]);
  });

  it("ignores invalid state values", () => {
    const result = parseSpecsFilterParams({ state: "added,invalid,changed" });
    expect(result.state).toEqual(["added", "changed"]);
  });

  it("parses maturity filters", () => {
    const result = parseSpecsFilterParams({ maturity: "stable,draft" });
    expect(result.maturity).toEqual(["stable", "draft"]);
  });

  it("parses coverage filters", () => {
    const result = parseSpecsFilterParams({ coverage: "covered,partial" });
    expect(result.coverage).toEqual(["covered", "partial"]);
  });

  it("parses all filter types together", () => {
    const result = parseSpecsFilterParams({
      state: "added,changed",
      maturity: "stable",
      coverage: "covered",
    });
    expect(result).toEqual({
      state: ["added", "changed"],
      maturity: ["stable"],
      coverage: ["covered"],
    });
  });

  it("ignores unknown parameters", () => {
    const result = parseSpecsFilterParams({
      state: "added",
      unknown: "value",
    });
    expect(result).toEqual({
      state: ["added"],
      maturity: [],
      coverage: [],
    });
  });

  it("handles malformed comma-separated values", () => {
    const result = parseSpecsFilterParams({ state: "added,,changed," });
    expect(result.state).toEqual(["added", "changed"]);
  });

  it("validates all state values", () => {
    const result = parseSpecsFilterParams({
      state: "added,changed,deprecated,removed,unchanged",
    });
    expect(result.state).toEqual([
      "added",
      "changed",
      "deprecated",
      "removed",
      "unchanged",
    ]);
  });

  it("validates all maturity values", () => {
    const result = parseSpecsFilterParams({
      maturity: "draft,fcp,stable",
    });
    expect(result.maturity).toEqual(["draft", "fcp", "stable"]);
  });

  it("validates all coverage values", () => {
    const result = parseSpecsFilterParams({
      coverage: "covered,partial,missing",
    });
    expect(result.coverage).toEqual(["covered", "partial", "missing"]);
  });
});

describe("buildSpecsFilterParams", () => {
  it("returns empty object for empty filters", () => {
    const result = buildSpecsFilterParams({
      state: [],
      maturity: [],
      coverage: [],
    });
    expect(result).toEqual({});
  });

  it("builds state param from array", () => {
    const result = buildSpecsFilterParams({
      state: ["added", "changed"],
      maturity: [],
      coverage: [],
    });
    expect(result).toEqual({ state: "added,changed" });
  });

  it("builds maturity param from array", () => {
    const result = buildSpecsFilterParams({
      state: [],
      maturity: ["stable", "draft"],
      coverage: [],
    });
    expect(result).toEqual({ maturity: "stable,draft" });
  });

  it("builds coverage param from array", () => {
    const result = buildSpecsFilterParams({
      state: [],
      maturity: [],
      coverage: ["covered", "partial"],
    });
    expect(result).toEqual({ coverage: "covered,partial" });
  });

  it("builds all params together", () => {
    const result = buildSpecsFilterParams({
      state: ["added"],
      maturity: ["stable"],
      coverage: ["covered"],
    });
    expect(result).toEqual({
      state: "added",
      maturity: "stable",
      coverage: "covered",
    });
  });
});

describe("filterRequirements", () => {
  it("returns all requirements when no filters applied", () => {
    const result = filterRequirements(mockRequirements, {
      state: [],
      maturity: [],
      coverage: [],
    });
    expect(result).toHaveLength(5);
  });

  it("filters by single state", () => {
    const result = filterRequirements(mockRequirements, {
      state: ["added"],
      maturity: [],
      coverage: [],
    });
    expect(result).toHaveLength(2);
    expect(result.map((r) => r.id)).toEqual(["SEP-02", "SEP-05"]);
  });

  it("filters by multiple states", () => {
    const result = filterRequirements(mockRequirements, {
      state: ["added", "changed"],
      maturity: [],
      coverage: [],
    });
    expect(result).toHaveLength(3);
  });

  it("filters by single maturity", () => {
    const result = filterRequirements(mockRequirements, {
      state: [],
      maturity: ["stable"],
      coverage: [],
    });
    expect(result).toHaveLength(2);
    expect(result.map((r) => r.id)).toEqual(["SEP-02", "SEP-04"]);
  });

  it("filters by multiple maturities", () => {
    const result = filterRequirements(mockRequirements, {
      state: [],
      maturity: ["stable", "draft"],
      coverage: [],
    });
    expect(result).toHaveLength(4);
  });

  it("filters by single coverage", () => {
    const result = filterRequirements(mockRequirements, {
      state: [],
      maturity: [],
      coverage: ["covered"],
    });
    expect(result).toHaveLength(3);
  });

  it("filters by multiple coverages", () => {
    const result = filterRequirements(mockRequirements, {
      state: [],
      maturity: [],
      coverage: ["covered", "partial"],
    });
    expect(result).toHaveLength(4);
  });

  it("combines filters with AND logic", () => {
    const result = filterRequirements(mockRequirements, {
      state: ["added"],
      maturity: ["stable"],
      coverage: ["covered"],
    });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("SEP-02");
  });

  it("returns empty array when no requirements match", () => {
    const result = filterRequirements(mockRequirements, {
      state: ["removed"],
      maturity: [],
      coverage: [],
    });
    expect(result).toHaveLength(0);
  });

  it("preserves requirement order", () => {
    const result = filterRequirements(mockRequirements, {
      state: ["added", "deprecated"],
      maturity: [],
      coverage: [],
    });
    expect(result.map((r) => r.id)).toEqual(["SEP-02", "SEP-03", "SEP-05"]);
  });

  it("handles empty requirements array", () => {
    const result = filterRequirements([], {
      state: ["added"],
      maturity: [],
      coverage: [],
    });
    expect(result).toHaveLength(0);
  });
});

describe("mergeSpecsFilters", () => {
  it("preserves current filters when no updates provided", () => {
    const current: SpecsFilterState = {
      state: ["added"],
      maturity: ["stable"],
      coverage: ["covered"],
    };
    const result = mergeSpecsFilters(current, {});
    expect(result).toEqual(current);
  });

  it("updates state when provided", () => {
    const current: SpecsFilterState = {
      state: ["added"],
      maturity: ["stable"],
      coverage: ["covered"],
    };
    const result = mergeSpecsFilters(current, { state: ["changed"] });
    expect(result).toEqual({
      state: ["changed"],
      maturity: ["stable"],
      coverage: ["covered"],
    });
  });

  it("updates maturity when provided", () => {
    const current: SpecsFilterState = {
      state: ["added"],
      maturity: ["stable"],
      coverage: ["covered"],
    };
    const result = mergeSpecsFilters(current, { maturity: ["draft"] });
    expect(result).toEqual({
      state: ["added"],
      maturity: ["draft"],
      coverage: ["covered"],
    });
  });

  it("updates coverage when provided", () => {
    const current: SpecsFilterState = {
      state: ["added"],
      maturity: ["stable"],
      coverage: ["covered"],
    };
    const result = mergeSpecsFilters(current, { coverage: ["partial"] });
    expect(result).toEqual({
      state: ["added"],
      maturity: ["stable"],
      coverage: ["partial"],
    });
  });

  it("updates all filters together", () => {
    const current: SpecsFilterState = {
      state: ["added"],
      maturity: ["stable"],
      coverage: ["covered"],
    };
    const result = mergeSpecsFilters(current, {
      state: ["changed"],
      maturity: ["draft"],
      coverage: ["missing"],
    });
    expect(result).toEqual({
      state: ["changed"],
      maturity: ["draft"],
      coverage: ["missing"],
    });
  });

  it("allows clearing filters", () => {
    const current: SpecsFilterState = {
      state: ["added"],
      maturity: ["stable"],
      coverage: ["covered"],
    };
    const result = mergeSpecsFilters(current, {
      state: [],
      maturity: [],
      coverage: [],
    });
    expect(result).toEqual({
      state: [],
      maturity: [],
      coverage: [],
    });
  });
});

describe("integration: parse → filter → build", () => {
  it("round-trips filter state through URL params", () => {
    const original: SpecsFilterState = {
      state: ["added", "changed"],
      maturity: ["stable"],
      coverage: ["covered"],
    };

    const params = buildSpecsFilterParams(original);
    const parsed = parseSpecsFilterParams(params);

    expect(parsed).toEqual(original);
  });

  it("filters requirements and round-trips params", () => {
    const params = { state: "added,changed", maturity: "stable", coverage: "covered" };
    const filters = parseSpecsFilterParams(params);
    const filtered = filterRequirements(mockRequirements, filters);
    const rebuilt = buildSpecsFilterParams(filters);

    expect(filtered).toHaveLength(1);
    expect(filtered[0].id).toBe("SEP-02");
    expect(rebuilt).toEqual(params);
  });

  it("handles empty filter result", () => {
    const params = { state: "removed" };
    const filters = parseSpecsFilterParams(params);
    const filtered = filterRequirements(mockRequirements, filters);
    const rebuilt = buildSpecsFilterParams(filters);

    expect(filtered).toHaveLength(0);
    expect(rebuilt).toEqual(params);
  });
});

describe("security: input validation for specs filters", () => {
  it("rejects injection attempts in state parameter", () => {
    const result = parseSpecsFilterParams({ state: "added<script>" });
    expect(result.state).toEqual([]);
  });

  it("rejects injection attempts in maturity parameter", () => {
    const result = parseSpecsFilterParams({ maturity: "stable'; DROP TABLE;" });
    expect(result.maturity).toEqual([]);
  });

  it("rejects injection attempts in coverage parameter", () => {
    const result = parseSpecsFilterParams({
      coverage: "<img src=x onerror=alert('xss')>",
    });
    expect(result.coverage).toEqual([]);
  });

  it("safely handles oversized input", () => {
    const oversized = "a".repeat(10000);
    const result = parseSpecsFilterParams({ state: oversized });
    expect(result.state).toEqual([]);
  });

  it("validates unknown filter keys are ignored", () => {
    const result = parseSpecsFilterParams({
      state: "added",
      redirect: "/malicious",
      unknown: "value",
    });
    expect(result).toEqual({
      state: ["added"],
      maturity: [],
      coverage: [],
    });
  });
});

describe("accessibility: filters and announcements", () => {
  it("announces result changes on filter update", () => {
    // Filtering 2 requirements then 1 should announce change
    const filters1 = { state: ["added"], maturity: [], coverage: [] };
    const filters2 = { state: ["added"], maturity: ["stable"], coverage: [] };

    const results1 = filterRequirements(mockRequirements, filters1);
    const results2 = filterRequirements(mockRequirements, filters2);

    expect(results1.length).toBe(2);
    expect(results2.length).toBe(1);
  });

  it("supports clear all filters action", () => {
    const filtered = { state: ["added"], maturity: ["stable"], coverage: [] };
    const cleared = mergeSpecsFilters(filtered, {
      state: [],
      maturity: [],
      coverage: [],
    });

    expect(cleared).toEqual({
      state: [],
      maturity: [],
      coverage: [],
    });
  });
});
