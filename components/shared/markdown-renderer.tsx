'use client';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { cn } from 'cn';

interface MarkdownRendererProps {
  content?: string | null;
  fallback?: string;
  className?: string;
}

export function MarkdownRenderer({
  content,
  fallback = 'Chưa cập nhật',
  className,
}: MarkdownRendererProps) {
  const trimmed = content?.trim();

  if (!trimmed) {
    return (
      <p className="text-sm text-muted-foreground">{fallback}</p>
    );
  }

  return (
    <article
      className={cn(
        'prose prose-sm max-w-none break-words text-foreground/90 dark:prose-invert prose-headings:font-semibold prose-headings:text-foreground prose-a:text-primary prose-a:no-underline hover:prose-a:underline prose-img:rounded-lg prose-pre:rounded-lg',
        className,
      )}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children, ...props }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              {...props}
            >
              {children}
            </a>
          ),
          img: ({ src, alt, ...props }) => {
            if (!src || typeof src !== 'string' || !src.trim()) {
              return null;
            }
            return (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={src}
                alt={alt || ''}
                loading="lazy"
                className="max-h-96 rounded-lg object-contain"
                {...props}
              />
            );
          },
        }}
      >
        {trimmed}
      </ReactMarkdown>
    </article>
  );
}
