import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import PDFGenerator from "@/components/pdf/PDFGenerator";
import { templates, type TemplateName } from "@/lib/pdf/templates";
import type { PDFDataContext, PDFDocumentNode } from "@/lib/pdf/types";

const BASE_URL = "https://pdfcanvas.vercel.app";
const VALID_TEMPLATE_IDS = [...Object.keys(templates), "blank"];

interface ResolvedTemplate {
  id: string;
  title: string;
  description: string;
  schema: PDFDocumentNode;
  sampleData: PDFDataContext;
}

function createBlankDocument(): PDFDocumentNode {
  return {
    id: "doc-1",
    type: "document",
    title: "New Document",
    pages: [
      {
        id: "page-1",
        type: "page",
        size: "A4",
        orientation: "portrait",
        margins: { top: 50, right: 50, bottom: 50, left: 50 },
        children: [],
      },
    ],
  };
}

function resolveTemplate(id: string): ResolvedTemplate | null {
  if (id === "blank") {
    return {
      id: "blank",
      title: "Blank Document",
      description: "Start designing a custom PDF document from scratch.",
      schema: createBlankDocument(),
      sampleData: {},
    };
  }

  if (Object.hasOwn(templates, id)) {
    const template = templates[id as TemplateName];
    return {
      id,
      title: template.name,
      description: template.description,
      schema: template.schema,
      sampleData: template.sampleData,
    };
  }

  return null;
}

export async function generateMetadata({
  params,
}: PageProps<"/templates/[id]">): Promise<Metadata> {
  const { id } = await params;
  const resolved = resolveTemplate(id);

  if (!resolved) {
    return {
      title: "Template Not Found",
      robots: { index: false, follow: false },
    };
  }

  const title = `${resolved.title} - PDF Editor`;
  const url = `${BASE_URL}/templates/${resolved.id}`;

  return {
    title,
    description: resolved.description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      type: "website",
      url,
      title,
      description: resolved.description,
      siteName: "PDFCanvas",
    },
  };
}

export function generateStaticParams() {
  return VALID_TEMPLATE_IDS.map((id) => ({ id }));
}

function EditorSkeleton() {
  return (
    <output
      className="flex h-dvh flex-col bg-background"
      aria-busy="true"
      aria-label="Loading PDF Editor"
    >
      <div className="h-14 shrink-0 border-b border-border bg-card flex items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <div className="h-8 w-24 rounded-md bg-muted animate-pulse" />
          <div className="h-5 w-32 rounded bg-muted animate-pulse" />
        </div>
        <div className="h-8 w-64 rounded-lg bg-muted animate-pulse" />
        <div className="flex items-center gap-2">
          <div className="size-8 rounded-md bg-muted animate-pulse" />
          <div className="h-8 w-16 rounded-md bg-muted animate-pulse" />
          <div className="h-8 w-16 rounded-md bg-muted animate-pulse" />
          <div className="h-8 w-14 rounded-md bg-muted animate-pulse" />
        </div>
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
  );
}

async function TemplateIdContent({
  params,
}: {
  params: PageProps<"/templates/[id]">["params"];
}) {
  const { id } = await params;
  const resolved = resolveTemplate(id);

  if (!resolved) {
    notFound();
  }

  return (
    <PDFGenerator
      key={resolved.id}
      initialTemplateId={resolved.id}
      initialTemplateTitle={resolved.title}
      initialSchema={resolved.schema}
      initialData={resolved.sampleData}
      initialViewMode="editor"
    />
  );
}

export default function TemplateIdPage({
  params,
}: PageProps<"/templates/[id]">) {
  return (
    <Suspense fallback={<EditorSkeleton />}>
      <TemplateIdContent params={params} />
    </Suspense>
  );
}
