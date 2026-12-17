import { useEffect } from 'react';
import { ArrowUpRight, X, Check } from 'lucide-react';
import { TeachingActivity } from '../data/teachingData';
import { ResilientImage } from './ResilientImage';
import { RichTextContent } from './RichTextContent';

interface ActivityDetailModalProps {
  activity: TeachingActivity | null;
  onClose: () => void;
  onOpenLMS: (courseId?: string) => void;
}

export function ActivityDetailModal({
  activity,
  onClose,
  onOpenLMS,
}: ActivityDetailModalProps) {
  useEffect(() => {
    if (!activity) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activity, onClose]);

  if (!activity) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="activity-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-neutral-200 bg-[#FAF9F6] shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-neutral-200 bg-[#FAF9F6]/95 px-6 py-4 backdrop-blur-sm">
          <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-600">
            <span className="font-medium text-neutral-900">{activity.category}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{activity.date}</span>
            <span aria-hidden="true">·</span>
            <span>{activity.location}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail aktivitas"
            className="flex h-9 w-9 items-center justify-center border border-neutral-200 bg-white text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 sm:p-8">
          <ResilientImage
            src={activity.imageUrl}
            alt={activity.imageAlt}
            fallbackTitle={activity.title}
            containerClassName="mb-6 aspect-[16/9] w-full border border-neutral-200"
          />

          <p className="mb-2 text-sm font-medium text-[#1D4ED8]">
            {activity.partner} · {activity.participants}
          </p>
          <h3
            id="activity-modal-title"
            className="mb-4 text-2xl font-semibold leading-tight tracking-tight text-neutral-900"
          >
            {activity.title}
          </h3>
          <RichTextContent
            content={activity.summary}
            className="mb-6 max-w-prose text-base leading-relaxed text-neutral-700"
          />

          <div className="grid gap-6 border-t border-neutral-200 pt-6 sm:grid-cols-2">
            <div>
              <h4 className="mb-3 text-sm font-semibold text-neutral-900">
                Pokok Bahasan Utama
              </h4>
              <ul className="space-y-2.5 text-sm text-neutral-700">
                {activity.syllabusHighlights.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="font-mono text-xs font-medium text-neutral-500 tabular-nums">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="mb-3 text-sm font-semibold text-neutral-900">
                Capaian Peserta
              </h4>
              <ul className="space-y-2.5 text-sm text-neutral-700">
                {activity.outcomes.map((outcome, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]"
                      aria-hidden="true"
                    />
                    <span>{outcome}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-neutral-200 pt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium text-neutral-700 transition-colors hover:text-neutral-900 whitespace-nowrap shrink-0"
            >
              Tutup
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenLMS(activity.linkedCourseId);
              }}
              className="inline-flex items-center gap-2 bg-[#1D4ED8] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] whitespace-nowrap shrink-0"
            >
              <span>Buka Materi Terkait di LMS</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
