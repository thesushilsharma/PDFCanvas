import Link from "next/link";
import { ArrowLeft, FileQuestion, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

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
          <Button
            nativeButton={false}
            render={<Link href="/templates" />}
            className="gap-1.5"
          >
            <ArrowLeft className="size-4" />
            Browse Templates
          </Button>
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/templates/blank" />}
            className="gap-1.5"
          >
            <Plus className="size-4" />
            Blank Canvas
          </Button>
        </div>
      </div>
    </div>
  );
}
