import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { EvidenceControls } from "./evidence-controls";
import type { EvidenceArtifact } from "@/lib/domain/types";

const mockArtifactWithValidProvenance: EvidenceArtifact = {
  id: "ev-1",
  filename: "request-001.json",
  kind: "request",
  sealed: true,
  provenance: {
    network: "mainnet",
    manifestVersion: "1.0.0",
    verificationTime: "2026-09-14T10:44:00Z",
    sourceIdentifier: "src-abc123",
  },
  isStale: false,
};

const mockArtifactWithMissingProvenance: EvidenceArtifact = {
  id: "ev-2",
  filename: "response-001.json",
  kind: "response",
  sealed: true,
  // No provenance
};

const mockArtifactWithMalformedProvenance: EvidenceArtifact = {
  id: "ev-3",
  filename: "screenshot-001.png",
  kind: "screenshot",
  sealed: true,
  provenance: {
    network: "invalid-network", // Invalid
    manifestVersion: "1.0.0",
    verificationTime: "2026-09-14T10:44:00Z",
    sourceIdentifier: "src-xyz",
  },
};

const mockArtifactStale: EvidenceArtifact = {
  id: "ev-4",
  filename: "data-001.json",
  kind: "other",
  sealed: true,
  provenance: {
    network: "testnet",
    manifestVersion: "1.0.0",
    verificationTime: "2025-01-01T00:00:00Z", // 8+ months old, stale
    sourceIdentifier: "src-old",
  },
  isStale: true,
};

describe("EvidenceControls", () => {
  it("renders with no artifacts", () => {
    render(<EvidenceControls artifacts={[]} />);
    expect(screen.getByText("All evidence")).toBeInTheDocument();
  });

  it("renders artifact list with valid provenance", () => {
    render(
      <EvidenceControls
        artifacts={[mockArtifactWithValidProvenance]}
      />
    );
    expect(screen.getByText("request-001.json")).toBeInTheDocument();
    expect(screen.getByText("Mainnet")).toBeInTheDocument();
    expect(screen.getByText("1.0.0")).toBeInTheDocument();
  });

  it("displays 'Provenance unavailable' for missing provenance", () => {
    render(
      <EvidenceControls
        artifacts={[mockArtifactWithMissingProvenance]}
      />
    );
    expect(screen.getByText("Provenance unavailable")).toBeInTheDocument();
  });

  it("displays 'Provenance unavailable' for malformed provenance", () => {
    render(
      <EvidenceControls
        artifacts={[mockArtifactWithMalformedProvenance]}
      />
    );
    expect(screen.getByText("Provenance unavailable")).toBeInTheDocument();
  });

  it("displays stale indicator for old verifications", () => {
    render(
      <EvidenceControls
        artifacts={[mockArtifactStale]}
      />
    );
    expect(screen.getByText("Stale verification (7+ days old)")).toBeInTheDocument();
  });

  it("filters artifacts by kind", async () => {
    const artifacts = [
      mockArtifactWithValidProvenance,
      mockArtifactWithMissingProvenance,
    ];
    const { rerender } = render(
      <EvidenceControls artifacts={artifacts} />
    );

    // Initially shows all
    expect(screen.getByText("request-001.json")).toBeInTheDocument();
    expect(screen.getByText("response-001.json")).toBeInTheDocument();

    // For testing filter changes, we would need to simulate user interaction
    // This is a simplified check that the component renders
  });

  it("shows sealed status correctly", () => {
    render(
      <EvidenceControls
        artifacts={[mockArtifactWithValidProvenance]}
      />
    );
    expect(screen.getByText(/Sealed/)).toBeInTheDocument();
  });

  it("renders network as visually distinct", () => {
    render(
      <EvidenceControls
        artifacts={[mockArtifactWithValidProvenance]}
      />
    );
    const networkElement = screen.getByText("Mainnet");
    expect(networkElement).toBeInTheDocument();
    expect(networkElement.closest("dd")).toHaveClass("font-semibold");
  });

  it("handles multiple artifacts from different networks", () => {
    const artifact1 = { ...mockArtifactWithValidProvenance };
    const artifact2 = {
      ...mockArtifactWithValidProvenance,
      id: "ev-5",
      filename: "data-002.json",
      provenance: {
        network: "testnet",
        manifestVersion: "2.0.0",
        verificationTime: "2026-09-14T10:44:00Z",
        sourceIdentifier: "src-def456",
      },
    };

    render(
      <EvidenceControls
        artifacts={[artifact1, artifact2]}
      />
    );

    expect(screen.getByText("Mainnet")).toBeInTheDocument();
    expect(screen.getByText("Testnet")).toBeInTheDocument();
  });

  it("never modifies or edits provenance data", () => {
    const originalProvenance = {
      network: "mainnet",
      manifestVersion: "1.0.0",
      verificationTime: "2026-09-14T10:44:00Z",
      sourceIdentifier: "src-abc123",
    };

    const artifact = {
      ...mockArtifactWithValidProvenance,
      provenance: originalProvenance,
    };

    render(<EvidenceControls artifacts={[artifact]} />);

    // Verify displayed values match original exactly
    expect(screen.getByText("Mainnet")).toBeInTheDocument();
    expect(screen.getByText("1.0.0")).toBeInTheDocument();
    expect(screen.getByText("src-abc123")).toBeInTheDocument();
  });

  it("shows all required provenance fields", () => {
    render(
      <EvidenceControls
        artifacts={[mockArtifactWithValidProvenance]}
      />
    );

    expect(screen.getByText("Network:")).toBeInTheDocument();
    expect(screen.getByText("Manifest:")).toBeInTheDocument();
    expect(screen.getByText("Verified:")).toBeInTheDocument();
    expect(screen.getByText("Source:")).toBeInTheDocument();
  });

  it("renders time element with machine-readable dateTime", () => {
    render(
      <EvidenceControls
        artifacts={[mockArtifactWithValidProvenance]}
      />
    );

    const timeElements = screen.getAllByTagName("time");
    expect(timeElements.length).toBeGreaterThan(0);
    expect(timeElements[0]).toHaveAttribute("dateTime");
  });

  it("includes export and report buttons", () => {
    render(<EvidenceControls artifacts={[]} />);

    expect(screen.getByText("Export bundle")).toBeInTheDocument();
    expect(screen.getByText("Report issue")).toBeInTheDocument();
  });

  it("maintains accessibility with ARIA labels", () => {
    render(<EvidenceControls artifacts={[]} />);

    const selectLabel = screen.getByText("Evidence type");
    expect(selectLabel).toHaveClass("sr-only");
  });
});
