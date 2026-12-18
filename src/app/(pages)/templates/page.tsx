import type { Metadata } from "next";
import Link from "next/link";
import RecentDocuments from "@/components/pdf/RecentDocuments";
import TemplateSelector from "@/components/pdf/TemplateSelector";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { FileText, Layers, Code, Eye, Plus, ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Templates",
  description: "Browse and select professional PDF templates or start from scratch with a blank canvas.",
};

export default function TemplatesPage() {
  return (
    <div className="min-h-dvh bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="mx-auto w-full max-w-[1400px] px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="size-9"
              nativeButton={false}
              render={<Link href="/" aria-label="Back to home" />}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="p-2 rounded-lg bg-primary">
              <FileText className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-[-0.02em]">PDF Templates</h1>
              <p className="text-sm text-muted-foreground">
                Select a template to customize or create from scratch
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button
              size="sm"
              className="gap-1.5"
              nativeButton={false}
              render={<Link href="/templates/blank" />}
            >
              <Plus className="h-4 w-4" />
              Blank Canvas
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-[1400px] px-8 py-8">
        <RecentDocuments />
        <TemplateSelector />

        {/* Features Overview */}
        <div className="px-6 mt-12">
          <h3 className="text-lg font-semibold mb-6">Key Features</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 rounded-xl bg-card border border-border">
              <div className="size-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Layers className="h-5 w-5 text-primary" />
              </div>
              <h4 className="font-medium mb-2">Modular Components</h4>
              <p className="text-sm text-muted-foreground">
                Build complex layouts with composable PDF components
              </p>
            </div>
            <div className="p-5 rounded-xl bg-card border border-border">
              <div className="size-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Code className="h-5 w-5 text-primary" />
              </div>
              <h4 className="font-medium mb-2">JSON Schema</h4>
              <p className="text-sm text-muted-foreground">
                Define documents with a flexible JSON-based schema
              </p>
            </div>
            <div className="p-5 rounded-xl bg-card border border-border">
              <div className="size-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Eye className="h-5 w-5 text-primary" />
              </div>
              <h4 className="font-medium mb-2">Live Preview</h4>
              <p className="text-sm text-muted-foreground">
                See changes instantly with real-time PDF rendering
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
