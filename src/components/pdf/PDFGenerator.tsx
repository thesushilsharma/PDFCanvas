"use client"

import React, { useState, useCallback, useEffect } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { templates, type TemplateName } from '@/lib/pdf/templates';
import { loadLayout } from '@/lib/pdf/storage';
import type { PDFDocumentNode, PDFDataContext } from '@/lib/pdf/types';
import { downloadXML } from '@/lib/pdf/xml-export';
import TemplateSelector from './TemplateSelector';
import { PDFPreviewErrorBoundary } from './PDFPreviewErrorBoundary';
import { ThemeToggle } from '@/components/ThemeToggle';

const EditorPaneFallback = () => (
  <div className="h-full w-full flex items-center justify-center bg-background p-6">
    <output className="block w-full max-w-md space-y-3" aria-busy="true" aria-label="Loading editor">
      <div className="h-4 w-1/3 rounded bg-muted animate-pulse mx-auto" />
      <div className="h-64 w-full rounded-xl border border-border bg-card animate-pulse" />
    </output>
  </div>
);

const PDFPreview = dynamic(() => import('./PDFPreview'), {
  ssr: false,
  loading: EditorPaneFallback,
});

const SchemaEditor = dynamic(() => import('./SchemaEditor'), {
  ssr: false,
  loading: EditorPaneFallback,
});

const VisualEditor = dynamic(
  () => import('./visual-editor/VisualEditor').then((mod) => mod.VisualEditor),
  {
    ssr: false,
    loading: EditorPaneFallback,
  }
);

const SaveLoadDialog = dynamic(() => import('./SaveLoadDialog'), {
  ssr: false,
});
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';
import { 
  FileText, 
  Code, 
  Eye, 
  Layers,
  ArrowLeft,
  ChevronRight,
  MousePointer2,
  Save,
  FolderOpen,
  FileCode2,
  PanelRight,
} from 'lucide-react';
import { toast } from 'sonner';

const VALID_EDITOR_TABS = new Set<EditorTab>(['dragdrop', 'visual', 'code']);

const createBlankDocument = (): PDFDocumentNode => ({
  id: 'doc-1',
  type: 'document',
  title: 'New Document',
  pages: [
    {
      id: 'page-1',
      type: 'page',
      size: 'A4',
      orientation: 'portrait',
      margins: { top: 50, right: 50, bottom: 50, left: 50 },
      children: [],
    },
  ],
});

export type ViewMode = 'templates' | 'editor';
export type EditorTab = 'visual' | 'code' | 'dragdrop';

export interface PDFGeneratorProps {
  initialTemplateId?: string;
  initialTemplateTitle?: string;
  initialSchema?: PDFDocumentNode;
  initialData?: PDFDataContext;
  initialViewMode?: ViewMode;
}

