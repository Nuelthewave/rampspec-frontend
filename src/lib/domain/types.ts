export type Project = { id: string; name: string; slug: string; environment: "sandbox" | "production"; targetCount: number; lastRun: string; readiness: "ready" | "attention" | "blocked" };
export type Target = { id: string; projectId: string; name: string; url: string; kind: "web" | "api"; ownership: "verified" | "pending" | "failed"; status: "active" | "paused" };
export type Suite = { id: string; name: string; description: string; risk: "low" | "medium" | "high"; testCount: number };
export type Finding = { id: string; title: string; severity: "critical" | "high" | "medium" | "low"; status: "open" | "accepted" | "resolved"; evidenceCount: number };
export type Report = { id: string; title: string; outcome: "ready" | "attention" | "blocked"; checks: number; findings: number; coverage: number; generated: string; runId: string; signed: boolean };

/**
 * Evidence verification provenance - read-only data issued by backend.
 * Never computed, edited, defaulted, or inferred client-side.
 */
export type EvidenceProvenance = {
  network: string; // Network identifier (allowlist: "mainnet", "testnet", "sandbox")
  manifestVersion: string; // Semantic version of the manifest (e.g., "1.0.0")
  verificationTime: string; // ISO 8601 timestamp
  sourceIdentifier: string; // Backend-issued source identifier
};

/**
 * Evidence artifact with optional provenance.
 * If provenance is missing or malformed, show "unavailable" state.
 */
export type EvidenceArtifact = {
  id: string;
  filename: string;
  kind: "request" | "response" | "screenshot" | "other";
  sealed: boolean;
  provenance?: EvidenceProvenance; // Optional - may be missing or stale
  isStale?: boolean; // Marked stale by backend or exceeds threshold
};
