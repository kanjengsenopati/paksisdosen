import { useState, FormEvent } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Menu,
  X,
} from 'lucide-react';
import {
  ActivityCategory,
  CurriculumPillar,
  PortfolioProject,
  ProjectSector,
  SiteProfile,
  TeachingActivity,
  TeachingMetric,
  Testimonial,
} from '../data/teachingData';
import { ResilientImage } from './ResilientImage';
import { RichTextContent } from './RichTextContent';
import { ActivityDetailModal } from './ActivityDetailModal';
import { ProjectDeviceShowcase } from './ProjectDeviceShowcase';
import { ProjectDetailModal } from './ProjectDetailModal';

export interface InquiryFormState {
  name: string;
  email: string;
  organization: string;
  collaborationType: string;
  message: string;
}

interface LandingViewProps {
  profile: SiteProfile;
  metrics: TeachingMetric[];
  activities: TeachingActivity[];
  projects: PortfolioProject[];
  pillars: CurriculumPillar[];
  testimonials: Testimonial[];
  onSubmitInquiry: (data: InquiryFormState) => Promise<{ id: string }>;
  onOpenLMS: (courseId?: string, campusSlug?: string) => void;
  onOpenAdmin: () => void;
  completedCount: number;
  totalLessonCount: number;
}

type FilterOption = 'Semua' | ActivityCategory;
type ProjectFilterOption = 'Semua' | ProjectSector;
type ShowcaseTab = 'aktivitas' | 'portofolio';

const FILTER_OPTIONS: FilterOption[] = [
  'Semua',
  'Perkuliahan',
  'Pelatihan Khusus',
  'Bootcamp',
  'Lokakarya',
  'Mentoring',
];

const PROJECT_FILTER_OPTIONS: ProjectFilterOption[] = [
  'Semua',
  'ERP, HRM & Pendidikan',
  'Konstruksi & Properti',
  'Publikasi & Hospitality',
  'Retail & PoS',
];

