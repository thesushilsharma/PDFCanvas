import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import PDFGenerator from "@/components/pdf/PDFGenerator";
import { templates, type TemplateName } from "@/lib/pdf/templates";

const validIds = [...Object.keys(templates), "blank"];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;

  if (id === "blank") {
    return {
      title: "Blank Document - PDF Editor",
      description: "Start designing a custom PDF document from scratch.",
    };
  }

  const template = templates[id as TemplateName];
  if (!template) {
    return {
      title: "Template Not Found",
    };
  }

  return {
    title: `${template.name} - PDF Editor`,
    description: template.description,
  };
}

export function generateStaticParams() {
  return validIds.map((id) => ({ id }));
}

async function TemplateIdContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!validIds.includes(id)) {
    notFound();
  }

  return <PDFGenerator initialTemplateId={id} />;
}

export default function TemplateIdPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <output
          className="flex h-dvh flex-col bg-background"
          aria-busy="true"
          aria-label="Loading PDF Editor"
        >
          <div className="h-14 shrink-0 border-b border-border bg-card flex items-center justify-between px-4">
            <div className="h-5 w-40 rounded bg-muted animate-pulse" />
            <div className="h-8 w-56 rounded-lg bg-muted animate-pulse" />
            <div className="h-8 w-36 rounded-md bg-muted animate-pulse" />
          </div>
          <div className="flex-1 min-h-0 grid grid-cols-[19%_59%_22%] gap-px bg-border">
            <div className="bg-card p-4 space-y-3">
              <div className="h-4 w-24 rounded bg-muted animate-pulse" />
              <div className="h-12 w-full rounded-lg bg-muted animate-pulse" />
              <div className="h-12 w-full rounded-lg bg-muted animate-pulse" />
              <div className="h-12 w-full rounded-lg bg-muted animate-pulse" />
            </div>
            <div className="bg-preview-bg flex items-start justify-center p-8">
              <div className="h-[520px] w-[380px] rounded-md bg-card border border-border animate-pulse" />
            </div>
            <div className="bg-card p-4 space-y-3">
              <div className="h-4 w-24 rounded bg-muted animate-pulse" />
              <div className="h-24 w-full rounded-lg bg-muted animate-pulse" />
            </div>
          </div>
        </output>
      }
    >
      <TemplateIdContent params={params} />
    </Suspense>
  );
}
