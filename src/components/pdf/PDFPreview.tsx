import type React from 'react';
import { useState, useMemo, useDeferredValue } from 'react';
import { PDFViewer, PDFDownloadLink } from '@react-pdf/renderer';
import { PDFRenderer } from '@/lib/pdf/renderer';
import type { PDFDocumentNode, PDFDataContext, PageSize } from '@/lib/pdf/types';
import { Button } from '@/components/ui/button';
import { Download, RefreshCw, ZoomIn, ZoomOut, Maximize2, Minimize2 } from 'lucide-react';

const PAGE_POINTS: Record<PageSize, { width: number; height: number }> = {
  A4: { width: 595, height: 842 },
  LETTER: { width: 612, height: 792 },
  LEGAL: { width: 612, height: 1008 },
  A3: { width: 842, height: 1191 },
  A5: { width: 420, height: 595 },
};

interface PDFPreviewProps {
  schema: PDFDocumentNode;
  data: PDFDataContext;
  filename?: string;
}

export const PDFPreview: React.FC<PDFPreviewProps> = ({ 
  schema, 
  data,
  filename = 'document.pdf'
}) => {
  const [zoom, setZoom] = useState(100);
  const [refreshKey, setRefreshKey] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Defer PDF regeneration so editing/dragging stays responsive
  const deferredSchema = useDeferredValue(schema);
  const deferredData = useDeferredValue(data);

  const document = useMemo(() => (
    <PDFRenderer schema={deferredSchema} data={deferredData} />
  ), [deferredSchema, deferredData]);

  const firstPage = deferredSchema.pages[0];
  const baseDims = PAGE_POINTS[firstPage?.size ?? 'A4'];
  const isLandscape = firstPage?.orientation === 'landscape';
  const viewerWidth = isLandscape ? baseDims.height : baseDims.width;
  const viewerHeight = isLandscape ? baseDims.width : baseDims.height;

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 25, 200));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 25, 50));
  const handleRefresh = () => setRefreshKey(prev => prev + 1);
  const toggleFullscreen = () => setIsFullscreen(prev => !prev);

  const containerClass = isFullscreen 
    ? 'fixed inset-0 z-50 bg-background flex flex-col'
    : 'flex flex-col h-full';

  return (
    <div className={containerClass}>
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-toolbar-bg">
        <div className="flex items-center gap-2">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleZoomOut}
            disabled={zoom <= 50}
            aria-label="Zoom out preview"
            className="toolbar-button"
          >
            <ZoomOut className="h-4 w-4" />
          </Button>
          <span className="text-sm font-medium tabular-nums w-14 text-center">
            {zoom}%
          </span>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleZoomIn}
            disabled={zoom >= 200}
            aria-label="Zoom in preview"
            className="toolbar-button"
          >
            <ZoomIn className="h-4 w-4" />
          </Button>
          <div className="w-px h-6 bg-border mx-2" />
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleRefresh}
            aria-label="Refresh PDF preview"
            className="toolbar-button"
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? "Exit fullscreen preview" : "Enter fullscreen preview"}
            className="toolbar-button"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </Button>
        </div>
        <PDFDownloadLink 
          document={document} 
          fileName={filename}
          className="inline-flex"
        >
          {({ loading }) => (
            <Button 
              size="sm" 
              disabled={loading}
              className="h-9 px-3 gap-2"
            >
              <Download className="h-4 w-4" />
              {loading ? 'Generating...' : 'Download PDF'}
            </Button>
          )}
        </PDFDownloadLink>
      </div>

      {/* Preview Area */}
      <div className="flex-1 min-h-0 overflow-auto preview-container">
        <div
          className="shrink-0"
          style={{
            transform: `scale(${zoom / 100})`,
            transformOrigin: 'top center',
            transition: 'transform 150ms cubic-bezier(0.23, 1, 0.32, 1)',
          }}
        >
          <PDFViewer
            key={refreshKey}
            width={viewerWidth}
            height={viewerHeight}
            showToolbar={false}
            className="rounded-lg shadow-2xl border border-border"
          >
            {document}
          </PDFViewer>
        </div>
      </div>
    </div>
  );
};

export default PDFPreview;
