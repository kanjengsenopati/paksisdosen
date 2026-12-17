import DOMPurify from 'dompurify';

const ALLOWED_TAGS = [
  'p',
  'br',
  'strong',
  'b',
  'em',
  'i',
  'u',
  'h2',
  'h3',
  'ul',
  'ol',
  'li',
  'code',
  'a',
  'blockquote',
];

const ALLOWED_ATTR = ['href', 'target', 'rel'];

const HTML_TAG_REGEX = /<(?:p|br|strong|b|em|i|u|h[1-6]|ul|ol|li|code|a|blockquote)\b[^>]*>/i;

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function isHtmlLike(value: string): boolean {
  return HTML_TAG_REGEX.test(value);
}

export function plainTextToHtml(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return '';

  const blocks = trimmed
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);

  return blocks
    .map((block) => `<p>${escapeHtml(block).replace(/\n/g, '<br />')}</p>`)
    .join('');
}

export function normalizeSafeUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  if (/^(javascript|data|vbscript|file):/i.test(trimmed)) {
    return null;
  }

  if (
    trimmed.startsWith('/') ||
    trimmed.startsWith('#') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://')
  ) {
    return trimmed;
  }

  if (/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(trimmed)) {
    return `https://${trimmed}`;
  }

  return null;
}

export function sanitizeRichHtml(dirtyHtml: string): string {
  if (!dirtyHtml || !dirtyHtml.trim()) return '';

  const clean = DOMPurify.sanitize(dirtyHtml, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    ALLOW_DATA_ATTR: false,
    ALLOWED_URI_REGEXP: /^(?:(?:https?|mailto):|\/|#)/i,
  });

  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
    return clean;
  }

  const doc = new DOMParser().parseFromString(clean, 'text/html');
  const anchors = doc.body.querySelectorAll('a');
  anchors.forEach((anchor) => {
    const rawHref = anchor.getAttribute('href') || '';
    const safeHref = normalizeSafeUrl(rawHref);
    if (!safeHref) {
      anchor.removeAttribute('href');
      anchor.removeAttribute('target');
      anchor.removeAttribute('rel');
    } else {
      anchor.setAttribute('href', safeHref);
      if (safeHref.startsWith('http://') || safeHref.startsWith('https://')) {
        anchor.setAttribute('target', '_blank');
        anchor.setAttribute('rel', 'noopener noreferrer');
      } else {
        anchor.removeAttribute('target');
        anchor.setAttribute('rel', 'noopener noreferrer');
      }
    }
  });

  return doc.body.innerHTML;
}

export function stripHtmlToPlainText(value: string): string {
  if (!value) return '';
  if (!isHtmlLike(value)) return value.trim();

  if (typeof window !== 'undefined' && typeof DOMParser !== 'undefined') {
    const clean = sanitizeRichHtml(value);
    const doc = new DOMParser().parseFromString(clean, 'text/html');
    return (doc.body.textContent || '').replace(/\s+/g, ' ').trim();
  }

  return value.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

export function toEditorHtml(value: string): string {
  if (!value || !value.trim()) return '';
  if (isHtmlLike(value)) {
    return sanitizeRichHtml(value);
  }
  return plainTextToHtml(value);
}

export function paragraphsToEditorHtml(paragraphs: string[]): string {
  if (!Array.isArray(paragraphs) || paragraphs.length === 0) return '';
  const combined = paragraphs
    .map((item) => toEditorHtml(item))
    .filter(Boolean)
    .join('');
  return sanitizeRichHtml(combined);
}

export function editorHtmlToParagraphs(html: string): string[] {
  const clean = sanitizeRichHtml(html);
  if (!stripHtmlToPlainText(clean)) {
    return [];
  }
  return [clean];
}

export function toRenderableRichHtml(value: string): string {
  if (!value || !value.trim()) return '';
  if (isHtmlLike(value)) {
    return sanitizeRichHtml(value);
  }
  return plainTextToHtml(value);
}

export function clampRichField(value: string, maxLen: number): string {
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (!isHtmlLike(trimmed)) {
    return trimmed.slice(0, maxLen);
  }
  const sanitized = sanitizeRichHtml(trimmed);
  if (sanitized.length <= maxLen) {
    return sanitized;
  }
  return sanitizeRichHtml(sanitized.slice(0, maxLen)).slice(0, maxLen);
}

