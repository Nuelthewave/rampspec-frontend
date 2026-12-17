"use client";
import { useState, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { StatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import { buildFilterParams, parseFilterParams, type FilterState } from "@/lib/reports/filters";

export default function FindingPage({
  params,
}: {
  params: Promise<{ reportId: string; findingId: string }>;
}) {
  const { reportId, findingId } = require("use-sync-external-store/shim").useServerValue(params);
  const [status, setStatus] = useState("open");
  const searchParams = useSearchParams();
  const router = useRouter();
  const backLinkRef = useRef<HTMLAnchorElement>(null);

  // Parse filters from URL to preserve them
  const filters = parseFilterParams(Object.fromEntries(searchParams));

  // Build the return link with preserved filters
  const getBackLink = () => {
    const filterParams = buildFilterParams(filters);
    const query = new URLSearchParams();

    // Add filter parameters
    Object.entries(filterParams).forEach(([key, value]) => {
      query.set(key, value);
    });

    const queryString = query.toString();
    return `/reports/${reportId}${queryString ? `?${queryString}` : ""}`;
  };

  const backLink = getBackLink();

  // Handle finding link click to focus back on it when returning
  const handleBeforeNavigateBack = () => {
    // Store which finding was clicked for focus restoration
    sessionStorage.setItem(
      `finding-${reportId}-${findingId}`,
      new Date().toISOString()
    );
  };

  return (
    <AppShell title="Finding detail" description="Review evidence and record a triage decision.">
      <div className="mb-4">
        <a
          ref={backLinkRef}
          href={backLink}
          onClick={handleBeforeNavigateBack}
          className="text-sm text-accent hover:underline"
        >
          ← Back to report {filters.severity.length > 0 || filters.status.length > 0 ? "(with filters applied)" : ""}
        </a>
      </div>

      <article className="max-w-3xl rounded-lg border border-line bg-surface p-6 shadow-panel">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm text-muted">F-101 · High severity</p>
            <h2 className="mt-1 text-xl font-bold">
              Refund webhook retries are not bounded
            </h2>
          </div>
          <StatusBadge
            status={
              status === "resolved"
                ? "success"
                : status === "accepted"
                  ? "warning"
                  : "danger"
            }
          >
            {status}
          </StatusBadge>
        </div>

        <dl className="mt-6 grid gap-4 border-y border-line py-5 text-sm md:grid-cols-3">
          <div>
            <dt className="text-muted">First observed</dt>
            <dd className="mt-1 font-medium">14 Sep 2026</dd>
          </div>
          <div>
            <dt className="text-muted">Evidence</dt>
            <dd className="mt-1 font-medium">4 artifacts</dd>
          </div>
          <div>
            <dt className="text-muted">Owner</dt>
            <dd className="mt-1 font-medium">Payments team</dd>
          </div>
        </dl>

        <div className="mt-6">
          <label className="block text-sm font-semibold">
            Reviewer note
            <textarea
              className="mt-2 min-h-28 w-full rounded-md border border-line p-3 font-normal"
              placeholder="Record context for the next reviewer"
            />
          </label>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <button
            onClick={() => setStatus("accepted")}
            className="rounded-md border border-line px-3 py-2 text-sm font-semibold"
          >
            Accept risk
          </button>
          <button
            onClick={() => setStatus("resolved")}
            className="rounded-md bg-accent px-3 py-2 text-sm font-semibold text-white"
          >
            Mark resolved
          </button>
        </div>
      </article>
    </AppShell>
  );
}
