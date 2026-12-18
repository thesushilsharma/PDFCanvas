'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Clock, FileText, ArrowUpRight } from 'lucide-react';
import { getRecentDocuments, type RecentDocument } from '@/lib/pdf/storage';

function formatRelativeDate(dateStr: string): string {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return '';

  const diffMs = Date.now() - date.getTime();
  const diffMinutes = Math.floor(diffMs / 60_000);
  if (diffMinutes < 1) return 'Just now';
  if (diffMinutes < 60) return `${diffMinutes}m ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function RecentDocuments() {
  const [docs, setDocs] = useState<RecentDocument[]>([]);

  useEffect(() => {
    setDocs(getRecentDocuments().slice(0, 6));
  }, []);

  if (docs.length === 0) return null;

  return (
    <section className="px-6 pt-6 pb-2" aria-labelledby="recent-documents-heading">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2
          id="recent-documents-heading"
          className="text-sm font-medium text-muted-foreground flex items-center gap-1.5"
        >
          <Clock className="size-3.5" />
          Recent Documents
        </h2>
        <span className="text-xs text-muted-foreground tabular-nums">
          {docs.length} saved
        </span>
      </div>

      <div className="flex gap-2.5 overflow-x-auto pb-1">
        {docs.map((doc) => (
          <Link
            key={doc.id}
            href={`/templates/blank?layout=${encodeURIComponent(doc.id)}`}
            className="group flex shrink-0 items-center gap-3 rounded-xl border border-border bg-card px-3.5 py-2.5 min-w-[200px] max-w-[260px] transition-[transform,border-color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm active:scale-[0.98]"
          >
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors">
              <FileText className="size-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium leading-tight">
                {doc.name}
              </p>
              <p className="text-xs text-muted-foreground tabular-nums mt-0.5">
                {formatRelativeDate(doc.updatedAt)}
              </p>
            </div>
            <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground/60 group-hover:text-primary transition-colors" />
          </Link>
        ))}
      </div>
    </section>
  );
}

export default RecentDocuments;
