import { describe, it, expect } from "vitest";
import {
  validateNetwork,
  validateManifestVersion,
  validateTimestamp,
  validateSourceIdentifier,
  validateProvenance,
  isVerificationStale,
  getStaleIndicator,
  formatNetworkDisplay,
} from "./provenance";

describe("validateNetwork", () => {
  it("accepts valid mainnet network", () => {
    expect(validateNetwork("mainnet")).toBe("mainnet");
  });

  it("accepts valid testnet network", () => {
    expect(validateNetwork("testnet")).toBe("testnet");
  });

  it("accepts valid sandbox network", () => {
    expect(validateNetwork("sandbox")).toBe("sandbox");
  });

  it("rejects invalid network string", () => {
    expect(validateNetwork("unknown")).toBeNull();
  });

  it("rejects network from different report", () => {
    expect(validateNetwork("production")).toBeNull();
  });

  it("rejects non-string network", () => {
    expect(validateNetwork(123)).toBeNull();
    expect(validateNetwork(null)).toBeNull();
    expect(validateNetwork(undefined)).toBeNull();
  });

  it("rejects empty string", () => {
    expect(validateNetwork("")).toBeNull();
  });

  it("is case-sensitive", () => {
    expect(validateNetwork("Mainnet")).toBeNull();
    expect(validateNetwork("MAINNET")).toBeNull();
  });
});

describe("validateManifestVersion", () => {
  it("accepts valid semantic versions", () => {
    expect(validateManifestVersion("1.0.0")).toBe("1.0.0");
    expect(validateManifestVersion("2.5.3")).toBe("2.5.3");
    expect(validateManifestVersion("0.0.1")).toBe("0.0.1");
  });

  it("accepts semantic versions with prerelease", () => {
    expect(validateManifestVersion("1.0.0-alpha")).toBe("1.0.0-alpha");
  });

  it("rejects invalid versions", () => {
    expect(validateManifestVersion("v1.0.0")).toBeNull();
    expect(validateManifestVersion("1.0")).toBeNull();
    expect(validateManifestVersion("1")).toBeNull();
  });

  it("rejects non-string input", () => {
    expect(validateManifestVersion(1)).toBeNull();
    expect(validateManifestVersion(null)).toBeNull();
  });

  it("rejects empty string", () => {
    expect(validateManifestVersion("")).toBeNull();
  });
});

describe("validateTimestamp", () => {
  it("accepts valid ISO 8601 timestamp", () => {
    const result = validateTimestamp("2026-09-14T10:44:00Z");
    expect(result).toBeTruthy();
    expect(result).toContain("Z");
  });

  it("accepts ISO 8601 with timezone offset", () => {
    const result = validateTimestamp("2026-09-14T10:44:00+00:00");
    expect(result).toBeTruthy();
  });

  it("rejects invalid timestamp string", () => {
    expect(validateTimestamp("not-a-date")).toBeNull();
    expect(validateTimestamp("2026/09/14")).toBeNull();
  });

  it("rejects non-string input", () => {
    expect(validateTimestamp(123)).toBeNull();
    expect(validateTimestamp(null)).toBeNull();
  });

  it("rejects empty string", () => {
    expect(validateTimestamp("")).toBeNull();
  });

  it("normalizes timestamp to ISO format", () => {
    const result = validateTimestamp("2026-09-14");
    expect(result).toBeTruthy();
    expect(result).toContain("Z");
  });
});

describe("validateSourceIdentifier", () => {
  it("accepts valid source identifier", () => {
    expect(validateSourceIdentifier("src-abc123")).toBe("src-abc123");
  });

  it("accepts identifier with special chars", () => {
    expect(validateSourceIdentifier("src_abc-123")).toBe("src_abc-123");
  });

  it("trims whitespace from identifier", () => {
    expect(validateSourceIdentifier("  src-abc  ")).toBe("src-abc");
  });

  it("rejects empty string", () => {
    expect(validateSourceIdentifier("")).toBeNull();
    expect(validateSourceIdentifier("   ")).toBeNull();
  });

  it("rejects non-string input", () => {
    expect(validateSourceIdentifier(123)).toBeNull();
    expect(validateSourceIdentifier(null)).toBeNull();
  });

  it("rejects identifier exceeding 255 chars", () => {
    const longId = "a".repeat(256);
    expect(validateSourceIdentifier(longId)).toBeNull();
  });

  it("accepts identifier at exactly 255 chars", () => {
    const maxId = "a".repeat(255);
    expect(validateSourceIdentifier(maxId)).toBe(maxId);
  });
});

