import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { PDFDocumentNode, PDFDataContext } from '@/lib/pdf/types';
import { FileJson, Database, Settings, ChevronLeft } from 'lucide-react';

interface SchemaEditorProps {
  schema: PDFDocumentNode;
  data: PDFDataContext;
  onSchemaChange: (schema: PDFDocumentNode) => void;
  onDataChange: (data: PDFDataContext) => void;
  onCollapse?: () => void;
}

export const SchemaEditor: React.FC<SchemaEditorProps> = ({
  schema,
  data,
  onSchemaChange,
  onDataChange,
  onCollapse,
}) => {
  const [schemaText, setSchemaText] = useState(() => JSON.stringify(schema, null, 2));
  const [dataText, setDataText] = useState(() => JSON.stringify(data, null, 2));
  const [schemaError, setSchemaError] = useState<string | null>(null);
  const [dataError, setDataError] = useState<string | null>(null);

  const schemaFocusedRef = useRef(false);
  const dataFocusedRef = useRef(false);

  // Sync external schema/data changes when user is not actively typing in that editor
  useEffect(() => {
    if (!schemaFocusedRef.current) {
      setSchemaText(JSON.stringify(schema, null, 2));
      setSchemaError(null);
    }
  }, [schema]);

  useEffect(() => {
    if (!dataFocusedRef.current) {
      setDataText(JSON.stringify(data, null, 2));
      setDataError(null);
    }
  }, [data]);

  const handleSchemaEdit = (value: string) => {
    setSchemaText(value);
    try {
      const parsed = JSON.parse(value);
      setSchemaError(null);
      onSchemaChange(parsed);
    } catch (err) {
      setSchemaError(err instanceof Error ? err.message : 'Invalid JSON');
    }
  };

  const handleDataEdit = (value: string) => {
    setDataText(value);
    try {
      const parsed = JSON.parse(value);
      setDataError(null);
      onDataChange(parsed);
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Invalid JSON');
    }
  };

  return (
    <div className="h-full flex flex-col bg-card border-r border-border">
      <Tabs defaultValue="schema" className="flex-1 min-h-0 flex flex-col">
        <div className="px-4 pt-4 pb-2 border-b border-border flex items-center gap-2 shrink-0">
          <TabsList className="grid flex-1 grid-cols-3 h-9">
            <TabsTrigger value="schema" className="text-xs gap-1.5">
              <FileJson className="h-3.5 w-3.5" />
              Schema
            </TabsTrigger>
            <TabsTrigger value="data" className="text-xs gap-1.5">
              <Database className="h-3.5 w-3.5" />
              Data
            </TabsTrigger>
            <TabsTrigger value="settings" className="text-xs gap-1.5">
              <Settings className="h-3.5 w-3.5" />
              Settings
            </TabsTrigger>
          </TabsList>
          {onCollapse && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onCollapse}
              aria-label="Collapse sidebar"
              className="size-8 shrink-0"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
          )}
        </div>

        <TabsContent value="schema" className="flex-1 min-h-0 m-0 p-0 flex-col [&:not([hidden])]:flex">
          <div className="flex-1 min-h-0 flex flex-col p-4">
            <div className="mb-3 shrink-0">
              <h3 className="text-sm font-medium mb-1">Document Schema</h3>
              <p className="text-xs text-muted-foreground">
                Define your PDF structure using JSON
              </p>
            </div>
            <textarea
              aria-label="Document Schema JSON"
              aria-invalid={Boolean(schemaError)}
              className="flex-1 min-h-0 w-full p-3 font-mono text-xs bg-surface-sunken rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
              value={schemaText}
              onFocus={() => { schemaFocusedRef.current = true; }}
              onBlur={() => {
                schemaFocusedRef.current = false;
                if (!schemaError) setSchemaText(JSON.stringify(schema, null, 2));
              }}
              onChange={(e) => handleSchemaEdit(e.target.value)}
              spellCheck={false}
            />
            {schemaError && (
              <p className="mt-2 text-xs text-destructive shrink-0" role="alert">
                JSON syntax error: {schemaError}
              </p>
            )}
          </div>
        </TabsContent>

        <TabsContent value="data" className="flex-1 min-h-0 m-0 p-0 flex-col [&:not([hidden])]:flex">
          <div className="flex-1 min-h-0 flex flex-col p-4">
            <div className="mb-3 shrink-0">
              <h3 className="text-sm font-medium mb-1">Document Data</h3>
              <p className="text-xs text-muted-foreground">
                Variables to populate dynamic content
              </p>
            </div>
            <textarea
              aria-label="Document Data JSON"
              aria-invalid={Boolean(dataError)}
              className="flex-1 min-h-0 w-full p-3 font-mono text-xs bg-surface-sunken rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
              value={dataText}
              onFocus={() => { dataFocusedRef.current = true; }}
              onBlur={() => {
                dataFocusedRef.current = false;
                if (!dataError) setDataText(JSON.stringify(data, null, 2));
              }}
              onChange={(e) => handleDataEdit(e.target.value)}
              spellCheck={false}
            />
            {dataError && (
              <p className="mt-2 text-xs text-destructive shrink-0" role="alert">
                JSON syntax error: {dataError}
              </p>
            )}
          </div>
        </TabsContent>

        <TabsContent value="settings" className="flex-1 min-h-0 m-0 p-0">
          <ScrollArea className="h-full">
            <div className="p-4 space-y-4">
              <div>
                <h3 className="text-sm font-medium mb-3">Export Settings</h3>
                <div className="space-y-3">
                  <div>
                    <label htmlFor="schema-export-filename" className="text-xs text-muted-foreground block mb-1.5">
                      Filename
                    </label>
                    <input
                      id="schema-export-filename"
                      type="text"
                      className="w-full px-3 py-2 text-sm bg-surface-sunken rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary/20"
                      defaultValue="document.pdf"
                    />
                  </div>
                  <div>
                    <label htmlFor="schema-export-paper-size" className="text-xs text-muted-foreground block mb-1.5">
                      Paper Size
                    </label>
                    <select
                      id="schema-export-paper-size"
                      className="w-full px-3 py-2 text-sm bg-surface-sunken rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary/20"
                    >
                      <option value="A4">A4</option>
                      <option value="LETTER">Letter</option>
                      <option value="LEGAL">Legal</option>
                      <option value="A3">A3</option>
                      <option value="A5">A5</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="schema-export-orientation" className="text-xs text-muted-foreground block mb-1.5">
                      Orientation
                    </label>
                    <select
                      id="schema-export-orientation"
                      className="w-full px-3 py-2 text-sm bg-surface-sunken rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary/20"
                    >
                      <option value="portrait">Portrait</option>
                      <option value="landscape">Landscape</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-border">
                <h3 className="text-sm font-medium mb-3">Performance</h3>
                <div className="flex items-center justify-between py-2">
                  <div>
                    <p className="text-sm">Compress PDF</p>
                    <p className="text-xs text-muted-foreground">
                      Reduce file size for large documents
                    </p>
                  </div>
                  <Button variant="outline" size="sm">
                    Enable
                  </Button>
                </div>
              </div>
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SchemaEditor;
