import { useEffect, useRef, useState } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import {
  Bold,
  Check,
  Code,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  Redo2,
  RemoveFormatting,
  Underline,
  Undo2,
  Unlink,
  X,
} from 'lucide-react';
import {
  normalizeSafeUrl,
  sanitizeRichHtml,
  stripHtmlToPlainText,
  toEditorHtml,
} from '../utils/richText';

interface RichTextEditorProps {
  id?: string;
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeightClass?: string;
  compact?: boolean;
  ariaLabel?: string;
}

export function RichTextEditor({
  id,
  value,
  onChange,
  placeholder = 'Tulis konten di sini...',
  minHeightClass = 'min-h-[110px]',
  compact = false,
  ariaLabel,
}: RichTextEditorProps) {
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrlInput, setLinkUrlInput] = useState('');
  const [linkError, setLinkError] = useState<string | null>(null);
  const [, setSelectionVersion] = useState(0);

  const lastEmittedValueRef = useRef<string>(value);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        codeBlock: false,
        blockquote: false,
        horizontalRule: false,
        strike: false,
        link: {
          openOnClick: false,
          autolink: true,
          HTMLAttributes: {
            rel: 'noopener noreferrer',
            target: '_blank',
          },
        },
      }),
      Placeholder.configure({
        placeholder,
      }),
    ],
    content: toEditorHtml(value),
    editorProps: {
      attributes: {
        ...(id ? { id } : {}),
        ...(ariaLabel ? { 'aria-label': ariaLabel } : {}),
        class: `rich-text-editor-body ${minHeightClass} w-full px-3 py-2.5 text-sm leading-relaxed text-neutral-900 focus:outline-none`,
      },
    },
    onUpdate: ({ editor: currentEditor }) => {
      const rawHtml = currentEditor.getHTML();
      const plain = stripHtmlToPlainText(rawHtml);
      const nextValue = plain ? sanitizeRichHtml(rawHtml) : '';
      lastEmittedValueRef.current = nextValue;
      onChangeRef.current(nextValue);
    },
    onSelectionUpdate: () => {
      setSelectionVersion((v) => v + 1);
    },
    onTransaction: () => {
      setSelectionVersion((v) => v + 1);
    },
  });

  useEffect(() => {
    if (!editor) return;
    if (value === lastEmittedValueRef.current) return;

    const normalizedIncoming = toEditorHtml(value);
    const currentHtml = editor.getHTML();
    const currentNormalized = stripHtmlToPlainText(currentHtml)
      ? sanitizeRichHtml(currentHtml)
      : '';

    if (normalizedIncoming !== currentNormalized) {
      lastEmittedValueRef.current = value;
      editor.commands.setContent(normalizedIncoming, { emitUpdate: false });
    }
  }, [editor, value]);

  if (!editor) {
    return (
      <div
        className={`border border-neutral-300 bg-white ${minHeightClass} p-3 text-xs text-[#334155]`}
      >
        Memuat editor teks...
      </div>
    );
  }

  const openLinkPopover = () => {
    const existingHref = (editor.getAttributes('link').href as string) || '';
    setLinkUrlInput(existingHref);
    setLinkError(null);
    setLinkOpen((prev) => !prev);
  };

  const applyLink = () => {
    const safeUrl = normalizeSafeUrl(linkUrlInput);
    if (!safeUrl) {
      setLinkError(
        'Masukkan tautan valid (https://..., http://..., mailto:..., atau /path).',
      );
      return;
    }

    editor
      .chain()
      .focus()
      .extendMarkRange('link')
      .setLink({ href: safeUrl })
      .run();
    setLinkOpen(false);
    setLinkError(null);
  };

  const removeLink = () => {
    editor.chain().focus().extendMarkRange('link').unsetLink().run();
    setLinkOpen(false);
    setLinkError(null);
  };

  const clearFormatting = () => {
    editor.chain().focus().unsetAllMarks().clearNodes().run();
  };

  const btnBase = compact
    ? 'inline-flex h-7 w-7 shrink-0 items-center justify-center border text-xs transition-colors'
    : 'inline-flex h-7 min-w-7 shrink-0 items-center justify-center border px-2 text-xs transition-colors';

  const getBtnClass = (isActive: boolean) =>
    `${btnBase} ${
      isActive
        ? 'border-[#1D4ED8]/40 bg-[#1D4ED8]/10 text-[#1D4ED8] font-semibold'
        : 'border-transparent bg-transparent text-[#334155] hover:border-neutral-300 hover:bg-white hover:text-neutral-900'
    }`;

  return (
    <div className="border border-neutral-300 bg-white transition-colors focus-within:border-[#1D4ED8] focus-within:ring-1 focus-within:ring-[#1D4ED8]/20">
      <div
        role="toolbar"
        aria-label="Pemformatan teks"
        className={`flex items-center border-b border-neutral-200 bg-[#F8FAFC] ${
          compact
            ? 'flex-wrap gap-0.5 px-1.5 py-1 md:flex-nowrap md:overflow-x-auto'
            : 'flex-wrap gap-1 px-2 py-1.5'
        }`}
      >
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          aria-label="Tebal (Ctrl+B)"
          title="Tebal (Ctrl+B)"
          aria-pressed={editor.isActive('bold')}
          className={getBtnClass(editor.isActive('bold'))}
        >
          <Bold className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          aria-label="Miring (Ctrl+I)"
          title="Miring (Ctrl+I)"
          aria-pressed={editor.isActive('italic')}
          className={getBtnClass(editor.isActive('italic'))}
        >
          <Italic className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          aria-label="Garis Bawah (Ctrl+U)"
          title="Garis Bawah (Ctrl+U)"
          aria-pressed={editor.isActive('underline')}
          className={getBtnClass(editor.isActive('underline'))}
        >
          <Underline className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleCode().run()}
          aria-label="Kode Inline"
          title="Kode Inline"
          aria-pressed={editor.isActive('code')}
          className={getBtnClass(editor.isActive('code'))}
        >
          <Code className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <span className="mx-0.5 h-4 w-px bg-neutral-300" aria-hidden="true" />

        <button
          type="button"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
          aria-label="Heading 2"
          title="Subjudul H2"
          aria-pressed={editor.isActive('heading', { level: 2 })}
          className={getBtnClass(editor.isActive('heading', { level: 2 }))}
        >
          <Heading2 className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 3 }).run()
          }
          aria-label="Heading 3"
          title="Subjudul H3"
          aria-pressed={editor.isActive('heading', { level: 3 })}
          className={getBtnClass(editor.isActive('heading', { level: 3 }))}
        >
          <Heading3 className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <span className="mx-0.5 h-4 w-px bg-neutral-300" aria-hidden="true" />

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          aria-label="Daftar Poin"
          title="Daftar Poin"
          aria-pressed={editor.isActive('bulletList')}
          className={getBtnClass(editor.isActive('bulletList'))}
        >
          <List className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          aria-label="Daftar Bernomor"
          title="Daftar Bernomor"
          aria-pressed={editor.isActive('orderedList')}
          className={getBtnClass(editor.isActive('orderedList'))}
        >
          <ListOrdered className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <span className="mx-0.5 h-4 w-px bg-neutral-300" aria-hidden="true" />

        <button
          type="button"
          onClick={openLinkPopover}
          aria-label="Sisipkan atau Edit Tautan"
          title="Sisipkan / Edit Tautan"
          aria-pressed={editor.isActive('link') || linkOpen}
          className={getBtnClass(editor.isActive('link') || linkOpen)}
        >
          <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        {editor.isActive('link') && (
          <button
            type="button"
            onClick={removeLink}
            aria-label="Hapus Tautan"
            title="Hapus Tautan"
            className={getBtnClass(false)}
          >
            <Unlink className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}

        <button
          type="button"
          onClick={clearFormatting}
          aria-label="Bersihkan Format"
          title="Bersihkan Format"
          className={getBtnClass(false)}
        >
          <RemoveFormatting className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={() => editor.chain().focus().undo().run()}
            disabled={!editor.can().undo()}
            aria-label="Urungkan"
            title="Urungkan (Ctrl+Z)"
            className={`${getBtnClass(false)} disabled:opacity-35 disabled:hover:border-transparent disabled:hover:bg-transparent`}
          >
            <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => editor.chain().focus().redo().run()}
            disabled={!editor.can().redo()}
            aria-label="Ulangi"
            title="Ulangi (Ctrl+Shift+Z)"
            className={`${getBtnClass(false)} disabled:opacity-35 disabled:hover:border-transparent disabled:hover:bg-transparent`}
          >
            <Redo2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {linkOpen && (
        <div className="border-b border-neutral-200 bg-neutral-50 px-3 py-2">
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="url"
              value={linkUrlInput}
              onChange={(e) => {
                setLinkUrlInput(e.target.value);
                if (linkError) setLinkError(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  applyLink();
                } else if (e.key === 'Escape') {
                  e.preventDefault();
                  setLinkOpen(false);
                }
              }}
              placeholder="https://contoh.ac.id/materi"
              className="min-w-[200px] flex-1 border border-neutral-300 bg-white px-2.5 py-1 font-mono text-xs text-neutral-900 focus:border-[#1D4ED8] focus:outline-none"
            />
            <button
              type="button"
              onClick={applyLink}
              className="inline-flex items-center gap-1 bg-[#1D4ED8] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#1E40AF]"
            >
              <Check className="h-3 w-3" aria-hidden="true" />
              <span>Terapkan</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setLinkOpen(false);
                setLinkError(null);
              }}
              className="inline-flex items-center gap-1 border border-neutral-300 bg-white px-2.5 py-1 text-xs font-medium text-[#334155] hover:border-neutral-900"
            >
              <X className="h-3 w-3" aria-hidden="true" />
              <span>Batal</span>
            </button>
          </div>
          {linkError && (
            <p className="mt-1.5 text-[11px] font-medium text-red-600">
              {linkError}
            </p>
          )}
        </div>
      )}

      <EditorContent editor={editor} />
    </div>
  );
}
