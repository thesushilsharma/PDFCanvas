import Link from "next/link";
import { ArrowLeft, FileQuestion, Plus } from "lucide-react";

export default function TemplateNotFound() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-6 py-16">
      <div className="max-w-md text-center space-y-6">
        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
          <FileQuestion className="size-7" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">Template not found</h1>
          <p className="text-sm text-muted-foreground">
            The template you requested doesn&apos;t exist or may have been moved. Browse available
            templates or start from a blank canvas.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/templates"
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeft className="size-4" />
            Browse Templates
          </Link>
          <Link
            href="/templates/blank"
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Plus className="size-4" />
            Blank Canvas
          </Link>
        </div>
      </div>
    </div>
  );
}
