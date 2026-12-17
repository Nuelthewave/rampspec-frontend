"use client";
import { Download, Filter, Flag, AlertTriangle } from "lucide-react";
import { useState } from "react";
import type { EvidenceArtifact } from "@/lib/domain/types";
import {
  validateProvenance,
  isVerificationStale,
  formatNetworkDisplay,
} from "@/lib/evidence/provenance";
import { formatAbsoluteDateTime } from "@/lib/i18n/format";

type EvidenceControlsProps = {
  artifacts?: EvidenceArtifact[];
};

function ProvenanceDisplay({ artifact }: { artifact: EvidenceArtifact }) {
  const [isStale] = useState(() => {
    if (!artifact.provenance) return false;
    return isVerificationStale(artifact.provenance.verificationTime);
  });

  const provenance = artifact.provenance ? validateProvenance(artifact.provenance) : null;

  if (!provenance) {
    return (
      <div className="mt-2 rounded bg-amber-50 p-2 text-xs text-amber-900">
        <p className="font-semibold">Provenance unavailable</p>
        <p className="text-amber-800">
          This evidence verification source could not be determined.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-2 rounded bg-canvas p-2 text-xs">
      <dl className="space-y-1">
        <div className="flex justify-between">
          <dt className="text-muted">Network:</dt>
          <dd className="font-semibold">{formatNetworkDisplay(provenance.network)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted">Manifest:</dt>
          <dd className="font-semibold">{provenance.manifestVersion}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted">Verified:</dt>
          <dd className="font-semibold">
            <time dateTime={provenance.verificationTime}>
              {formatAbsoluteDateTime(provenance.verificationTime)}
            </time>
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted">Source:</dt>
          <dd className="font-mono">{provenance.sourceIdentifier}</dd>
        </div>
        {isStale && (
          <div className="mt-2 flex items-center gap-1 rounded bg-red-50 p-1 text-red-900">
            <AlertTriangle size={12} />
            <span className="font-semibold">Stale verification (7+ days old)</span>
          </div>
        )}
      </dl>
    </div>
  );
}

export function EvidenceControls({ artifacts = [] }: EvidenceControlsProps) {
  const [kind, setKind] = useState("all");

  const filteredArtifacts = artifacts.filter((artifact) => {
    if (kind === "all") return true;
    return artifact.kind === kind;
  });

  return (
    <>
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-line bg-surface p-3">
        <label className="flex items-center gap-2 text-sm">
          <Filter size={15} />
          <span className="sr-only">Evidence type</span>
          <select
            value={kind}
            onChange={(event) => setKind(event.target.value)}
            className="rounded border border-line bg-surface px-2 py-1"
          >
            <option value="all">All evidence</option>
            <option value="request">Requests</option>
            <option value="response">Responses</option>
            <option value="screenshot">Screenshots</option>
          </select>
        </label>
        <button className="ml-auto inline-flex items-center gap-2 rounded-md border border-line px-3 py-2 text-sm font-semibold hover:bg-canvas">
          <Download size={15} />
          Export bundle
        </button>
        <button className="inline-flex items-center gap-2 rounded-md border border-line px-3 py-2 text-sm font-semibold hover:bg-canvas">
          <Flag size={15} />
          Report issue
        </button>
      </div>

      {filteredArtifacts.length > 0 && (
        <div className="mt-5 rounded-lg border border-line bg-surface p-5 shadow-panel">
          <p className="text-sm text-muted">{filteredArtifacts.length} artifacts</p>
          <ul className="mt-4 divide-y divide-line">
            {filteredArtifacts.map((artifact) => (
              <li key={artifact.id} className="py-3">
                <div className="flex items-center justify-between text-sm">
                  <code className="text-xs font-mono">{artifact.filename}</code>
                  <span className="text-xs text-muted">
                    {artifact.sealed ? "Sealed" : "Unsealed"} ·{" "}
                    <time dateTime={new Date().toISOString()}>
                      {formatAbsoluteDateTime(new Date().toISOString())}
                    </time>
                  </span>
                </div>
                <ProvenanceDisplay artifact={artifact} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
