'use client';

import type React from 'react';
import Link from 'next/link';
import { templateMetadata, type TemplateName } from '@/lib/pdf/template-metadata';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { FileText, BarChart3, Plus, FileCheck, Award, Mail } from 'lucide-react';

interface TemplateSelectorProps {
  selectedTemplate?: TemplateName | null;
  onSelectTemplate?: (name: TemplateName) => void;
  onCreateBlank?: () => void;
}

const templateIcons: Record<TemplateName, React.ReactNode> = {
  invoice: <FileText className="h-8 w-8" />,
  report: <BarChart3 className="h-8 w-8" />,
  contract: <FileCheck className="h-8 w-8" />,
  certificate: <Award className="h-8 w-8" />,
  letterhead: <Mail className="h-8 w-8" />,
};

export const TemplateSelector: React.FC<TemplateSelectorProps> = ({
  selectedTemplate,
  onSelectTemplate,
  onCreateBlank,
}) => {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-2">Choose a Template</h2>
        <p className="text-sm text-muted-foreground">
          Start with a pre-built template or create from scratch
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
        {/* Blank Template */}
        <Link
          href="/templates/blank"
          prefetch={true}
          onClick={() => {
            if (onCreateBlank) onCreateBlank();
          }}
          className="flex h-full text-left"
          aria-label="Create blank document"
        >
          <Card className="group flex h-full w-full flex-col cursor-pointer transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5 hover:shadow-lg hover:border-primary/50 active:scale-[0.985]">
            <CardHeader className="pb-3">
              <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center mb-3 group-hover:bg-primary/10 transition-colors">
                <Plus className="h-6 w-6 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
              <CardTitle className="text-base">Blank Document</CardTitle>
              <CardDescription className="text-xs">
                Start from scratch with an empty document
              </CardDescription>
            </CardHeader>
            <CardContent className="mt-auto pt-0">
              <div
                className={cn(
                  buttonVariants({
                    variant: selectedTemplate === null ? 'default' : 'outline',
                    size: 'sm',
                  }),
                  'w-full pointer-events-none'
                )}
              >
                Create Blank
              </div>
            </CardContent>
          </Card>
        </Link>

        {/* Pre-built Templates */}
        {Object.entries(templateMetadata).map(([key, template]) => (
          <Link
            key={key}
            href={`/templates/${key}`}
            prefetch={true}
            onClick={() => {
              if (onSelectTemplate) onSelectTemplate(key as TemplateName);
            }}
            className="flex h-full text-left"
            aria-label={`Select ${template.name} template`}
          >
            <Card
              className={cn(
                "group flex h-full w-full flex-col cursor-pointer transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.985]",
                selectedTemplate === key
                  ? "border-primary shadow-md ring-2 ring-primary/20"
                  : "hover:border-primary/50"
              )}
            >
              <CardHeader className="pb-3">
                <div
                  className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center mb-3 transition-colors",
                    selectedTemplate === key
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary"
                  )}
                >
                  {templateIcons[key as TemplateName] || <FileText className="h-8 w-8" />}
                </div>
                <CardTitle className="text-base">{template.name}</CardTitle>
                <CardDescription className="text-xs">
                  {template.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="mt-auto pt-0">
                <div
                  className={cn(
                    buttonVariants({
                      variant: selectedTemplate === key ? 'default' : 'outline',
                      size: 'sm',
                    }),
                    'w-full pointer-events-none'
                  )}
                >
                  {selectedTemplate === key ? 'Selected' : 'Use Template'}
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default TemplateSelector;
