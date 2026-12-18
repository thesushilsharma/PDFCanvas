"use client";

import Link from "next/link";
import { AlertTriangle, ArrowLeft, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function TemplateEditorError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-6 py-16">
      <div className="max-w-md text-center space-y-6">
        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <AlertTriangle className="size-7" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">Unable to load PDF editor</h1>
          <p className="text-sm text-muted-foreground">
            {error.message || "Something went wrong while initializing this template."}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button onClick={reset} className="gap-1.5">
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
