'use client';

import { catchError, type ErrorInfo } from 'next/error';
import { AlertTriangle, Code, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PDFPreviewErrorFallbackProps {
  onOpenCode?: () => void;
}

function PDFPreviewErrorFallback(
  props: PDFPreviewErrorFallbackProps,
  { error, reset }: ErrorInfo
) {
  const message =
    error instanceof Error && error.message
      ? error.message
      : 'Check your document schema and data for invalid fields or values.';

  return (
    <div
      className="flex h-full w-full items-center justify-center bg-preview-bg p-6"
      role="alert"
    >
      <div className="max-w-sm rounded-xl border border-border bg-card p-6 text-center shadow-sm space-y-4">
        <div className="mx-auto flex size-11 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
          <AlertTriangle className="size-5" />
        </div>
        <div className="space-y-1.5">
          <h3 className="text-sm font-semibold">PDF preview failed to render</h3>
          <p className="text-xs text-muted-foreground break-words">
            {message}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          <Button size="sm" onClick={() => reset()} className="gap-1.5">
            <RotateCcw className="size-3.5" />
            Retry Preview
          </Button>
          {props.onOpenCode && (
            <Button
              size="sm"
              variant="outline"
              onClick={props.onOpenCode}
              className="gap-1.5"
            >
              <Code className="size-3.5" />
              Edit JSON
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export const PDFPreviewErrorBoundary = catchError(PDFPreviewErrorFallback);

export default PDFPreviewErrorBoundary;
