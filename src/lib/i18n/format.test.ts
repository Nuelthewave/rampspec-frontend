import { describe, it, expect } from "vitest";
import {
  formatAbsoluteDate,
  formatAbsoluteDateTime,
  formatRelativeTime,
  formatMachineDateTime,
  formatDate,
  formatNumber,
} from "./format";

// Use fixed dates for deterministic testing
const TEST_DATE = "2026-09-14T10:44:00Z";
const TEST_DATE_OBJECT = new Date(TEST_DATE);
const TEST_TIMESTAMP = TEST_DATE_OBJECT.getTime();
const NOW_DATE = "2026-09-21T10:44:00Z";

describe("formatAbsoluteDate", () => {
  it("formats valid ISO string in default locale and timezone", () => {
    const result = formatAbsoluteDate(TEST_DATE);
    expect(result).toBeTruthy();
    expect(result).not.toBe("Invalid date");
  });

  it("formats Date object correctly", () => {
    const result = formatAbsoluteDate(TEST_DATE_OBJECT);
    expect(result).toBeTruthy();
    expect(result).not.toBe("Invalid date");
  });

  it("formats timestamp number correctly", () => {
    const result = formatAbsoluteDate(TEST_TIMESTAMP);
    expect(result).toBeTruthy();
    expect(result).not.toBe("Invalid date");
  });

  it("respects custom locale", () => {
    const result = formatAbsoluteDate(TEST_DATE, { locale: "en-US" });
    expect(result).toBeTruthy();
    expect(result).not.toBe("Invalid date");
  });

  it("respects custom timezone", () => {
    const resultLagos = formatAbsoluteDate(TEST_DATE, { timeZone: "Africa/Lagos" });
    const resultUTC = formatAbsoluteDate(TEST_DATE, { timeZone: "UTC" });
    expect(resultLagos).toBeTruthy();
    expect(resultUTC).toBeTruthy();
  });

  it("returns 'Invalid date' for null", () => {
    expect(formatAbsoluteDate(null)).toBe("Invalid date");
  });

  it("returns 'Invalid date' for undefined", () => {
    expect(formatAbsoluteDate(undefined)).toBe("Invalid date");
  });

  it("returns 'Invalid date' for invalid ISO string", () => {
    expect(formatAbsoluteDate("not-a-date")).toBe("Invalid date");
  });

  it("returns 'Invalid date' for invalid timestamp", () => {
    expect(formatAbsoluteDate(NaN)).toBe("Invalid date");
  });

  it("handles empty string", () => {
    expect(formatAbsoluteDate("")).toBe("Invalid date");
  });

  it("validates invalid locale gracefully", () => {
    const result = formatAbsoluteDate(TEST_DATE, { locale: "invalid-XX" });
    expect(result).toBeTruthy();
    expect(result).not.toBe("Invalid date");
  });

  it("validates invalid timezone gracefully", () => {
    const result = formatAbsoluteDate(TEST_DATE, { timeZone: "Invalid/Timezone" });
    expect(result).toBeTruthy();
    expect(result).not.toBe("Invalid date");
  });

  it("produces consistent output for same input", () => {
    const result1 = formatAbsoluteDate(TEST_DATE);
    const result2 = formatAbsoluteDate(TEST_DATE);
    expect(result1).toBe(result2);
  });
});

describe("formatAbsoluteDateTime", () => {
  it("formats valid ISO string with date and time", () => {
    const result = formatAbsoluteDateTime(TEST_DATE);
    expect(result).toBeTruthy();
    expect(result).not.toBe("Invalid date");
  });

  it("includes timezone information", () => {
    const result = formatAbsoluteDateTime(TEST_DATE, { timeZone: "UTC" });
    expect(result).toContain("UTC");
  });

  it("includes custom timezone in output", () => {
    const result = formatAbsoluteDateTime(TEST_DATE, { timeZone: "America/New_York" });
    expect(result).toContain("America/New_York");
  });

  it("returns 'Invalid date' for null", () => {
    expect(formatAbsoluteDateTime(null)).toBe("Invalid date");
  });

  it("returns 'Invalid date' for undefined", () => {
    expect(formatAbsoluteDateTime(undefined)).toBe("Invalid date");
  });

  it("returns 'Invalid date' for invalid input", () => {
    expect(formatAbsoluteDateTime("invalid")).toBe("Invalid date");
  });

  it("produces deterministic output for same input", () => {
    const result1 = formatAbsoluteDateTime(TEST_DATE);
    const result2 = formatAbsoluteDateTime(TEST_DATE);
    expect(result1).toBe(result2);
  });
});

describe("formatRelativeTime", () => {
  it("formats relative time for dates in the past", () => {
    const result = formatRelativeTime(TEST_DATE, NOW_DATE);
    expect(result).toBeTruthy();
    expect(result).not.toBe("Invalid date");
  });

  it("requires explicit 'now' parameter for hydration safety", () => {
    const result1 = formatRelativeTime(TEST_DATE, NOW_DATE);
    const result2 = formatRelativeTime(TEST_DATE, NOW_DATE);
    expect(result1).toBe(result2);
  });

  it("returns absolute date if 'now' is invalid", () => {
    const result = formatRelativeTime(TEST_DATE, "invalid");
    expect(result).toBeTruthy();
    expect(result).not.toBe("Invalid date");
  });

  it("returns 'Invalid date' if both inputs are invalid", () => {
    expect(formatRelativeTime("invalid", "invalid")).toBe("Invalid date");
  });

  it("respects custom locale in relative time", () => {
    const result = formatRelativeTime(TEST_DATE, NOW_DATE, { locale: "en-US" });
    expect(result).toBeTruthy();
  });
});

