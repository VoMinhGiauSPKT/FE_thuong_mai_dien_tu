'use client';

import '@uiw/react-md-editor/markdown-editor.css';
import MDEditor from '@uiw/react-md-editor';
import { useTheme } from 'next-themes';
import { cn } from 'cn';
import { countWords } from '@/lib/string';

export interface MarkdownEditorProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  height?: number;
  maxWords?: number;
  disabled?: boolean;
  ariaInvalid?: boolean;
  className?: string;
}

export function MarkdownEditorInner({
  id,
  value,
  onChange,
  placeholder,
  height = 320,
  maxWords,
  disabled = false,
  ariaInvalid = false,
  className,
}: MarkdownEditorProps) {
  const { resolvedTheme } = useTheme();
  const colorMode = resolvedTheme === 'dark' ? 'dark' : 'light';
  const wordCount = countWords(value);
  const isOverLimit = maxWords !== undefined && wordCount > maxWords;

  return (
    <div className={cn('space-y-1.5', className)}>
      <div
        data-color-mode={colorMode}
        aria-invalid={ariaInvalid || isOverLimit || undefined}
        className={cn(
          'overflow-hidden rounded-lg border border-input bg-background transition-colors',
          (ariaInvalid || isOverLimit) && 'border-destructive',
          disabled && 'pointer-events-none opacity-60',
        )}
      >
        <MDEditor
          value={value}
          onChange={(nextValue) => onChange(nextValue ?? '')}
          height={height}
          preview="live"
          visibleDragbar={false}
          textareaProps={{
            id,
            placeholder,
            disabled,
          }}
        />
      </div>

      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>Hỗ trợ Markdown (**đậm**, *nghiêng*, tiêu đề, danh sách, liên kết)</span>
        {maxWords !== undefined ? (
          <span className={isOverLimit ? 'font-medium text-destructive' : undefined}>
            {wordCount}/{maxWords} từ
          </span>
        ) : null}
      </div>
    </div>
  );
}
