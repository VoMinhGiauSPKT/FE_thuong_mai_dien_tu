'use client';

import dynamic from 'next/dynamic';
import type { MarkdownEditorProps } from '@/components/shared/markdown-editor-inner';
import { Skeleton } from '@/components/ui/skeleton';

export const MarkdownEditor = dynamic<MarkdownEditorProps>(
  () =>
    import('@/components/shared/markdown-editor-inner').then(
      (mod) => mod.MarkdownEditorInner,
    ),
  {
    ssr: false,
    loading: () => <Skeleton className="h-72 w-full rounded-lg" />,
  },
);
