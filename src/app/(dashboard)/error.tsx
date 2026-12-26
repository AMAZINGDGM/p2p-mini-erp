"use client";

import React from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-md mt-16 rounded-2xl border border-border bg-surface p-8 text-center shadow-card">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-status-rejected/10 text-status-rejected">
        <AlertTriangle className="h-5 w-5" />
      </div>
      <h2 className="mt-4 text-lg font-semibold text-ink">
        Something went wrong
      </h2>
      <p className="mt-2 text-sm text-muted">
        {error.message || "An unexpected error occurred while loading this view."}
      </p>
      <div className="mt-6">
        <Button variant="primary" size="sm" onClick={reset}>
          Try Again
        </Button>
      </div>
    </div>
  );
}
