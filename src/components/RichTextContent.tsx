import { useMemo } from 'react';
import { toRenderableRichHtml } from '../utils/richText';

interface RichTextContentProps {
  content: string | string[];
  className?: string;
  compact?: boolean;
}

export function RichTextContent({
  content,
  className = '',
  compact = false,
}: RichTextContentProps) {
  const sanitizedHtml = useMemo(() => {
    if (Array.isArray(content)) {
      return content
        .map((item) => toRenderableRichHtml(item))
        .filter(Boolean)
        .join('');
    }
    return toRenderableRichHtml(content || '');
  }, [content]);

  if (!sanitizedHtml) {
    return null;
  }

  return (
    <div
      className={`${compact ? 'rich-text-prose-compact' : 'rich-text-prose'} ${className}`}
      dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
    />
  );
}