export function LandingView({
  profile,
  metrics,
  activities,
  projects,
  pillars,
  testimonials,
  onSubmitInquiry,
  onOpenLMS,
  onOpenAdmin,
  completedCount,
  totalLessonCount,
}: LandingViewProps) {
  const [sectionTab, setSectionTab] = useState<ShowcaseTab>('aktivitas');
  const [activeFilter, setActiveFilter] = useState<FilterOption>('Semua');
  const [activeProjectFilter, setActiveProjectFilter] =
    useState<ProjectFilterOption>('Semua');
  const [selectedActivity, setSelectedActivity] =
    useState<TeachingActivity | null>(null);
  const [selectedProject, setSelectedProject] =
    useState<PortfolioProject | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [formState, setFormState] = useState<InquiryFormState>({
    name: '',
    email: '',
    organization: '',
    collaborationType: 'Pelatihan SIPKOL (Vibe Coding)',
    message: '',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const filteredActivities =
    activeFilter === 'Semua'
      ? activities
      : activities.filter((item) => item.category === activeFilter);

  const filteredProjects =
    activeProjectFilter === 'Semua'
      ? projects
      : projects.filter((item) => item.sector === activeProjectFilter);

  const handleInquirySubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;

    const errors: Record<string, string> = {};

    if (formState.name.trim().length < 2) {
      errors.name = 'Nama lengkap minimal terdiri dari 2 karakter.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formState.email.trim())) {
      errors.email = 'Masukkan alamat email yang valid.';
    }
    if (formState.message.trim().length < 15) {
      errors.message =
        'Tuliskan ringkasan kebutuhan atau topik materi minimal 15 karakter.';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setFormErrors({});
    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const result = await onSubmitInquiry(formState);
      setSubmittedId(result.id);
      setIsSubmitted(true);
    } catch {
      setSubmitError(
        'Gagal menyimpan permintaan ke server cloud. Periksa koneksi internet Anda lalu coba kirim ulang.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetInquiryForm = () => {
    setFormState({
      name: '',
      email: '',
      organization: '',
      collaborationType: 'Pelatihan SIPKOL (Vibe Coding)',
      message: '',
    });
    setFormErrors({});
    setSubmitError(null);
    setSubmittedId(null);
    setIsSubmitted(false);
  };

  const updateField = (field: keyof InquiryFormState, value: string) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#111827]">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 border-b border-neutral-200/80 bg-[#FAF9F6]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-3.5 sm:px-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#beranda"
            className="text-sm font-semibold tracking-tight text-neutral-900 whitespace-nowrap shrink-0 sm:text-base lg:text-lg"
          >
            {profile.name}
          </a>

          {/* Zone 2: 4 single-line Navigation Links */}
          <nav
            aria-label="Navigasi Utama"
            className="hidden items-center gap-7 text-sm font-medium text-[#334155] lg:flex"
          >
            <a
              href="#tentang"
              className="transition-colors duration-150 hover:text-neutral-900 hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
            >
              Tentang
            </a>
            <a
              href="#aktivitas"
              className="transition-colors duration-150 hover:text-neutral-900 hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
            >
              Aktivitas
            </a>
            <a
              href="#kurikulum"
              className="transition-colors duration-150 hover:text-neutral-900 hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
            >
              Kurikulum
            </a>
            <a
              href="#kontak"
              className="transition-colors duration-150 hover:text-neutral-900 hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
            >
              Kontak
            </a>
          </nav>

          {/* Zone 3: 1 Primary CTA Action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onOpenLMS()}
              className="inline-flex items-center gap-2 bg-[#1D4ED8] px-3.5 py-2 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#1E40AF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] whitespace-nowrap shrink-0 sm:px-4 sm:text-sm"
            >
              <span>Masuk ke LMS</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              aria-expanded={mobileMenuOpen}
              className="flex h-10 w-10 items-center justify-center border border-neutral-200 bg-white text-neutral-800 lg:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Navigasi Seluler"
            className="border-t border-neutral-200 bg-[#FAF9F6] px-6 py-4 lg:hidden"
          >
            <div className="flex flex-col gap-3 text-sm font-medium text-neutral-700">
              <a
                href="#tentang"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 hover:text-neutral-900"
              >
                Tentang
              </a>
              <a
                href="#aktivitas"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 hover:text-neutral-900"
              >
                Aktivitas
              </a>
              <a
                href="#kurikulum"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 hover:text-neutral-900"
              >
                Kurikulum
              </a>
              <a
                href="#kontak"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 hover:text-neutral-900"
              >
                Kontak
              </a>
            </div>
          </nav>
        )}
      </header>

      <main id="beranda">
        {/* Hero Split Section */}
        <section className="mx-auto max-w-6xl px-6 pb-12 pt-12 sm:px-8 sm:pt-16 lg:pb-16 lg:pt-20">
          <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col justify-between lg:col-span-7">
              <div>
                <p className="mb-4 text-sm font-medium text-[#334155]">
                  {profile.heroKicker}
                </p>

                <h1 className="mb-6 text-[clamp(2.25rem,4.1vw,3.6rem)] font-bold leading-[1.08] tracking-tight text-neutral-900">
                  {profile.heroTitle.includes('AI Agent') ? (
                    <>
                      {profile.heroTitle.split('AI Agent')[0]}
                      <span className="font-serif font-medium italic text-[#1D4ED8]">
                        AI Agent
                      </span>
                      {profile.heroTitle.split('AI Agent').slice(1).join('AI Agent')}
                    </>
                  ) : (
                    profile.heroTitle
                  )}
                </h1>

                <RichTextContent
                  content={profile.heroDescription}
                  className="mb-8 max-w-xl text-base leading-relaxed text-neutral-700 sm:text-lg"
                />
              </div>

              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onOpenLMS()}
                    className="inline-flex items-center gap-2.5 bg-[#1D4ED8] px-6 py-3.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#1E40AF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] whitespace-nowrap shrink-0"
                  >
                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                    <span>Buka Portal LMS</span>
                  </button>

                  <a
                    href="#aktivitas"
                    className="inline-flex items-center gap-2 border border-neutral-300 bg-white px-5 py-3.5 text-sm font-medium text-neutral-900 transition-colors duration-150 hover:border-neutral-900 whitespace-nowrap shrink-0"
                  >
                    <span>Aktivitas &amp; Portofolio</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#334155]">
                  <span>Rute cepat kampus:</span>
                  <button
                    type="button"
                    onClick={() => onOpenLMS(undefined, 'pip')}
                    className="inline-flex items-center gap-1 font-semibold text-[#1D4ED8] hover:underline"
                  >
                    <span>Portal PIP Semarang (NIT)</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => onOpenLMS(undefined, 'usm')}
                    className="inline-flex items-center gap-1 font-semibold text-[#1D4ED8] hover:underline"
                  >
                    <span>Portal SIPKOL USM (NIM)</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                {completedCount > 0 && (
                  <p className="text-xs text-[#334155] tabular-nums">
                    Progres belajar tersimpan di peramban Anda:{' '}
                    <span className="font-semibold text-neutral-900">
                      {completedCount} dari {totalLessonCount} modul selesai
                    </span>
                    .
                  </p>
                )}
              </div>
            </div>

            <div className="lg:col-span-5">
              <ResilientImage
                src={profile.portraitUrl}
                alt={profile.portraitAlt}
                fallbackTitle={profile.name}
                containerClassName="aspect-square lg:aspect-auto lg:h-full lg:min-h-[420px] w-full border border-neutral-200"
                className="h-full w-full object-cover object-top"
              />
            </div>
          </div>

          {/* 4-Column Full-Width KPI Strip directly below Hero split */}
          <div className="mt-12 grid grid-cols-2 border-y border-neutral-200 bg-[#F1F0EC]/70 lg:grid-cols-4">
            {metrics.map((metric, idx) => (
              <div
                key={`${metric.label}-${idx}`}
                className={`p-6 ${
                  idx % 2 === 0 ? 'border-r border-neutral-200' : ''
                } ${
                  idx < 2 ? 'border-b border-neutral-200 lg:border-b-0' : ''
                } ${idx < 3 ? 'lg:border-r lg:border-neutral-200' : ''}`}
              >
                <div className="font-mono text-2xl font-semibold tracking-tight text-neutral-900 tabular-nums sm:text-3xl">
                  {metric.value}
                </div>
                <div className="mt-1.5 text-sm font-semibold text-neutral-900">
                  {metric.label}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#334155]">
                  {metric.context}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Tentang / Filosofi Mengajar */}
        <section
          id="tentang"
          className="border-t border-neutral-200 bg-white py-16 lg:py-24"
        >
          <div className="mx-auto max-w-6xl px-6 sm:px-8">
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="space-y-8 lg:col-span-5">
                <div>
                  <p className="mb-3 text-sm font-medium text-[#1D4ED8]">
                    Tentang & Filosofi Pengajaran
                  </p>
                  <h2 className="text-3xl font-bold leading-tight tracking-tight text-neutral-900 sm:text-4xl">
                    Belajar teknologi melalui{' '}
                    <span className="font-serif font-medium italic">
                      nalar sistem
                    </span>
                    , bukan hafalan sintaks.
                  </h2>
                </div>

                {/* Riwayat Mengajar */}
                <div>
                  <h3 className="mb-3 text-sm font-semibold text-neutral-900">
                    Riwayat Mengajar
                  </h3>
                  <ol className="divide-y divide-neutral-200 border-y border-neutral-200">
                    {profile.teachingHistory.map((item, idx) => (
                      <li key={`${item.number}-${idx}`} className="py-3">
                        <div className="flex items-baseline justify-between gap-3">
                          <div className="flex items-baseline gap-3">
                            <span className="font-mono text-xs font-medium text-[#1D4ED8] tabular-nums shrink-0">
                              {item.number}.
                            </span>
                            <span className="text-sm font-semibold text-neutral-900">
                              {item.role}
                            </span>
                          </div>
                          <span className="font-mono text-xs font-medium text-[#334155] tabular-nums shrink-0">
                            {item.period}
                          </span>
                        </div>
                        <p className="mt-1 pl-7 text-sm text-[#334155]">
                          {item.institution}
                        </p>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              <div className="space-y-6 lg:col-span-7">
                <RichTextContent
                  content={profile.aboutParagraphs}
                  className="max-w-prose text-base leading-relaxed text-neutral-700"
                />

                <div className="grid gap-6 border-t border-neutral-200 pt-6 sm:grid-cols-2">
                  <div>
                    <h3 className="text-sm font-semibold text-neutral-900">
                      Fokus Keilmuan Utama
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#334155]">
                      AI, AI Agent, Vibe Coding, DevOps, Laravel, Next.js,
                      PostgreSQL, dan Business Intelligence.
                    </p>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-neutral-900">
                      Afiliasi & Peran Mengajar
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#334155]">
                      Dosen di STEKOM/UNISTEKOM (2005–2022), dosen di PIP
                      Semarang (2022–sekarang), serta Special Trainer SIPKOL
                      Vibe Coding di USM.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Riwayat Pendidikan — Full Width 1 Kolom, 1 Baris per Item dengan Prominent Badge */}
            <div className="mt-12 border-t border-neutral-200 pt-10">
              <div className="mb-4 flex items-baseline justify-between gap-4">
                <h3 className="text-base font-semibold tracking-tight text-neutral-900">
                  Riwayat Pendidikan
                </h3>
                <span className="font-mono text-xs text-[#334155] tabular-nums">
                  {profile.educationHistory.length} Jenjang Akademik
                </span>
              </div>

              <ol className="divide-y divide-neutral-200 border-y border-neutral-200">
                {profile.educationHistory.map((edu, idx) => (
                  <li
                    key={`${edu.number}-${idx}`}
                    className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
                  >
                    <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap sm:gap-4">
                      <span className="font-mono text-xs font-medium text-[#334155] tabular-nums shrink-0">
                        {edu.number}.
                      </span>
                      <span className="inline-flex min-w-[76px] items-center justify-center rounded-sm bg-[#1D4ED8] px-3 py-1 font-mono text-xs font-semibold tracking-wide text-white shadow-xs shrink-0">
                        {edu.degree}
                      </span>
                      <span className="text-sm font-semibold text-neutral-900 sm:text-base">
                        {edu.major}
                      </span>
                    </div>

                    <span className="pl-7 text-sm font-medium text-neutral-700 sm:pl-0 sm:text-right shrink-0">
                      {edu.institution}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* Aktivitas Mengajar & Portofolio Proyek Section */}
        <section
          id="aktivitas"
          className="border-t border-neutral-200 bg-[#FAF9F6] py-16 lg:py-24"
        >
          <div className="mx-auto max-w-6xl px-6 sm:px-8">
            <div className="flex flex-col justify-between gap-6 border-b border-neutral-200 pb-6 lg:flex-row lg:items-end">
              <div>
                <p className="mb-2 text-sm font-medium text-[#1D4ED8]">
                  Rekam Jejak Mengajar &amp; Karya Rekayasa
                </p>
                <h2 className="text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">
                  {sectionTab === 'aktivitas'
                    ? 'Aktivitas Mengajar Terbaru'
                    : 'Portofolio Proyek Sistem & Aplikasi'}
                </h2>
              </div>

              {/* Primary Section Switcher Tabs */}
              <div
                role="tablist"
                aria-label="Pilih tampilan aktivitas mengajar atau portofolio proyek"
                className="inline-flex items-center gap-1 border border-neutral-300 bg-[#F1F0EC] p-1 self-start lg:self-auto"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={sectionTab === 'aktivitas'}
                  onClick={() => setSectionTab('aktivitas')}
                  className={`px-4 py-2 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 sm:text-sm ${
                    sectionTab === 'aktivitas'
                      ? 'bg-[#111827] text-white'
                      : 'text-neutral-700 hover:text-neutral-900'
                  }`}
                >
                  Aktivitas Mengajar ({activities.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={sectionTab === 'portofolio'}
                  onClick={() => setSectionTab('portofolio')}
                  className={`px-4 py-2 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 sm:text-sm ${
                    sectionTab === 'portofolio'
                      ? 'bg-[#111827] text-white'
                      : 'text-neutral-700 hover:text-neutral-900'
                  }`}
                >
                  Portofolio Proyek ({projects.length})
                </button>
              </div>
            </div>

            {sectionTab === 'aktivitas' ? (
              <>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                  <p className="text-sm text-[#334155]">
                    Dokumentasi perkuliahan di Kampus PIP Semarang, pelatihan
                    khusus SIPKOL di Universitas Semarang, bootcamp, dan
                    mentoring.
                  </p>

                  {/* Segmented Category Filter Control */}
                  <div
                    role="tablist"
                    aria-label="Filter kategori aktivitas mengajar"
                    className="flex flex-wrap items-center gap-1 border border-neutral-200 bg-[#F1F0EC] p-1"
                  >
                    {FILTER_OPTIONS.map((category) => {
                      const isActive = activeFilter === category;
                      return (
                        <button
                          key={category}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          onClick={() => setActiveFilter(category)}
                          className={`px-3.5 py-2 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                            isActive
                              ? 'bg-white text-neutral-900 shadow-xs'
                              : 'text-[#334155] hover:text-neutral-900'
                          }`}
                        >
                          {category}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {filteredActivities.length === 0 ? (
                  <div className="mt-10 border border-neutral-200 bg-white p-10 text-center">
                    <p className="text-base font-medium text-neutral-900">
                      Belum ada sesi untuk kategori ini.
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveFilter('Semua')}
                      className="mt-4 bg-[#1D4ED8] px-4 py-2 text-sm font-medium text-white hover:bg-[#1E40AF]"
                    >
                      Tampilkan Semua Aktivitas
                    </button>
                  </div>
                ) : (
                  <div className="mt-8 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                    {filteredActivities.map((activity, idx) => {
                      const isFeatured =
                        activeFilter === 'Semua' && idx === 0 && activity.featured;

                      return (
                        <article
                          key={activity.id}
                          className={`flex flex-col justify-between border border-neutral-200 bg-white transition-colors duration-150 hover:border-neutral-400 ${
                            isFeatured ? 'md:col-span-2 lg:grid lg:grid-cols-12' : ''
                          }`}
                        >
                          <div className={isFeatured ? 'lg:col-span-6' : ''}>
                            <ResilientImage
                              src={activity.imageUrl}
                              alt={activity.imageAlt}
                              fallbackTitle={activity.title}
                              containerClassName={
                                isFeatured
                                  ? 'aspect-[4/3] h-full w-full border-b border-neutral-200 lg:border-b-0 lg:border-r'
                                  : 'aspect-[4/3] w-full border-b border-neutral-200'
                              }
                            />
                          </div>

                          <div
                            className={`flex flex-col justify-between p-6 ${
                              isFeatured ? 'lg:col-span-6 lg:p-8' : 'flex-1'
                            }`}
                          >
                            <div>
                              <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-[#334155]">
                                <span className="font-semibold text-neutral-900">
                                  {activity.category}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="tabular-nums">{activity.date}</span>
                                <span aria-hidden="true">·</span>
                                <span>{activity.participants}</span>
                              </div>

                              <h3
                                className={`font-semibold leading-snug tracking-tight text-neutral-900 ${
                                  isFeatured ? 'text-2xl' : 'text-lg'
                                }`}
                              >
                                {activity.title}
                              </h3>

                              <p className="mt-2 text-xs font-medium text-[#334155]">
                                {activity.partner} · {activity.location}
                              </p>

                              <RichTextContent
                                content={activity.summary}
                                compact
                                className="mt-3 line-clamp-3 text-sm leading-relaxed text-neutral-700"
                              />
                            </div>

                            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 pt-4">
                              <button
                                type="button"
                                onClick={() => setSelectedActivity(activity)}
                                className="text-sm font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 transition-colors hover:decoration-neutral-900 whitespace-nowrap shrink-0"
                              >
                                Detail Sesi
                              </button>

                              {activity.linkedCourseId && (
                                <button
                                  type="button"
                                  onClick={() => onOpenLMS(activity.linkedCourseId)}
                                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1D4ED8] transition-colors hover:text-[#1E40AF] whitespace-nowrap shrink-0"
                                >
                                  <span>Buka di LMS</span>
                                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                                </button>
                              )}
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                  <p className="text-sm text-[#334155]">
                    Etalase sistem informasi, aplikasi bisnis, dan platform
                    digital yang telah dirancang dan diimplementasikan.
                  </p>

                  {/* Project Sector Filter */}
                  <div
                    role="tablist"
                    aria-label="Filter sektor portofolio proyek"
                    className="flex flex-wrap items-center gap-1 border border-neutral-200 bg-[#F1F0EC] p-1"
                  >
                    {PROJECT_FILTER_OPTIONS.map((sector) => {
                      const isActive = activeProjectFilter === sector;
                      return (
                        <button
                          key={sector}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          onClick={() => setActiveProjectFilter(sector)}
                          className={`px-3.5 py-2 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                            isActive
                              ? 'bg-white text-neutral-900 shadow-xs'
                              : 'text-[#334155] hover:text-neutral-900'
                          }`}
                        >
                          {sector}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {filteredProjects.length === 0 ? (
                  <div className="mt-10 border border-neutral-200 bg-white p-10 text-center">
                    <p className="text-base font-medium text-neutral-900">
                      Belum ada proyek untuk sektor ini.
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveProjectFilter('Semua')}
                      className="mt-4 bg-[#1D4ED8] px-4 py-2 text-sm font-medium text-white hover:bg-[#1E40AF]"
                    >
                      Tampilkan Semua Proyek
                    </button>
                  </div>
                ) : (
                  <div className="mt-8 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                    {filteredProjects.map((project, idx) => {
                      const isFeatured =
                        activeProjectFilter === 'Semua' &&
                        idx === 0 &&
                        project.featured;

                      return (
                        <article
                          key={project.id}
                          className={`flex flex-col justify-between border border-neutral-200 bg-white transition-colors duration-150 hover:border-neutral-400 ${
                            isFeatured ? 'md:col-span-2 lg:grid lg:grid-cols-12' : ''
                          }`}
                        >
                          <div className={isFeatured ? 'lg:col-span-6' : ''}>
                            <ProjectDeviceShowcase
                              variant={project.visualVariant}
                              title={project.title}
                              mode="combined"
                              className={
                                isFeatured
                                  ? 'h-[260px] w-full border-b border-neutral-200 sm:h-[290px] lg:h-full lg:min-h-[300px] lg:border-b-0 lg:border-r'
                                  : 'h-[230px] w-full border-b border-neutral-200 sm:h-[245px]'
                              }
                            />
                          </div>

                          <div
                            className={`flex flex-col justify-between p-6 ${
                              isFeatured ? 'lg:col-span-6 lg:p-8' : 'flex-1'
                            }`}
                          >
                            <div>
                              {/* Unboxed metadata */}
                              <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-[#334155]">
                                <span className="font-semibold text-neutral-900">
                                  {project.sector}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="tabular-nums">{project.year}</span>
                                <span aria-hidden="true">·</span>
                                <span>{project.client}</span>
                              </div>

                              <h3
                                className={`font-semibold leading-snug tracking-tight text-neutral-900 ${
                                  isFeatured ? 'text-2xl' : 'text-lg'
                                }`}
                              >
                                {project.title}
                              </h3>

                              <p className="mt-2 font-mono text-[11px] leading-relaxed text-[#1D4ED8]">
                                {project.techStack.join(' · ')}
                              </p>

                              <RichTextContent
                                content={project.summary}
                                compact
                                className="mt-3 line-clamp-3 text-sm leading-relaxed text-neutral-700"
                              />

                              <div className="mt-4 border-t border-neutral-100 pt-3">
                                <p className="text-xs font-semibold text-neutral-900">
                                  Dampak Utama:
                                </p>
                                <p className="mt-1 text-xs leading-relaxed text-[#334155]">
                                  {project.impactMetrics[0]}
                                </p>
                              </div>
                            </div>

                            <div className="mt-6 flex items-center justify-between border-t border-neutral-200 pt-4">
                              <span className="text-xs text-[#334155]">
                                {project.keyFeatures.length} fitur inti terdokumentasi
                              </span>
                              <button
                                type="button"
                                onClick={() => setSelectedProject(project)}
                                className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 transition-colors hover:text-[#1D4ED8] hover:decoration-[#1D4ED8] whitespace-nowrap shrink-0"
                              >
                                <span>Lihat Detail Proyek</span>
                                <ArrowRight className="h-4 w-4" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        {/* Kurikulum & Pilar Pembelajaran */}
        <section
          id="kurikulum"
          className="border-t border-neutral-200 bg-white py-16 lg:py-24"
        >
          <div className="mx-auto max-w-6xl px-6 sm:px-8">
            <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div>
                <p className="mb-2 text-sm font-medium text-[#1D4ED8]">
                  Kurikulum Terkurasi
                </p>
                <h2 className="text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">
                  Tiga Pilar Materi & Jalur Belajar
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-[#334155]">
                Setiap pilar terhubung langsung dengan modul interaktif, contoh
                kode produksi, dan uji pemahaman di dalam Portal LMS.
              </p>
            </div>

            <div className="divide-y divide-neutral-200 border-y border-neutral-200">
              {pillars.map((pillar) => (
                <div
                  key={pillar.id || pillar.number}
                  className="grid gap-6 py-8 lg:grid-cols-12 lg:items-start lg:gap-8 lg:py-10"
                >
                  <div className="flex items-baseline gap-4 lg:col-span-4">
                    <span className="font-mono text-sm font-medium text-[#334155] tabular-nums">
                      {pillar.number}.
                    </span>
                    <div>
                      <h3 className="text-xl font-semibold tracking-tight text-neutral-900">
                        {pillar.title}
                      </h3>
                      <p className="mt-1 text-sm text-[#334155]">
                        {pillar.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="lg:col-span-5">
                    <RichTextContent
                      content={pillar.description}
                      className="text-sm leading-relaxed text-neutral-700"
                    />
                    <p className="mt-3 text-xs text-[#334155]">
                      {pillar.topics.join(' · ')}
                    </p>
                  </div>

                  <div className="flex lg:col-span-3 lg:justify-end">
                    <button
                      type="button"
                      onClick={() => onOpenLMS(pillar.linkedCourseId)}
                      className="inline-flex items-center gap-2 border border-neutral-300 bg-[#FAF9F6] px-4 py-2.5 text-sm font-medium text-neutral-900 transition-colors duration-150 hover:border-[#1D4ED8] hover:text-[#1D4ED8] whitespace-nowrap shrink-0"
                    >
                      <span>Pelajari di LMS</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimoni & Bukti Dampak (Adjacent to Curriculum) */}
        <section className="border-t border-neutral-200 bg-[#FAF9F6] py-16 lg:py-24">
          <div className="mx-auto max-w-6xl px-6 sm:px-8">
            <div className="mb-10">
              <p className="mb-2 text-sm font-medium text-[#1D4ED8]">
                Umpan Balik Alumni & Mitra
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-neutral-900">
                Dampak Nyata di Tim Produk & Karier
              </h2>
            </div>

            <div className="grid gap-8 lg:grid-cols-3">
              {testimonials.map((item) => (
                <figure
                  key={item.id}
                  className="flex flex-col justify-between border border-neutral-200 bg-white p-7"
                >
                  <div>
                    <p className="mb-4 font-mono text-xs font-medium text-[#1D4ED8] tabular-nums">
                      {item.outcomeMetric}
                    </p>
                    <blockquote className="text-sm leading-relaxed text-neutral-800">
                      <RichTextContent content={item.quote} compact />
                    </blockquote>
                  </div>

                  <figcaption className="mt-6 border-t border-neutral-200 pt-4">
                    <div className="text-sm font-semibold text-neutral-900">
                      {item.authorName}
                    </div>
                    <div className="text-xs text-[#334155]">
                      {item.authorRole} · {item.organization}
                    </div>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* Focused CTA Strip Menuju LMS */}
        <section className="border-t border-neutral-200 bg-[#111827] py-14 text-white lg:py-16">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-6 sm:px-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Ingin melihat langsung cara materi disusun dan diajarkan?
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-neutral-300 sm:text-base">
                Masuk ke Portal LMS interaktif untuk mempelajari modul AI & AI
                Agent, Vibe Coding (SIPKOL), Laravel, Next.js, PostgreSQL,
                DevOps, hingga Business Intelligence lengkap dengan cuplikan
                kode dan uji pemahaman instan.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onOpenLMS(undefined, 'pip')}
                className="inline-flex items-center gap-2 bg-white px-5 py-3.5 text-sm font-semibold text-neutral-900 transition-colors duration-150 hover:bg-neutral-100 whitespace-nowrap shrink-0"
              >
                <span>Portal PIP Semarang</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onOpenLMS(undefined, 'usm')}
                className="inline-flex items-center gap-2 border border-white/30 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-white/20 whitespace-nowrap shrink-0"
              >
                <span>Portal SIPKOL USM</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>

        {/* Kontak & Undangan Mengajar */}
        <section
          id="kontak"
          className="border-t border-neutral-200 bg-white py-16 lg:py-24"
        >
          <div className="mx-auto max-w-6xl px-6 sm:px-8">
            <div className="grid gap-12 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <p className="mb-2 text-sm font-medium text-[#1D4ED8]">
                  Kolaborasi & Undangan
                </p>
                <h2 className="text-3xl font-bold tracking-tight text-neutral-900">
                  Undang untuk Mengajar atau Lokakarya Tim
                </h2>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-neutral-700">
                  Tersedia untuk kuliah tamu perguruan tinggi, pelatihan
                  internal tim rekayasa perusahaan, penyusunan silabus bootcamp,
                  serta sesi mentoring terarah.
                </p>

                <dl className="mt-8 space-y-4 border-t border-neutral-200 pt-6 text-sm">
                  <div>
                    <dt className="font-semibold text-neutral-900">
                      Basis & Afiliasi Pengajaran
                    </dt>
                    <dd className="mt-0.5 text-[#334155]">
                      Kampus PIP Semarang & Universitas Semarang (SIPKOL) ·
                      Tersedia untuk sesi tatap muka maupun daring
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-neutral-900">
                      Surel Resmi
                    </dt>
                    <dd className="mt-0.5 font-mono text-xs text-neutral-700">
                      siswanto@semarang-tech.id
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-neutral-900">
                      Waktu Tanggapan
                    </dt>
                    <dd className="mt-0.5 text-[#334155]">
                      Maksimal 1–2 hari kerja beserta draf usulan silabus
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="lg:col-span-7">
                {isSubmitted ? (
                  <div className="border border-neutral-200 bg-[#FAF9F6] p-8 sm:p-10">
                    <div className="flex items-center gap-3 text-[#059669]">
                      <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                      <span className="text-sm font-semibold">
                        Permintaan Terkirim
                      </span>
                    </div>
                    <h3 className="mt-4 text-2xl font-semibold text-neutral-900">
                      Terima kasih, {formState.name}.
                    </h3>
                    <p className="mt-2 max-w-lg text-sm leading-relaxed text-neutral-700">
                      Usulan kolaborasi{' '}
                      <span className="font-medium text-neutral-900">
                        {formState.collaborationType}
                      </span>{' '}
                      telah tersimpan ke database cloud untuk ditinjau. Balasan
                      akan dikirimkan ke{' '}
                      <span className="font-mono text-xs text-neutral-900">
                        {formState.email}
                      </span>{' '}
                      dalam 1–2 hari kerja.
                    </p>
                    {submittedId && (
                      <p className="mt-2 font-mono text-xs text-[#334155]">
                        Referensi pesan: {submittedId}
                      </p>
                    )}
                    <div className="mt-6 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={resetInquiryForm}
                        className="border border-neutral-300 bg-white px-4 py-2.5 text-sm font-medium text-neutral-900 hover:border-neutral-900"
                      >
                        Kirim Permintaan Lain
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenLMS()}
                        className="bg-[#1D4ED8] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#1E40AF]"
                      >
                        Jelajahi Portal LMS
                      </button>
                    </div>
                  </div>
                ) : (
                  <form
                    onSubmit={handleInquirySubmit}
                    noValidate
                    className="space-y-5 border border-neutral-200 bg-[#FAF9F6] p-6 sm:p-8"
                  >
                    {submitError && (
                      <div
                        role="alert"
                        className="border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
                      >
                        {submitError}
                      </div>
                    )}
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="inquiry-name"
                          className="mb-1.5 block text-xs font-semibold text-neutral-900"
                        >
                          Nama Lengkap
                        </label>
                        <input
                          id="inquiry-name"
                          type="text"
                          value={formState.name}
                          onChange={(e) => updateField('name', e.target.value)}
                          placeholder="Misal: Anisa Rahmawati"
                          className={`w-full border bg-white px-3.5 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-2 focus:outline-[#1D4ED8] ${
                            formErrors.name
                              ? 'border-red-600'
                              : 'border-neutral-300'
                          }`}
                        />
                        {formErrors.name && (
                          <p className="mt-1.5 text-xs text-red-600">
                            {formErrors.name}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="inquiry-email"
                          className="mb-1.5 block text-xs font-semibold text-neutral-900"
                        >
                          Alamat Email
                        </label>
                        <input
                          id="inquiry-email"
                          type="email"
                          value={formState.email}
                          onChange={(e) => updateField('email', e.target.value)}
                          placeholder="nama@instansi.ac.id"
                          className={`w-full border bg-white px-3.5 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-2 focus:outline-[#1D4ED8] ${
                            formErrors.email
                              ? 'border-red-600'
                              : 'border-neutral-300'
                          }`}
                        />
                        {formErrors.email && (
                          <p className="mt-1.5 text-xs text-red-600">
                            {formErrors.email}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="inquiry-org"
                          className="mb-1.5 block text-xs font-semibold text-neutral-900"
                        >
                          Instansi / Komunitas (Opsional)
                        </label>
                        <input
                          id="inquiry-org"
                          type="text"
                          value={formState.organization}
                          onChange={(e) =>
                            updateField('organization', e.target.value)
                          }
                          placeholder="Nama kampus, perusahaan, atau komunitas"
                          className="w-full border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-2 focus:outline-[#1D4ED8]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="inquiry-type"
                          className="mb-1.5 block text-xs font-semibold text-neutral-900"
                        >
                          Jenis Kolaborasi
                        </label>
                        <select
                          id="inquiry-type"
                          value={formState.collaborationType}
                          onChange={(e) =>
                            updateField('collaborationType', e.target.value)
                          }
                          className="w-full border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-900 focus:outline-2 focus:outline-[#1D4ED8]"
                        >
                          <option value="Pelatihan SIPKOL (Vibe Coding)">
                            Pelatihan SIPKOL (Vibe Coding)
                          </option>
                          <option value="Lokakarya AI & AI Agent">
                            Lokakarya AI & AI Agent
                          </option>
                          <option value="Kuliah & Praktikum Kampus">
                            Kuliah & Praktikum Kampus
                          </option>
                          <option value="Bootcamp Laravel, Next.js & PostgreSQL">
                            Bootcamp Laravel, Next.js & PostgreSQL
                          </option>
                          <option value="Implementasi DevOps & Business Intelligence">
                            Implementasi DevOps & Business Intelligence
                          </option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="inquiry-message"
                        className="mb-1.5 block text-xs font-semibold text-neutral-900"
                      >
                        Topik Materi & Perkiraan Jadwal
                      </label>
                      <textarea
                        id="inquiry-message"
                        rows={4}
                        value={formState.message}
                        onChange={(e) => updateField('message', e.target.value)}
                        placeholder="Ceritakan target peserta, topik yang diinginkan, serta perkiraan tanggal pelaksanaan..."
                        className={`w-full border bg-white px-3.5 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-2 focus:outline-[#1D4ED8] ${
                          formErrors.message
                            ? 'border-red-600'
                            : 'border-neutral-300'
                        }`}
                      />
                      {formErrors.message && (
                        <p className="mt-1.5 text-xs text-red-600">
                          {formErrors.message}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-4 pt-2">
                      <p className="text-xs text-[#334155]">
                        Data hanya digunakan untuk korespondensi jadwal mengajar.
                      </p>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="bg-[#1D4ED8] px-6 py-3 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] whitespace-nowrap shrink-0"
                      >
                        {isSubmitting ? 'Mengirim ke Cloud...' : 'Kirim Permintaan'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-neutral-200 bg-[#FAF9F6] py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-6 sm:flex-row sm:items-center sm:px-8">
          <div>
            <p className="text-sm font-semibold text-neutral-900">
              {profile.name}
            </p>
            <p className="mt-1 text-xs text-[#334155]">
              © 2026 {profile.name} · {profile.city}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#334155]">
            <a href="#tentang" className="hover:text-neutral-900">
              Tentang
            </a>
            <a href="#aktivitas" className="hover:text-neutral-900">
              Aktivitas
            </a>
            <a href="#kurikulum" className="hover:text-neutral-900">
              Kurikulum
            </a>
            <button
              type="button"
              onClick={() => onOpenLMS()}
              className="font-semibold text-[#1D4ED8] hover:text-[#1E40AF]"
            >
              Portal LMS
            </button>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="text-[#334155] underline decoration-neutral-300 underline-offset-4 hover:text-neutral-900"
            >
              Admin
            </button>
          </div>
        </div>
      </footer>

      <ActivityDetailModal
        activity={selectedActivity}
        onClose={() => setSelectedActivity(null)}
        onOpenLMS={onOpenLMS}
      />
      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}