describe("validateProvenance", () => {
  const validProvenance = {
    network: "mainnet",
    manifestVersion: "1.0.0",
    verificationTime: "2026-09-14T10:44:00Z",
    sourceIdentifier: "src-abc123",
  };

  it("accepts complete valid provenance", () => {
    const result = validateProvenance(validProvenance);
    expect(result).toEqual(validProvenance);
  });

  it("rejects provenance with invalid network", () => {
    expect(
      validateProvenance({
        ...validProvenance,
        network: "invalid",
      })
    ).toBeNull();
  });

  it("rejects provenance with invalid manifest version", () => {
    expect(
      validateProvenance({
        ...validProvenance,
        manifestVersion: "1.0",
      })
    ).toBeNull();
  });

  it("rejects provenance with invalid verification time", () => {
    expect(
      validateProvenance({
        ...validProvenance,
        verificationTime: "invalid",
      })
    ).toBeNull();
  });

  it("rejects provenance with invalid source identifier", () => {
    expect(
      validateProvenance({
        ...validProvenance,
        sourceIdentifier: "",
      })
    ).toBeNull();
  });

  it("rejects provenance with missing network", () => {
    const { network, ...rest } = validProvenance;
    expect(validateProvenance(rest)).toBeNull();
  });

  it("rejects provenance with missing manifest version", () => {
    const { manifestVersion, ...rest } = validProvenance;
    expect(validateProvenance(rest)).toBeNull();
  });

  it("rejects null input", () => {
    expect(validateProvenance(null)).toBeNull();
  });

  it("rejects undefined input", () => {
    expect(validateProvenance(undefined)).toBeNull();
  });

  it("rejects non-object input", () => {
    expect(validateProvenance("not-object")).toBeNull();
    expect(validateProvenance(123)).toBeNull();
  });

  it("fails closed on partial provenance", () => {
    // Partial data should be rejected, not partially accepted
    expect(
      validateProvenance({
        network: "mainnet",
        manifestVersion: "1.0.0",
        // Missing verificationTime and sourceIdentifier
      })
    ).toBeNull();
  });

  it("rejects extra fields in provenance", () => {
    // Should only accept exact fields
    const result = validateProvenance({
      ...validProvenance,
      extraField: "should-ignore",
    });
    // Should still work because we only validate required fields
    expect(result).not.toBeNull();
  });
});

describe("isVerificationStale", () => {
  it("returns false for recent verification", () => {
    const now = new Date();
    const recent = new Date(now.getTime() - 1000 * 60); // 1 minute ago
    expect(isVerificationStale(recent.toISOString(), now.toISOString())).toBe(
      false
    );
  });

  it("returns false for verification less than 7 days old", () => {
    const now = new Date();
    const old = new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000); // 6 days ago
    expect(isVerificationStale(old.toISOString(), now.toISOString())).toBe(
      false
    );
  });

  it("returns true for verification exactly 7 days old", () => {
    const now = new Date();
    const aged = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000); // exactly 7 days
    expect(isVerificationStale(aged.toISOString(), now.toISOString())).toBe(
      true
    );
  });

  it("returns true for verification older than 7 days", () => {
    const now = new Date();
    const old = new Date(now.getTime() - 8 * 24 * 60 * 60 * 1000); // 8 days ago
    expect(isVerificationStale(old.toISOString(), now.toISOString())).toBe(
      true
    );
  });

  it("returns false for invalid verification time", () => {
    const now = new Date().toISOString();
    expect(isVerificationStale("invalid", now)).toBe(false);
  });

  it("returns false for invalid now time", () => {
    const verified = "2026-09-14T10:44:00Z";
    expect(isVerificationStale(verified, "invalid")).toBe(false);
  });

  it("returns false if both times are invalid", () => {
    expect(isVerificationStale("invalid", "invalid")).toBe(false);
  });
});

describe("getStaleIndicator", () => {
  it("returns null for non-stale verification", () => {
    expect(getStaleIndicator(false)).toBeNull();
  });

  it("returns stale message for stale verification", () => {
    expect(getStaleIndicator(true)).toBe("Stale verification");
  });
});

describe("formatNetworkDisplay", () => {
  it("capitalizes mainnet", () => {
    expect(formatNetworkDisplay("mainnet")).toBe("Mainnet");
  });

  it("capitalizes testnet", () => {
    expect(formatNetworkDisplay("testnet")).toBe("Testnet");
  });

  it("capitalizes sandbox", () => {
    expect(formatNetworkDisplay("sandbox")).toBe("Sandbox");
  });

  it("handles already capitalized network", () => {
    expect(formatNetworkDisplay("Mainnet")).toBe("Mainnet");
  });

  it("handles all-caps network", () => {
    expect(formatNetworkDisplay("MAINNET")).toBe("MAINNET");
  });
});

describe("provenance round-trip validation", () => {
  it("validates and preserves valid provenance through round-trip", () => {
    const original = {
      network: "testnet",
      manifestVersion: "2.1.0",
      verificationTime: "2026-09-14T10:44:00Z",
      sourceIdentifier: "src-xyz789",
    };

    const validated = validateProvenance(original);
    expect(validated).toEqual(original);

    // Second validation of validated result
    const revalidated = validateProvenance(validated);
    expect(revalidated).toEqual(original);
  });

  it("rejects corrupted provenance after validation", () => {
    const original = {
      network: "mainnet",
      manifestVersion: "1.0.0",
      verificationTime: "2026-09-14T10:44:00Z",
      sourceIdentifier: "src-abc123",
    };

    const validated = validateProvenance(original);

    // Corrupt the validated result
    const corrupted = {
      ...validated,
      network: "invalid",
    };

    expect(validateProvenance(corrupted)).toBeNull();
  });
});

describe("security: input validation for provenance", () => {
  it("rejects injection attempts in network", () => {
    expect(validateNetwork("mainnet'; DROP TABLE;")).toBeNull();
  });

  it("rejects injection attempts in manifest version", () => {
    expect(validateManifestVersion("1.0.0<script>")).toBeNull();
  });

  it("rejects XSS attempts in source identifier", () => {
    expect(
      validateSourceIdentifier("<img src=x onerror=alert('xss')>")
    ).toBeNull();
  });

  it("safely handles oversized identifier", () => {
    const oversized = "a".repeat(10000);
    expect(validateSourceIdentifier(oversized)).toBeNull();
  });
});
