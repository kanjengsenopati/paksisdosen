import {
  Anchor,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Building2,
  Cpu,
  GraduationCap,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { LMSCourse } from '../data/teachingData';
import { PortalCampus, PortalDataset } from '../services/portalTugasService';
import { RichTextContent } from './RichTextContent';

interface CampusSelectorViewProps {
  campuses: PortalCampus[];
  courses: LMSCourse[];
  portalData: PortalDataset;
  loading: boolean;
  onSelectCampus: (campusSlug: string) => void;
  onBackToLanding: () => void;
  onOpenAdmin?: () => void;
}

export function CampusSelectorView({
  campuses,
  courses,
  portalData,
  loading,
  onSelectCampus,
  onBackToLanding,
  onOpenAdmin,
}: CampusSelectorViewProps) {
  return (
    <div className="min-h-screen bg-[#fafcfe] text-[#0f182b]">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[#dee6ed] bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <div className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#2b83f5] text-white shadow-xs">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0 leading-tight">
              <div className="truncate font-semibold tracking-tight text-[#0f182b]">
                Portal LMS &amp; Tugas Multi-Kampus
              </div>
              <div className="hidden truncate text-xs font-medium text-[#334155] sm:block">
                Pilih institusi kampus untuk mengakses modul, registrasi, dan pengumpulan tugas
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="hidden h-9 items-center rounded-xl px-3 text-xs font-semibold text-[#334155] transition-colors hover:bg-[#eef2f7] hover:text-[#0f182b] sm:inline-flex whitespace-nowrap shrink-0"
              >
                Admin
              </button>
            )}
            <button
              type="button"
              onClick={onBackToLanding}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#dee6ed] bg-white px-3.5 text-xs font-semibold text-[#0f182b] transition-colors hover:bg-[#eef2f7] whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Kembali ke Profil</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#2b83f5]">
            Gerbang Akademik Terpisah
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#0f182b] sm:text-4xl">
            Pilih Kampus Portal LMS &amp; Tugas
          </h1>
          <p className="mt-3 text-sm font-medium leading-relaxed text-[#334155] sm:text-base">
            Setiap kampus memiliki rute portal tersendiri dengan daftar kelas, nomor identitas
            verifikasi, daftar tugas URL, serta kurikulum modul LMS yang terisolasi penuh.
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {campuses.map((campus) => {
            const campusClasses = portalData.classes.filter(
              (c) => c.campusId === campus.id,
            );
            const campusParticipants = portalData.participants.filter(
              (p) => p.campusId === campus.id,
            );
            const campusCourses = courses.filter(
              (c) => c.campusScope === campus.id || c.campusScope === 'semua',
            );

            return (
              <article
                key={campus.id}
                className="card-premium flex flex-col justify-between p-6 sm:p-8 transition-all hover:border-[#2b83f5]/60"
              >
                <div>
                  <div className="flex items-start gap-4">
                    <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e6effc] text-[#2b83f5]">
                      {campus.id === 'pip' ? (
                        <Anchor className="h-5 w-5" aria-hidden="true" />
                      ) : campus.id === 'usm' ? (
                        <Cpu className="h-5 w-5" aria-hidden="true" />
                      ) : (
                        <Building2 className="h-5 w-5" aria-hidden="true" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div>
                        <span className="inline-flex items-center rounded-md bg-[#e6effc] px-2.5 py-1 text-[11px] font-semibold text-[#2b83f5]">
                          {campus.subtitle}
                        </span>
                      </div>
                      <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0f182b]">
                        {campus.name}
                      </h2>
                    </div>
                  </div>

                  <RichTextContent
                    content={campus.heroDescription}
                    compact
                    className="mt-3 text-sm font-medium leading-relaxed text-[#334155]"
                  />

                  {/* Individual Card-style Metrics Grid with Center Align */}
                  <div className="mt-6 grid grid-cols-3 gap-2.5">
                    <div className="rounded-xl border border-[#dee6ed] bg-[#f8fafc] p-3 text-center">
                      <p className="text-[11px] font-semibold text-[#334155]">Kelas</p>
                      <p className="mt-0.5 font-mono text-lg font-bold text-[#0f182b] tabular-nums">
                        {loading ? '—' : campusClasses.length}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#dee6ed] bg-[#f8fafc] p-3 text-center">
                      <p className="text-[11px] font-semibold text-[#334155]">
                        {campus.participantLabel}
                      </p>
                      <p className="mt-0.5 font-mono text-lg font-bold text-[#0f182b] tabular-nums">
                        {loading ? '—' : campusParticipants.length}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#dee6ed] bg-[#f8fafc] p-3 text-center">
                      <p className="text-[11px] font-semibold text-[#334155]">Modul LMS</p>
                      <p className="mt-0.5 font-mono text-lg font-bold text-[#0f182b] tabular-nums">
                        {campusCourses.length}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#334155]">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#0f182b]">
                      <ShieldCheck
                        className="h-3.5 w-3.5 text-[#2b83f5]"
                        aria-hidden="true"
                      />
                      Verifikasi {campus.identityLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <BookOpen className="h-3.5 w-3.5 text-[#2b83f5]" aria-hidden="true" />
                      {campus.taskItems.length} item tugas
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 text-[#2b83f5]" aria-hidden="true" />
                      Data &amp; Summary terpisah
                    </span>
                  </div>
                </div>

                <div className="mt-7">
                  <button
                    type="button"
                    onClick={() => onSelectCampus(campus.slug)}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#2b83f5] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#1b6cd8]"
                  >
                    <span>Masuk Portal {campus.shortName}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </main>
    </div>
  );
}