export const PDFGenerator: React.FC<PDFGeneratorProps> = ({
  initialTemplateId,
  initialTemplateTitle,
  initialSchema,
  initialData,
  initialViewMode,
}) => {
  const isRouteMode = Boolean(initialTemplateId);
  const isBlank = initialTemplateId === 'blank';
  const initialValidTemplate = (initialTemplateId && initialTemplateId in templates)
    ? (initialTemplateId as TemplateName)
    : null;

  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    if (initialViewMode) return initialViewMode;
    if (initialValidTemplate || isBlank || initialSchema) return 'editor';
    return 'templates';
  });
  const [editorTab, setEditorTab] = useState<EditorTab>('dragdrop');
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateName | null>(initialValidTemplate);
  const [documentLabel, setDocumentLabel] = useState<string | null>(
    initialTemplateTitle ?? (initialValidTemplate ? templates[initialValidTemplate].name : null)
  );
  const [schema, setSchema] = useState<PDFDocumentNode>(() => {
    if (initialSchema) return initialSchema;
    if (initialValidTemplate) return templates[initialValidTemplate].schema;
    return createBlankDocument();
  });
  const [data, setData] = useState<PDFDataContext>(() => {
    if (initialData) return initialData;
    if (initialValidTemplate) return templates[initialValidTemplate].sampleData;
    return {};
  });
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [splitPreview, setSplitPreview] = useState(false);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [loadDialogOpen, setLoadDialogOpen] = useState(false);

  // Hydrate shareable URL query state (?tab=code|visual|dragdrop&split=1&layout=<id>)
  useEffect(() => {
    if (!isRouteMode) return;
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab') as EditorTab | null;
    if (tabParam && VALID_EDITOR_TABS.has(tabParam)) {
      setEditorTab(tabParam);
    }
    const splitParam = params.get('split');
    if (splitParam === '1' || splitParam === 'true') {
      setSplitPreview(true);
    }
    const layoutParam = params.get('layout');
    if (layoutParam) {
      const saved = loadLayout(layoutParam);
      if (saved) {
        setSchema(saved.schema);
        setData(saved.data);
        setSelectedTemplate(null);
        setDocumentLabel(saved.name);
        setViewMode('editor');
        toast.success(`Loaded "${saved.name}"`);
      } else {
        toast.error('Saved layout not found in this browser');
      }
    }
  }, [isRouteMode]);

  // Keep active tab and split preview synced in the URL without triggering server navigation
  const syncUrlParams = useCallback((nextTab: EditorTab, nextSplit: boolean, layoutId?: string | null) => {
    if (!isRouteMode) return;
    const url = new URL(window.location.href);
    if (nextTab === 'dragdrop') {
      url.searchParams.delete('tab');
    } else {
      url.searchParams.set('tab', nextTab);
    }
    if (nextSplit) {
      url.searchParams.set('split', '1');
    } else {
      url.searchParams.delete('split');
    }
    if (layoutId === null) {
      url.searchParams.delete('layout');
    } else if (layoutId) {
      url.searchParams.set('layout', layoutId);
    }
    window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
  }, [isRouteMode]);

  // Toggle split live preview with Cmd/Ctrl + \
  useEffect(() => {
    if (viewMode !== 'editor') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === '\\') {
        e.preventDefault();
        setSplitPreview((prev) => {
          const next = !prev;
          syncUrlParams(editorTab, next);
          return next;
        });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewMode, editorTab, syncUrlParams]);

  const handleTabChange = useCallback((nextTab: EditorTab) => {
    setEditorTab(nextTab);
    syncUrlParams(nextTab, splitPreview);
  }, [splitPreview, syncUrlParams]);

  const handleToggleSplit = useCallback(() => {
    setSplitPreview((prev) => {
      const next = !prev;
      syncUrlParams(editorTab, next);
      return next;
    });
  }, [editorTab, syncUrlParams]);

  const handleSelectTemplate = useCallback((name: TemplateName) => {
    const template = templates[name];
    setSelectedTemplate(name);
    setDocumentLabel(template.name);
    setSchema(template.schema);
    setData(template.sampleData);
    setViewMode('editor');
  }, []);

  const handleCreateBlank = useCallback(() => {
    setSelectedTemplate(null);
    setDocumentLabel('New Document');
    setSchema(createBlankDocument());
    setData({});
    setViewMode('editor');
  }, []);

  const handleBackToTemplates = useCallback(() => {
    setViewMode('templates');
  }, []);

  const handleLoadLayout = useCallback((loadedSchema: PDFDocumentNode, loadedData: PDFDataContext, layoutId?: string) => {
    setSchema(loadedSchema);
    setData(loadedData);
    setSelectedTemplate(null);
    setDocumentLabel(loadedSchema.title || 'Saved Document');
    setViewMode('editor');
    if (layoutId) {
      syncUrlParams(editorTab, splitPreview, layoutId);
    }
  }, [editorTab, splitPreview, syncUrlParams]);

  const handleExportXML = useCallback(() => {
    downloadXML(schema, data, `${schema.title || 'document'}.xml`, { format: 'ubl' });
    toast.success('XML exported (UBL format)');
  }, [schema, data]);

  if (viewMode === 'templates') {
    return (
      <div className="min-h-dvh bg-background">
        {/* Header */}
        <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-10">
          <div className="mx-auto w-full max-w-[1400px] px-8 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary">
                <FileText className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-semibold tracking-[-0.02em]">PDF Generator</h1>
                <p className="text-sm text-muted-foreground">
                  Production-grade PDF generation with React
                </p>
              </div>
            </div>
            <ThemeToggle />
          </div>
        </header>

        {/* Template Selection */}
        <main className="mx-auto w-full max-w-[1400px] px-8 py-8">
          <TemplateSelector
            selectedTemplate={selectedTemplate}
            onSelectTemplate={handleSelectTemplate}
            onCreateBlank={handleCreateBlank}
          />

          {/* Features Overview */}
          <div className="px-6 mt-12">
            <h3 className="text-lg font-semibold mb-6">Key Features</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-5 rounded-xl bg-card border border-border">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Layers className="h-5 w-5 text-primary" />
                </div>
                <h4 className="font-medium mb-2">Modular Components</h4>
                <p className="text-sm text-muted-foreground">
                  Build complex layouts with composable PDF components
                </p>
              </div>
              <div className="p-5 rounded-xl bg-card border border-border">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Code className="h-5 w-5 text-primary" />
                </div>
                <h4 className="font-medium mb-2">JSON Schema</h4>
                <p className="text-sm text-muted-foreground">
                  Define documents with a flexible JSON-based schema
                </p>
              </div>
              <div className="p-5 rounded-xl bg-card border border-border">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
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

  return (
    <div className="h-dvh flex flex-col bg-background">
      {/* Editor Header */}
      <header className="h-14 shrink-0 border-b border-border bg-card/80 backdrop-blur-sm flex items-center justify-between px-4">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="sm" 
            className="h-9 px-3 gap-2"
            nativeButton={false}
            render={
              isRouteMode
                ? <Link href="/templates" />
                : <Link href="/templates" onClick={handleBackToTemplates} />
            }
          >
            <ArrowLeft className="h-4 w-4" />
            Templates
          </Button>
          <div className="w-px h-6 bg-border" />
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium whitespace-nowrap">
              {documentLabel || 'New Document'}
            </span>
          </div>
        </div>

        <Tabs value={editorTab} onValueChange={(v) => handleTabChange(v as EditorTab)}>
          <TabsList className="h-8">
            <TabsTrigger value="dragdrop" className="flex-none text-xs gap-1.5 px-3">
              <MousePointer2 className="h-3.5 w-3.5" />
              Drag & Drop
            </TabsTrigger>
            <TabsTrigger value="visual" className="flex-none text-xs gap-1.5 px-3">
              <Eye className="h-3.5 w-3.5" />
              Preview
            </TabsTrigger>
            <TabsTrigger value="code" className="flex-none text-xs gap-1.5 px-3">
              <Code className="h-3.5 w-3.5" />
              Code
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex items-center gap-2">
          {editorTab === 'dragdrop' && (
            <Button
              variant={splitPreview ? "secondary" : "ghost"}
              size="sm"
              onClick={handleToggleSplit}
              className="h-8 px-2.5 gap-1.5"
              title="Toggle Split Preview (Ctrl+\)"
            >
              <PanelRight className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">Split</span>
            </Button>
          )}
          <ThemeToggle />
          <div className="w-px h-5 bg-border mx-0.5" />
          <Button variant="outline" size="sm" onClick={() => setSaveDialogOpen(true)} className="h-8 px-3 gap-1.5">
            <Save className="h-3.5 w-3.5" />
            Save
          </Button>
          <Button variant="outline" size="sm" onClick={() => setLoadDialogOpen(true)} className="h-8 px-3 gap-1.5">
            <FolderOpen className="h-3.5 w-3.5" />
            Load
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportXML} className="h-8 px-3 gap-1.5">
            <FileCode2 className="h-3.5 w-3.5" />
            XML
          </Button>
        </div>
      </header>

      {/* Editor Content */}
      <div className="flex-1 min-h-0 overflow-hidden">
        {editorTab === 'dragdrop' && !splitPreview && (
          <VisualEditor
            schema={schema}
            onSchemaChange={setSchema}
          />
        )}

        {editorTab === 'dragdrop' && splitPreview && (
          <ResizablePanelGroup direction="horizontal">
            <ResizablePanel defaultSize="62%" minSize="40%">
              <VisualEditor
                schema={schema}
                onSchemaChange={setSchema}
              />
            </ResizablePanel>
            <ResizableHandle withHandle />
            <ResizablePanel defaultSize="38%" minSize="25%">
              <PDFPreviewErrorBoundary onOpenCode={() => handleTabChange('code')}>
                <PDFPreview
                  schema={schema}
                  data={data}
                  filename={`${selectedTemplate || 'document'}.pdf`}
                />
              </PDFPreviewErrorBoundary>
            </ResizablePanel>
          </ResizablePanelGroup>
        )}


        {editorTab === 'visual' && (
          <PDFPreviewErrorBoundary onOpenCode={() => handleTabChange('code')}>
            <PDFPreview
              schema={schema}
              data={data}
              filename={`${selectedTemplate || 'document'}.pdf`}
            />
          </PDFPreviewErrorBoundary>
        )}

        {editorTab === 'code' && (
          <ResizablePanelGroup direction="horizontal">
            {/* Sidebar */}
            <ResizablePanel 
              defaultSize={sidebarCollapsed ? "4%" : "50%"}
              minSize={sidebarCollapsed ? "3%" : "20%"}
              maxSize={sidebarCollapsed ? "5%" : "60%"}
              className="relative"
            >
              {sidebarCollapsed ? (
                <div className="h-full flex items-center justify-center">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSidebarCollapsed(false)}
                    aria-label="Expand sidebar"
                    className="h-full w-full rounded-none"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <SchemaEditor
                  schema={schema}
                  data={data}
                  onSchemaChange={setSchema}
                  onDataChange={setData}
                  onCollapse={() => setSidebarCollapsed(true)}
                />
              )}
            </ResizablePanel>

            <ResizableHandle withHandle />

            {/* Preview */}
            <ResizablePanel defaultSize="50%" minSize="40%">
              <PDFPreviewErrorBoundary>
                <PDFPreview
                  schema={schema}
                  data={data}
                  filename={`${selectedTemplate || 'document'}.pdf`}
                />
              </PDFPreviewErrorBoundary>
            </ResizablePanel>
          </ResizablePanelGroup>
        )}
      </div>

      {/* Save/Load Dialogs (mounted only when opened to avoid eager loading) */}
      {saveDialogOpen && (
        <SaveLoadDialog
          open={saveDialogOpen}
          onOpenChange={setSaveDialogOpen}
          mode="save"
          schema={schema}
          data={data}
          onLoad={handleLoadLayout}
        />
      )}
      {loadDialogOpen && (
        <SaveLoadDialog
          open={loadDialogOpen}
          onOpenChange={setLoadDialogOpen}
          mode="load"
          schema={schema}
          data={data}
          onLoad={handleLoadLayout}
        />
      )}
    </div>
  );
};

export default PDFGenerator;
