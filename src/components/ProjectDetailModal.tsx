import { useEffect, useState } from 'react';
import { Check, Monitor, Smartphone, Layers, X } from 'lucide-react';
import { PortfolioProject } from '../data/teachingData';
import {
  ProjectDeviceShowcase,
  ShowcaseDisplayMode,
} from './ProjectDeviceShowcase';
import { RichTextContent } from './RichTextContent';

interface ProjectDetailModalProps {
  project: PortfolioProject | null;
  onClose: () => void;
}

export function ProjectDetailModal({
  project,
  onClose,
}: ProjectDetailModalProps) {
  const [previewMode, setPreviewMode] =
    useState<ShowcaseDisplayMode>('combined');

  useEffect(() => {
    setPreviewMode('combined');
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-neutral-200 bg-[#FAF9F6] shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-neutral-200 bg-[#FAF9F6]/95 px-6 py-4 backdrop-blur-sm">
          <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-600">
            <span className="font-semibold text-neutral-900">
              {project.sector}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{project.year}</span>
            <span aria-hidden="true">·</span>
            <span>{project.client}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail proyek"
            className="flex h-9 w-9 items-center justify-center border border-neutral-200 bg-white text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 sm:p-8">
          {/* Interactive Desktop / Mobile Preview Switcher */}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-semibold text-neutral-600">
              Pratinjau Antarmuka Sistem
            </span>
            <div
              role="tablist"
              aria-label="Pilih mode pratinjau perangkat"
              className="inline-flex items-center gap-1 border border-neutral-200 bg-[#F1F0EC] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={previewMode === 'combined'}
                onClick={() => setPreviewMode('combined')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  previewMode === 'combined'
                    ? 'bg-white text-neutral-900 shadow-xs'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Gabungan</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={previewMode === 'desktop'}
                onClick={() => setPreviewMode('desktop')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  previewMode === 'desktop'
                    ? 'bg-white text-neutral-900 shadow-xs'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Desktop</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={previewMode === 'mobile'}
                onClick={() => setPreviewMode('mobile')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  previewMode === 'mobile'
                    ? 'bg-white text-neutral-900 shadow-xs'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mobile</span>
              </button>
            </div>
          </div>

          <ProjectDeviceShowcase
            variant={project.visualVariant}
            title={project.title}
            mode={previewMode}
            className="mb-6 h-[290px] w-full border border-neutral-200 sm:h-[320px]"
          />

          <p className="mb-2 text-sm font-medium text-[#1D4ED8]">
            {project.role}
          </p>
          <h3
            id="project-modal-title"
            className="mb-3 text-2xl font-semibold leading-tight tracking-tight text-neutral-900"
          >
            {project.title}
          </h3>
          <RichTextContent
            content={project.summary}
            className="mb-4 max-w-prose text-base leading-relaxed text-neutral-700"
          />

          {/* Zero-Pill Tech Stack Display */}
          <div className="mb-6 border-y border-neutral-200 py-3.5">
            <span className="mr-3 text-xs font-semibold text-neutral-500">
              Stack Teknologi:
            </span>
            <span className="font-mono text-xs text-neutral-900">
              {project.techStack.join(' · ')}
            </span>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <h4 className="mb-3 text-sm font-semibold text-neutral-900">
                Fitur Utama Sistem
              </h4>
              <ul className="space-y-2.5 text-sm text-neutral-700">
                {project.keyFeatures.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="font-mono text-xs font-medium text-[#1D4ED8] tabular-nums">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <span className="leading-relaxed">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="mb-3 text-sm font-semibold text-neutral-900">
                Dampak Proyek
              </h4>
              <ul className="space-y-2.5 text-sm text-neutral-700">
                {project.impactMetrics.map((impact, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]"
                      aria-hidden="true"
                    />
                    <span className="leading-relaxed">{impact}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-8 flex items-center justify-end border-t border-neutral-200 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="border border-neutral-900 bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-800 whitespace-nowrap shrink-0"
            >
              Tutup Detail Proyek
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
