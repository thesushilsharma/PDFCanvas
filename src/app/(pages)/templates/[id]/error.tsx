"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function TemplateEditorError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error("Template editor error:", error);
  }, [error]);

  const message =
    error instanceof Error && error.message
      ? error.message
      : "Something went wrong while initializing this template.";
  const digest =
    error instanceof Error && "digest" in error && typeof error.digest === "string"
      ? error.digest
      : undefined;

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-6 py-16">
      <div className="max-w-md text-center space-y-6">
        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <AlertTriangle className="size-7" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">Unable to load PDF editor</h1>
          <p className="text-sm text-muted-foreground">{message}</p>
          {digest && (
            <p className="text-xs font-mono text-muted-foreground/80">
              Error ID: {digest}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button onClick={() => retry()} className="gap-1.5">
            <RotateCcw className="size-4" />
            Try Again
          </Button>
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/templates" />}
            className="gap-1.5"
          >
            <ArrowLeft className="size-4" />
            Back to Templates
          </Button>
        </div>
      </div>
    </div>
  );
}
