import type { Metadata } from "next";
import { Suspense } from "react";
import PDFGenerator from "@/components/pdf/PDFGenerator";

export const metadata: Metadata = {
  title: "Templates | PDFCanvas",
  description: "Choose a pre-built PDF template or start from a blank canvas.",
};

function TemplatesSkeleton() {
  return (
    <output className="block min-h-dvh bg-background" aria-busy="true" aria-label="Loading PDF Generator">
      <div className="border-b border-border bg-card h-[73px]">
        <div className="mx-auto w-full max-w-[1400px] px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-lg bg-muted animate-pulse" />
            <div className="space-y-1.5">
              <div className="h-5 w-32 rounded bg-muted animate-pulse" />
              <div className="h-3.5 w-52 rounded bg-muted animate-pulse" />
            </div>
          </div>
          <div className="size-8 rounded-md bg-muted animate-pulse" />
        </div>
      </div>
      <div className="mx-auto w-full max-w-[1400px] px-8 py-8">
        <div className="p-6">
          <div className="h-6 w-44 rounded bg-muted animate-pulse mb-2" />
          <div className="h-4 w-72 rounded bg-muted animate-pulse mb-6" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {["blank", "invoice", "report", "contract", "certificate", "letterhead"].map((slot) => (
              <div key={slot} className="h-48 rounded-xl border border-border bg-card p-6 space-y-4">
                <div className="size-12 rounded-2xl bg-muted animate-pulse" />
                <div className="h-4 w-2/3 rounded bg-muted animate-pulse" />
                <div className="h-3 w-full rounded bg-muted animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </output>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<TemplatesSkeleton />}>
      <PDFGenerator />
    </Suspense>
  );
}