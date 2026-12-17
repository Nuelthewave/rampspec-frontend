import type { EvidenceProvenance } from "@/lib/domain/types";

/**
 * Valid networks - allowlist for display validation.
 * Never default a missing network to a guess.
 */
const VALID_NETWORKS = new Set(["mainnet", "testnet", "sandbox"]);

/**
 * Stale verification threshold: 7 days in milliseconds.
 */
const STALE_THRESHOLD_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Validates network value against allowlist.
 * Returns the network if valid, null otherwise.
 */
export function validateNetwork(network: unknown): string | null {
  if (typeof network !== "string" || !VALID_NETWORKS.has(network)) {
    return null;
  }
  return network;
}

/**
 * Validates manifest version as semantic version.
 * Format: X.Y.Z where X, Y, Z are integers.
 */
export function validateManifestVersion(version: unknown): string | null {
  if (typeof version !== "string") return null;
  if (!/^\d+\.\d+\.\d+/.test(version)) return null;
  return version;
}

/**
 * Validates ISO 8601 timestamp string.
 */
export function validateTimestamp(timestamp: unknown): string | null {
  if (typeof timestamp !== "string") return null;
  try {
    const date = new Date(timestamp);
    if (isNaN(date.getTime())) return null;
    // Verify it's a valid ISO string
    const iso = date.toISOString();
    return iso;
  } catch {
    return null;
  }
}

/**
 * Validates source identifier - non-empty string, max 255 chars.
 */
export function validateSourceIdentifier(identifier: unknown): string | null {
  if (typeof identifier !== "string" || identifier.trim().length === 0) {
    return null;
  }
  if (identifier.length > 255) return null;
  return identifier.trim();
}

/**
 * Validates complete provenance object.
 * Returns null if any required field is missing or malformed.
 * Fail-closed: partial or corrupted provenance is rejected entirely.
 */
export function validateProvenance(
  provenance: unknown
): EvidenceProvenance | null {
  if (!provenance || typeof provenance !== "object") return null;

  const p = provenance as Record<string, unknown>;

  const network = validateNetwork(p.network);
  if (!network) return null;

  const manifestVersion = validateManifestVersion(p.manifestVersion);
  if (!manifestVersion) return null;

  const verificationTime = validateTimestamp(p.verificationTime);
  if (!verificationTime) return null;

  const sourceIdentifier = validateSourceIdentifier(p.sourceIdentifier);
  if (!sourceIdentifier) return null;

  return {
    network,
    manifestVersion,
    verificationTime,
    sourceIdentifier,
  };
}

/**
 * Checks if verification is stale based on timestamp.
 * Returns true if older than STALE_THRESHOLD_MS.
 */
export function isVerificationStale(
  verificationTime: string,
  nowTime: string = new Date().toISOString()
): boolean {
  try {
    const verifyDate = new Date(verificationTime);
    const nowDate = new Date(nowTime);

    if (isNaN(verifyDate.getTime()) || isNaN(nowDate.getTime())) {
      return false;
    }

    const diffMs = nowDate.getTime() - verifyDate.getTime();
    return diffMs > STALE_THRESHOLD_MS;
  } catch {
    return false;
  }
}

/**
 * Returns stale indicator text if verification is stale.
 */
export function getStaleIndicator(isStale: boolean): string | null {
  return isStale ? "Stale verification" : null;
}

/**
 * Formats network display name from identifier.
 * Maps: "mainnet" → "Mainnet", "testnet" → "Testnet", etc.
 */
export function formatNetworkDisplay(network: string): string {
  return network.charAt(0).toUpperCase() + network.slice(1);
}