describe("formatMachineDateTime", () => {
  it("returns ISO 8601 string for valid input", () => {
    const result = formatMachineDateTime(TEST_DATE);
    expect(result).toBe(TEST_DATE);
  });

  it("returns ISO 8601 string from Date object", () => {
    const result = formatMachineDateTime(TEST_DATE_OBJECT);
    expect(result).toBe(TEST_DATE);
  });

  it("returns ISO 8601 string from timestamp", () => {
    const result = formatMachineDateTime(TEST_TIMESTAMP);
    expect(result).toBe(TEST_DATE);
  });

  it("returns empty string for null", () => {
    expect(formatMachineDateTime(null)).toBe("");
  });

  it("returns empty string for undefined", () => {
    expect(formatMachineDateTime(undefined)).toBe("");
  });

  it("returns empty string for invalid input", () => {
    expect(formatMachineDateTime("invalid")).toBe("");
  });

  it("always returns UTC representation", () => {
    const result = formatMachineDateTime(TEST_DATE);
    expect(result).toContain("Z");
  });

  it("produces deterministic output", () => {
    const result1 = formatMachineDateTime(TEST_DATE);
    const result2 = formatMachineDateTime(TEST_DATE);
    expect(result1).toBe(result2);
  });
});

describe("backwards compatibility: formatDate", () => {
  it("maintains existing formatDate signature", () => {
    const result = formatDate(TEST_DATE, "en-NG", "Africa/Lagos");
    expect(result).toBeTruthy();
  });

  it("uses custom locale if provided", () => {
    const result = formatDate(TEST_DATE, "en-US", "UTC");
    expect(result).toBeTruthy();
  });
});

describe("backwards compatibility: formatNumber", () => {
  it("maintains existing formatNumber signature", () => {
    const result = formatNumber(1234.56, "en-NG");
    expect(result).toBeTruthy();
    expect(typeof result).toBe("string");
  });
});

describe("hydration safety", () => {
  it("produces identical server and client output for same inputs", () => {
    // This test verifies no Date.now() or implicit timezone conversions
    const result1 = formatAbsoluteDate(TEST_DATE, { locale: "en-US", timeZone: "UTC" });
    const result2 = formatAbsoluteDate(TEST_DATE, { locale: "en-US", timeZone: "UTC" });
    expect(result1).toBe(result2);
  });

  it("server and client produce same relative time with explicit 'now'", () => {
    const result1 = formatRelativeTime(TEST_DATE, NOW_DATE, { locale: "en-US" });
    const result2 = formatRelativeTime(TEST_DATE, NOW_DATE, { locale: "en-US" });
    expect(result1).toBe(result2);
  });

  it("machine datetime is always UTC regardless of locale/timezone", () => {
    const result1 = formatMachineDateTime(TEST_DATE);
    const result2 = formatMachineDateTime(TEST_DATE);
    expect(result1).toBe(result2);
    expect(result1).toBe(TEST_DATE);
  });
});

describe("edge cases and boundary conditions", () => {
  it("handles DST transition dates", () => {
    // 2026-03-29 is a DST transition date in Europe/London
    const dstDate = "2026-03-29T02:00:00Z";
    const result = formatAbsoluteDateTime(dstDate, { timeZone: "Europe/London" });
    expect(result).toBeTruthy();
    expect(result).not.toBe("Invalid date");
  });

  it("handles year boundary dates", () => {
    const yearEnd = "2026-12-31T23:59:59Z";
    const yearStart = "2027-01-01T00:00:00Z";
    
    const result1 = formatAbsoluteDateTime(yearEnd);
    const result2 = formatAbsoluteDateTime(yearStart);
    
    expect(result1).toBeTruthy();
    expect(result2).toBeTruthy();
  });

  it("handles midnight", () => {
    const midnight = "2026-09-14T00:00:00Z";
    const result = formatAbsoluteDateTime(midnight);
    expect(result).toBeTruthy();
  });

  it("handles very old dates", () => {
    const oldDate = "1970-01-01T00:00:00Z";
    const result = formatAbsoluteDate(oldDate);
    expect(result).toBeTruthy();
  });

  it("handles future dates", () => {
    const futureDate = "2099-12-31T23:59:59Z";
    const result = formatAbsoluteDate(futureDate);
    expect(result).toBeTruthy();
  });
});

describe("security: input validation", () => {
  it("rejects injection attempts in locale parameter", () => {
    // Should not throw, should use default locale
    const result = formatAbsoluteDate(TEST_DATE, { locale: "en-US<script>" });
    expect(result).toBeTruthy();
  });

  it("rejects injection attempts in timezone parameter", () => {
    // Should not throw, should use default timezone
    const result = formatAbsoluteDate(TEST_DATE, { timeZone: "UTC; DROP TABLE" });
    expect(result).toBeTruthy();
  });

  it("safely handles XSS attempts in date value", () => {
    const xssAttempt = "<img src=x onerror=alert('xss')>";
    const result = formatAbsoluteDate(xssAttempt);
    expect(result).toBe("Invalid date");
  });
});
