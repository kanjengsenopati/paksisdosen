import { useEffect, useMemo, useState } from 'react';
import {
  Anchor,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookOpen,
  Building2,
  Check,
  CheckCircle2,
  Circle,
  Copy,
  Cpu,
  FileSpreadsheet,
  GraduationCap,
  HelpCircle,
  Menu,
  RotateCcw,
  Send,
  ShieldCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { LMSCourse, LMSLesson } from '../data/teachingData';
import {
  computeSubmissionFilledCountForTasks,
  computeSubmissionScorePercentForTasks,
  PortalCampus,
  PortalDataset,
} from '../services/portalTugasService';
import { RichTextContent } from './RichTextContent';
import {
  PortalDataTab,
  PortalRegistrasiTab,
  PortalSubmitTab,
  PortalSummaryTab,
} from './portal/PortalTugasWorkspace';
import { ResilientImage } from './ResilientImage';

export interface QuizAttempt {
  selectedIndex: number;
  isCorrect: boolean;
}

type LMSTabId = 'materi' | 'form' | 'registrasi' | 'data' | 'summary';

interface LMSPortalViewProps {
  campus: PortalCampus;
  allCampuses: PortalCampus[];
  courses: LMSCourse[];
  portalData: PortalDataset;
  portalLoading: boolean;
  activeCourseId: string;
  activeLessonId: string;
  completedLessonIds: string[];
  quizResults: Record<string, QuizAttempt>;
  lessonNotes: Record<string, string>;
  onSelectCourse: (courseId: string) => void;
  onSelectLesson: (lessonId: string) => void;
  onToggleLessonComplete: (lessonId: string) => void;
  onAnswerQuiz: (
    lessonId: string,
    selectedIndex: number,
    isCorrect: boolean,
  ) => void;
  onResetQuiz: (lessonId: string) => void;
  onUpdateNote: (lessonId: string, value: string) => void;
  onResetAllProgress: () => void;
  onRefreshPortalData: () => Promise<void>;
  onSelectCampus: (campusSlug: string) => void;
  onOpenCampusSelector: () => void;
  onBackToLanding: () => void;
  onOpenAdmin?: () => void;
}

export function LMSPortalView({
  campus,
  allCampuses,
  courses,
  portalData,
  portalLoading,
  activeCourseId,
  activeLessonId,
  completedLessonIds,
  quizResults,
  lessonNotes,
  onSelectCourse,
  onSelectLesson,
  onToggleLessonComplete,
  onAnswerQuiz,
  onResetQuiz,
  onUpdateNote,
  onResetAllProgress,
  onRefreshPortalData,
  onSelectCampus,
  onOpenCampusSelector,
  onBackToLanding,
  onOpenAdmin,
}: LMSPortalViewProps) {
  const [activeTab, setActiveTab] = useState<LMSTabId>('materi');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [copiedLessonId, setCopiedLessonId] = useState<string | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const [preselectedClassId, setPreselectedClassId] = useState<string | undefined>(
    undefined,
  );
  const [preselectedParticipantId, setPreselectedParticipantId] = useState<
    string | undefined
  >(undefined);

  // Reset preselected registration redirect when switching campus
  useEffect(() => {
    setPreselectedClassId(undefined);
    setPreselectedParticipantId(undefined);
    setSidebarOpen(false);
  }, [campus.id]);

  // Strict campus isolation for LMS courses, classes, participants, and submissions
  const scopedCourses = useMemo(
    () =>
      courses.filter(
        (c) => c.campusScope === campus.id || c.campusScope === 'semua',
      ),
    [courses, campus.id],
  );

  const scopedClasses = useMemo(
    () => portalData.classes.filter((c) => c.campusId === campus.id),
    [portalData.classes, campus.id],
  );

  const scopedParticipants = useMemo(
    () => portalData.participants.filter((p) => p.campusId === campus.id),
    [portalData.participants, campus.id],
  );

  const scopedSubmissions = useMemo(
    () => portalData.submissions.filter((s) => s.campusId === campus.id),
    [portalData.submissions, campus.id],
  );

  const otherCampuses = useMemo(
    () => allCampuses.filter((c) => c.id !== campus.id),
    [allCampuses, campus.id],
  );

  const activeCourse: LMSCourse | undefined =
    scopedCourses.find((course) => course.id === activeCourseId) ||
    scopedCourses[0];

  const activeLessonIndex = activeCourse
    ? Math.max(
        0,
        activeCourse.lessons.findIndex((lesson) => lesson.id === activeLessonId),
      )
    : 0;

  const activeLesson: LMSLesson | undefined = activeCourse
    ? activeCourse.lessons[activeLessonIndex] || activeCourse.lessons[0]
    : undefined;

  const totalLessonsScoped = scopedCourses.reduce(
    (sum, course) => sum + course.lessons.length,
    0,
  );
  const scopedCompletedCount = scopedCourses.reduce(
    (sum, course) =>
      sum +
      course.lessons.filter((l) => completedLessonIds.includes(l.id)).length,
    0,
  );
  const overallPercent =
    totalLessonsScoped > 0
      ? Math.round((scopedCompletedCount / totalLessonsScoped) * 100)
      : 0;

  const isCurrentLessonCompleted = activeLesson
    ? completedLessonIds.includes(activeLesson.id)
    : false;
  const currentQuizAttempt = activeLesson
    ? quizResults[activeLesson.id]
    : undefined;
  const currentNote = activeLesson ? lessonNotes[activeLesson.id] || '' : '';

  const previousLesson =
    activeCourse && activeLessonIndex > 0
      ? activeCourse.lessons[activeLessonIndex - 1]
      : null;
  const nextLesson =
    activeCourse && activeLessonIndex < activeCourse.lessons.length - 1
      ? activeCourse.lessons[activeLessonIndex + 1]
      : null;

  const activeCourseIndex = activeCourse
    ? scopedCourses.findIndex((c) => c.id === activeCourse.id)
    : -1;
  const nextCourse =
    activeCourseIndex >= 0 && activeCourseIndex < scopedCourses.length - 1
      ? scopedCourses[activeCourseIndex + 1]
      : null;

  // Live Hero KPI metrics strictly for active campus
  const totalParticipants = scopedSubmissions.length;
  const totalTasksSubmitted = scopedSubmissions.reduce(
    (sum, s) => sum + computeSubmissionFilledCountForTasks(s, campus.taskItems),
    0,
  );
  const avgPortalScore =
    totalParticipants === 0
      ? 0
      : Math.round(
          scopedSubmissions.reduce(
            (sum, s) =>
              sum + computeSubmissionScorePercentForTasks(s, campus.taskItems),
            0,
          ) / totalParticipants,
        );

  const heroKpis = [
    {
      label: `Total ${campus.participantLabel}`,
      value: portalLoading ? '—' : totalParticipants,
      icon: Users,
      color: 'text-[#2b83f5]',
      bg: 'bg-[#e6effc]',
    },
    {
      label: 'Tugas Masuk',
      value: portalLoading ? '—' : totalTasksSubmitted,
      icon: CheckCircle2,
      color: 'text-[#009342]',
      bg: 'bg-[#d0fae5]/70',
    },
    {
      label: 'Rata-rata Skor',
      value: portalLoading ? '—' : `${avgPortalScore}%`,
      icon: BarChart3,
      color: 'text-[#ca8a00]',
      bg: 'bg-[#fef3c6]/80',
    },
  ];

  const heroLines = campus.heroTitle.split('\n').filter((l) => l.trim() !== '');
  const heroPrimaryLine = heroLines[0] || `Portal ${campus.shortName},`;
  const heroAccentLine =
    heroLines.slice(1).join(' ') || 'kumpulkan tugas & pantau progres.';

  const handleJumpToTab = (tab: LMSTabId) => {
    setActiveTab(tab);
    document.getElementById('lms-tabs-section')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  const handleCopyCode = async (code: string, lessonId: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedLessonId(lessonId);
      window.setTimeout(() => {
        setCopiedLessonId((prev) => (prev === lessonId ? null : prev));
      }, 2000);
    } catch {
      setCopiedLessonId(null);
    }
  };

  const renderSidebarContent = () => {
    if (!activeCourse || !activeLesson) {
      return (
        <p className="text-xs text-[#677383]">
          Belum ada modul pembelajaran khusus untuk {campus.shortName}.
        </p>
      );
    }

    return (
      <div className="flex h-full flex-col justify-between">
        <div className="space-y-6">
          {/* Course Switcher */}
          <div>
            <p className="mb-3 text-xs font-semibold text-[#677383]">
              Kuliah {campus.shortName} ({scopedCourses.length})
            </p>
            <div className="space-y-2">
              {scopedCourses.map((course) => {
                const isSelected = course.id === activeCourse.id;
                const courseCompleted = course.lessons.filter((l) =>
                  completedLessonIds.includes(l.id),
                ).length;

                return (
                  <button
                    key={course.id}
                    type="button"
                    onClick={() => {
                      onSelectCourse(course.id);
                      setSidebarOpen(false);
                    }}
                    className={`w-full rounded-xl border p-3.5 text-left transition-colors duration-150 ${
                      isSelected
                        ? 'border-[#2b83f5] bg-[#e6effc]/45 shadow-xs'
                        : 'border-[#dee6ed] bg-white hover:border-[#2b83f5]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-[#677383] tabular-nums">
                      <span>{course.code}</span>
                      <span>
                        {courseCompleted}/{course.lessons.length} selesai
                      </span>
                    </div>
                    <div className="mt-1 text-sm font-semibold leading-snug text-[#0f182b]">
                      {course.title}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Module List for Active Course */}
          <div className="border-t border-[#dee6ed] pt-5">
            <p className="mb-3 text-xs font-semibold text-[#677383]">
              Daftar Modul · {activeCourse.code}
            </p>
            <div className="space-y-1.5">
              {activeCourse.lessons.map((lesson) => {
                const isSelected = lesson.id === activeLesson.id;
                const isDone = completedLessonIds.includes(lesson.id);

                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => {
                      onSelectLesson(lesson.id);
                      setSidebarOpen(false);
                    }}
                    className={`flex w-full items-start gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors duration-150 ${
                      isSelected
                        ? 'border-[#2b83f5] bg-white text-[#0f182b] shadow-xs'
                        : 'border-transparent text-[#0f182b]/80 hover:border-[#dee6ed] hover:bg-white'
                    }`}
                  >
                    <span className="mt-0.5 shrink-0">
                      {isDone ? (
                        <CheckCircle2
                          className="h-4 w-4 text-[#009342]"
                          aria-label="Selesai"
                        />
                      ) : (
                        <Circle
                          className="h-4 w-4 text-[#677383]"
                          aria-label="Belum selesai"
                        />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold leading-snug text-[#0f182b]">
                        {lesson.order}. {lesson.title}
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-[11px] text-[#677383] tabular-nums">
                        <span>{lesson.duration}</span>
                        <span aria-hidden="true">·</span>
                        <span>{isDone ? 'Selesai' : 'Belum selesai'}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Reset Progress Control */}
        <div className="mt-8 border-t border-[#dee6ed] pt-4">
          {confirmResetOpen ? (
            <div className="rounded-xl border border-[#dee6ed] bg-white p-3">
              <p className="text-xs font-medium text-[#0f182b]">
                Hapus progres belajar dan catatan yang tersimpan?
              </p>
              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetAllProgress();
                    setConfirmResetOpen(false);
                  }}
                  className="rounded-lg bg-[#d02b31] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#b52228]"
                >
                  Ya, Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmResetOpen(false)}
                  className="rounded-lg border border-[#dee6ed] bg-white px-2.5 py-1.5 text-xs font-medium text-[#0f182b] hover:bg-[#eef2f7]"
                >
                  Batal
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#677383] transition-colors hover:text-[#0f182b]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Progres Belajar</span>
            </button>
          )}
        </div>
      </div>
    );
  };

  const tabs: { id: LMSTabId; label: string; icon: typeof BookOpen }[] = [
    { id: 'materi', label: 'Materi Modul', icon: BookOpen },
    { id: 'form', label: 'Form Submit', icon: Send },
    { id: 'registrasi', label: 'Registrasi', icon: UserPlus },
    { id: 'data', label: 'Data', icon: FileSpreadsheet },
    { id: 'summary', label: 'Summary', icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-[#fafcfe] text-[#0f182b]">
      {/* Sticky Header with Campus Context & Switcher */}
      <header className="sticky top-0 z-40 border-b border-[#dee6ed] bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            {activeTab === 'materi' && scopedCourses.length > 0 && (
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Buka daftar kelas dan modul"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#dee6ed] bg-[#fafcfe] text-[#0f182b] lg:hidden"
              >
                <Menu className="h-4 w-4" aria-hidden="true" />
              </button>
            )}

            <div className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#2b83f5] text-white shadow-xs">
              {campus.id === 'pip' ? (
                <Anchor className="h-4 w-4" aria-hidden="true" />
              ) : campus.id === 'usm' ? (
                <Cpu className="h-4 w-4" aria-hidden="true" />
              ) : (
                <GraduationCap className="h-4 w-4" aria-hidden="true" />
              )}
            </div>

            <div className="min-w-0 leading-tight">
              <div className="truncate font-semibold tracking-tight text-[#0f182b]">
                Portal LMS · {campus.shortName}
              </div>
              <div className="hidden truncate text-xs text-[#677383] sm:block">
                {campus.subtitle}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden items-center gap-2.5 lg:flex mr-1">
              <span className="font-mono text-xs text-[#677383] tabular-nums">
                {scopedCompletedCount}/{totalLessonsScoped} modul ·{' '}
                {overallPercent}%
              </span>
              <div
                className="h-2 w-16 overflow-hidden rounded-full bg-[#eef2f7]"
                role="progressbar"
                aria-valuenow={overallPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Persentase penyelesaian modul kampus"
              >
                <div
                  className="h-full rounded-full bg-[#2b83f5] transition-all duration-200"
                  style={{ width: `${overallPercent}%` }}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenCampusSelector}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#dee6ed] bg-[#fafcfe] px-3 text-xs font-semibold text-[#0f182b] transition-colors hover:border-[#2b83f5] hover:text-[#2b83f5] whitespace-nowrap shrink-0"
            >
              <Building2 className="h-3.5 w-3.5 text-[#2b83f5]" aria-hidden="true" />
              <span className="hidden sm:inline">Semua Kampus</span>
              <span className="sm:hidden">Kampus</span>
            </button>

            {onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="hidden h-9 items-center rounded-xl px-3 text-xs font-semibold text-[#677383] transition-colors hover:bg-[#eef2f7] hover:text-[#0f182b] md:inline-flex whitespace-nowrap shrink-0"
              >
                Admin
              </button>
            )}

            <button
              type="button"
              onClick={onBackToLanding}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#dee6ed] bg-white px-3 text-xs font-semibold text-[#0f182b] transition-colors hover:bg-[#eef2f7] whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Profil</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Sidebar Drawer for Materi Modul */}
      {sidebarOpen && activeTab === 'materi' && scopedCourses.length > 0 && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigasi Kelas dan Modul LMS"
        >
          <div
            className="fixed inset-0 bg-[#0f182b]/40"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 h-full w-80 max-w-[85vw] overflow-y-auto border-r border-[#dee6ed] bg-[#fafcfe] p-5">
            <div className="mb-5 flex items-center justify-between border-b border-[#dee6ed] pb-3">
              <span className="text-sm font-semibold text-[#0f182b]">
                Kurikulum {campus.shortName}
              </span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Tutup daftar modul"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#dee6ed] bg-white text-[#0f182b]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Container */}
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {/* 12-Column Split Hero Banner strictly for active campus */}
        <section className="overflow-hidden rounded-2xl border border-[#dee6ed] bg-white shadow-xs">
          <div className="grid gap-0 lg:grid-cols-12">
            <div className="border-b border-[#dee6ed] p-6 sm:p-8 lg:col-span-7 lg:border-b-0 lg:border-r">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 rounded-md border border-[#dee6ed] bg-[#fafcfe] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#677383]">
                  <ShieldCheck
                    className="h-3.5 w-3.5 text-[#2b83f5]"
                    aria-hidden="true"
                  />
                  <span>
                    {campus.name} · Verifikasi {campus.identityLabel}
                  </span>
                </div>

                {otherCampuses.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {otherCampuses.map((other) => (
                      <button
                        key={other.id}
                        type="button"
                        onClick={() => onSelectCampus(other.slug)}
                        className="inline-flex items-center gap-1 rounded-md border border-[#dee6ed] bg-white px-2 py-1 text-[11px] font-semibold text-[#2b83f5] transition-colors hover:border-[#2b83f5] hover:bg-[#e6effc]/40 whitespace-nowrap"
                      >
                        <span>Pindah ke {other.shortName}</span>
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <h1 className="mt-3 text-2xl font-bold leading-tight tracking-tight text-[#0f182b] sm:text-3xl">
                {heroPrimaryLine}
                <span className="block bg-gradient-to-r from-[#2b83f5] to-[#033877] bg-clip-text text-transparent">
                  {heroAccentLine}
                </span>
              </h1>

              <RichTextContent
                content={campus.heroDescription}
                compact
                className="mt-2.5 max-w-xl text-sm leading-relaxed text-[#334155]"
              />

              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleJumpToTab('form')}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#2b83f5] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#1b6cd8] whitespace-nowrap shrink-0"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Submit Tugas</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleJumpToTab('data')}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#dee6ed] bg-white px-4 text-xs font-semibold text-[#0f182b] transition-colors hover:bg-[#eef2f7] whitespace-nowrap shrink-0"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Lihat Data</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleJumpToTab('registrasi')}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#dee6ed] bg-[#fafcfe] px-4 text-xs font-semibold text-[#0f182b] transition-colors hover:bg-[#eef2f7] whitespace-nowrap shrink-0"
                >
                  <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Registrasi {campus.participantLabel}</span>
                </button>
              </div>
            </div>

            {/* Right 5 Columns: 3 Live KPI Cards */}
            <div className="flex flex-col justify-center gap-3 bg-[#eef2f7]/55 p-6 sm:p-8 lg:col-span-5">
              {heroKpis.map((kpi) => {
                const Icon = kpi.icon;
                return (
                  <div
                    key={kpi.label}
                    className="flex items-center justify-between rounded-xl border border-[#dee6ed] bg-white p-3.5 shadow-2xs"
                  >
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-[#677383]">
                        {kpi.label}
                      </p>
                      <p className="mt-0.5 font-mono text-xl font-bold text-[#0f182b] tabular-nums">
                        {kpi.value}
                      </p>
                    </div>
                    <div
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${kpi.bg} ${kpi.color}`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Unified 5-Tab Switcher */}
        <section id="lms-tabs-section" className="mt-8 scroll-mt-20">
          <div
            role="tablist"
            aria-label={`Navigasi Hub LMS ${campus.shortName}`}
            className="grid grid-cols-2 gap-1.5 rounded-2xl border border-[#dee6ed] bg-[#eef2f7]/80 p-1.5 sm:inline-grid sm:grid-flow-col sm:auto-cols-auto"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex h-10 items-center justify-center gap-2 rounded-xl px-4 text-xs font-semibold transition-all whitespace-nowrap shrink-0 sm:text-sm ${
                    isSelected
                      ? 'bg-white text-[#2b83f5] shadow-xs'
                      : 'text-[#677383] hover:text-[#0f182b]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-6">
            {/* TAB 1: MATERI MODUL */}
            {activeTab === 'materi' && (
              <>
                {scopedCourses.length === 0 || !activeCourse || !activeLesson ? (
                  <div className="card-premium p-8 text-center sm:p-12">
                    <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#e6effc] text-[#2b83f5]">
                      <BookOpen className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <h2 className="mt-4 text-lg font-semibold text-[#0f182b]">
                      Belum ada kuliah modul LMS untuk {campus.name}
                    </h2>
                    <p className="mx-auto mt-2 max-w-md text-sm text-[#677383]">
                      Anda tetap dapat menggunakan tab Registrasi, Form Submit URL, Data,
                      dan Summary, atau menandai kuliah untuk {campus.shortName} di Admin Panel.
                    </p>
                    <div className="mt-6 flex flex-wrap justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => setActiveTab('form')}
                        className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#2b83f5] px-4 text-xs font-semibold text-white hover:bg-[#1b6cd8]"
                      >
                        <Send className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Buka Form Submit Tugas</span>
                      </button>
                      {onOpenAdmin && (
                        <button
                          type="button"
                          onClick={onOpenAdmin}
                          className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#dee6ed] bg-white px-4 text-xs font-semibold text-[#0f182b] hover:bg-[#eef2f7]"
                        >
                          <span>Atur Kuliah di Admin Panel</span>
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="grid gap-6 lg:grid-cols-[290px_1fr]">
                    {/* Desktop Sidebar */}
                    <aside className="hidden lg:block">
                      <div className="card-premium sticky top-20 p-5">
                        {renderSidebarContent()}
                      </div>
                    </aside>

                    {/* Lesson Reader Viewport */}
                    <div className="card-premium min-w-0 p-5 sm:p-8 lg:p-10">
                      {/* Course Overview Strip */}
                      <div className="mb-8 grid gap-5 rounded-2xl border border-[#dee6ed] bg-[#fafcfe] p-5 sm:grid-cols-12 sm:items-center">
                        <div className="sm:col-span-4">
                          <ResilientImage
                            src={activeCourse.coverImage}
                            alt={activeCourse.coverAlt}
                            fallbackTitle={activeCourse.title}
                            containerClassName="aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#dee6ed]"
                          />
                        </div>
                        <div className="sm:col-span-8">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#677383]">
                            <span className="font-mono font-semibold text-[#2b83f5]">
                              {activeCourse.code}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{activeCourse.level}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              {activeCourse.totalDuration}
                            </span>
                          </div>
                          <h2 className="mt-1.5 text-lg font-semibold text-[#0f182b]">
                            {activeCourse.title}
                          </h2>
                          <RichTextContent
                            content={activeCourse.instructorNote}
                            compact
                            className="mt-1.5 text-xs leading-relaxed text-[#475569]"
                          />
                        </div>
                      </div>

                      {/* Active Lesson Header */}
                      <div className="border-b border-[#dee6ed] pb-6">
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#677383]">
                            <span className="font-mono font-semibold text-[#2b83f5]">
                              Modul {activeLesson.order}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              {activeLesson.duration}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span
                              className={`inline-flex items-center gap-1 font-semibold ${
                                isCurrentLessonCompleted
                                  ? 'text-[#009342]'
                                  : 'text-[#677383]'
                              }`}
                            >
                              {isCurrentLessonCompleted ? (
                                <>
                                  <CheckCircle2
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                  <span>Selesai Dipelajari</span>
                                </>
                              ) : (
                                <>
                                  <BookOpen
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                  <span>Sedang Dipelajari</span>
                                </>
                              )}
                            </span>
                          </div>
                        </div>

                        <h2 className="text-2xl font-bold leading-tight tracking-tight text-[#0f182b] sm:text-3xl">
                          {activeLesson.title}
                        </h2>
                        <RichTextContent
                          content={activeLesson.summary}
                          compact
                          className="mt-3 max-w-prose text-base leading-relaxed text-[#334155]"
                        />
                      </div>

                      {/* Lesson Body Prose */}
                      <article className="space-y-8 py-8">
                        <RichTextContent
                          content={activeLesson.paragraphs}
                          className="max-w-prose text-[15px] leading-[1.75] text-[#0f182b]/90 sm:text-base"
                        />

                        {/* Key Points */}
                        <div className="border-y border-[#dee6ed] py-6">
                          <h3 className="mb-3 text-sm font-semibold text-[#0f182b]">
                            Poin Kunci Modul Ini
                          </h3>
                          <ul className="space-y-2.5">
                            {activeLesson.keyPoints.map((point, idx) => (
                              <li
                                key={idx}
                                className="flex items-start gap-3 text-sm leading-relaxed text-[#0f182b]/85"
                              >
                                <span className="font-mono text-xs font-semibold text-[#2b83f5] tabular-nums">
                                  {String(idx + 1).padStart(2, '0')}.
                                </span>
                                <span>{point}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Syntax Code Block */}
                        {activeLesson.codeBlock && (
                          <div className="overflow-hidden rounded-2xl border border-[#dee6ed] bg-[#0f182b] text-neutral-100">
                            <div className="flex items-center justify-between border-b border-white/10 bg-[#17233b] px-4 py-2.5">
                              <div className="flex items-center gap-2 text-xs text-slate-300">
                                <span className="font-mono">
                                  {activeLesson.codeBlock.filename}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="text-slate-400">
                                  {activeLesson.codeBlock.language}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopyCode(
                                    activeLesson.codeBlock!.code,
                                    activeLesson.id,
                                  )
                                }
                                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 text-xs font-medium text-white transition-colors hover:bg-white/20 whitespace-nowrap shrink-0"
                              >
                                {copiedLessonId === activeLesson.id ? (
                                  <>
                                    <Check
                                      className="h-3.5 w-3.5 text-emerald-400"
                                      aria-hidden="true"
                                    />
                                    <span>Tersalin</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>
                                      {activeLesson.codeBlock.filename.includes('prompt')
                                        ? 'Salin Prompt'
                                        : 'Salin Kode'}
                                    </span>
                                  </>
                                )}
                              </button>
                            </div>
                            <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-100 sm:text-[13px]">
                              <code>{activeLesson.codeBlock.code}</code>
                            </pre>
                          </div>
                        )}

                        {/* Case Study Box */}
                        <div className="rounded-2xl border border-[#dee6ed] bg-[#fafcfe] p-6">
                          <p className="text-xs font-semibold text-[#2b83f5]">
                            Studi Kasus Lapangan
                          </p>
                          <h3 className="mt-1 text-base font-semibold text-[#0f182b]">
                            {activeLesson.caseStudy.title}
                          </h3>
                          <RichTextContent
                            content={activeLesson.caseStudy.description}
                            className="mt-2 text-sm leading-relaxed text-[#334155]"
                          />
                        </div>

                        {/* Interactive Quick Check Quiz */}
                        <section
                          aria-labelledby="quiz-heading"
                          className="rounded-2xl border border-[#dee6ed] bg-white p-6"
                        >
                          <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-2">
                              <HelpCircle
                                className="h-4 w-4 text-[#2b83f5]"
                                aria-hidden="true"
                              />
                              <h3
                                id="quiz-heading"
                                className="text-sm font-semibold text-[#0f182b]"
                              >
                                Uji Pemahaman Singkat
                              </h3>
                            </div>

                            {currentQuizAttempt && (
                              <button
                                type="button"
                                onClick={() => onResetQuiz(activeLesson.id)}
                                className="text-xs font-medium text-[#677383] underline underline-offset-4 hover:text-[#0f182b]"
                              >
                                Ulangi Kuis
                              </button>
                            )}
                          </div>

                          <p className="mt-3 text-sm font-medium leading-relaxed text-[#0f182b]">
                            {activeLesson.quiz.question}
                          </p>

                          <div className="mt-4 space-y-2.5">
                            {activeLesson.quiz.options.map((option, idx) => {
                              const isPicked =
                                currentQuizAttempt?.selectedIndex === idx;
                              const isCorrectOption =
                                idx === activeLesson.quiz.correctIndex;
                              const showOutcome = Boolean(currentQuizAttempt);

                              let optionStyle =
                                'border-[#dee6ed] bg-[#fafcfe] text-[#0f182b] hover:border-[#2b83f5]/60';

                              if (showOutcome) {
                                if (isPicked && currentQuizAttempt.isCorrect) {
                                  optionStyle =
                                    'border-[#009342] bg-[#d0fae5]/50 text-[#0f182b]';
                                } else if (
                                  isPicked &&
                                  !currentQuizAttempt.isCorrect
                                ) {
                                  optionStyle =
                                    'border-[#d02b31] bg-[#ffe4e6]/60 text-[#0f182b]';
                                } else if (isCorrectOption) {
                                  optionStyle =
                                    'border-[#009342]/60 bg-[#d0fae5]/30 text-[#0f182b]';
                                }
                              }

                              return (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={() =>
                                    onAnswerQuiz(
                                      activeLesson.id,
                                      idx,
                                      idx === activeLesson.quiz.correctIndex,
                                    )
                                  }
                                  className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left text-sm transition-colors duration-150 ${optionStyle}`}
                                >
                                  <span className="font-mono text-xs font-semibold text-[#677383]">
                                    {String.fromCharCode(65 + idx)}.
                                  </span>
                                  <span className="flex-1 leading-snug">
                                    {option}
                                  </span>
                                </button>
                              );
                            })}
                          </div>

                          {currentQuizAttempt && (
                            <div
                              className={`mt-4 rounded-xl border p-4 text-sm ${
                                currentQuizAttempt.isCorrect
                                  ? 'border-[#009342]/35 bg-[#d0fae5]/45 text-[#0f182b]'
                                  : 'border-[#ca8a00]/35 bg-[#fef3c6]/60 text-[#0f182b]'
                              }`}
                            >
                              <div className="flex items-center gap-2 font-semibold">
                                {currentQuizAttempt.isCorrect ? (
                                  <>
                                    <CheckCircle2
                                      className="h-4 w-4 text-[#009342]"
                                      aria-hidden="true"
                                    />
                                    <span>Jawaban Tepat</span>
                                  </>
                                ) : (
                                  <>
                                    <HelpCircle
                                      className="h-4 w-4 text-[#ca8a00]"
                                      aria-hidden="true"
                                    />
                                    <span>Perlu Tinjauan Kembali</span>
                                  </>
                                )}
                              </div>
                              <RichTextContent
                                content={activeLesson.quiz.explanation}
                                compact
                                className="mt-1.5 text-xs leading-relaxed text-[#334155]"
                              />
                            </div>
                          )}
                        </section>

                        {/* Personal Learning Notes */}
                        <section className="rounded-2xl border border-[#dee6ed] bg-[#fafcfe] p-6">
                          <div className="flex items-center justify-between gap-4">
                            <label
                              htmlFor="lesson-notes"
                              className="text-sm font-semibold text-[#0f182b]"
                            >
                              Catatan Belajar Pribadi
                            </label>
                            <span className="text-xs text-[#677383]">
                              {currentNote.trim().length > 0
                                ? 'Tersimpan otomatis di peramban'
                                : 'Opsional'}
                            </span>
                          </div>
                          <textarea
                            id="lesson-notes"
                            rows={3}
                            value={currentNote}
                            onChange={(e) =>
                              onUpdateNote(activeLesson.id, e.target.value)
                            }
                            placeholder="Catat poin arsitektur atau ide implementasi untuk proyek Anda..."
                            className="mt-3 w-full rounded-xl border border-[#dee6ed] bg-white px-3.5 py-2.5 text-sm text-[#0f182b] placeholder:text-[#677383] focus:border-[#2b83f5] focus:outline-none"
                          />
                        </section>
                      </article>

                      {/* Bottom Completion & Module Navigation Bar */}
                      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#dee6ed] pt-6">
                        <button
                          type="button"
                          onClick={() => onToggleLessonComplete(activeLesson.id)}
                          className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 ${
                            isCurrentLessonCompleted
                              ? 'border border-[#009342] bg-[#d0fae5]/60 text-[#007956] hover:bg-[#d0fae5]'
                              : 'bg-[#2b83f5] text-white hover:bg-[#1b6cd8]'
                          }`}
                        >
                          {isCurrentLessonCompleted ? (
                            <>
                              <CheckCircle2
                                className="h-4 w-4"
                                aria-hidden="true"
                              />
                              <span>Selesai Dipelajari</span>
                            </>
                          ) : (
                            <>
                              <Check className="h-4 w-4" aria-hidden="true" />
                              <span>Tandai Modul Selesai</span>
                            </>
                          )}
                        </button>

                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            disabled={!previousLesson}
                            onClick={() =>
                              previousLesson && onSelectLesson(previousLesson.id)
                            }
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#dee6ed] bg-white px-4 py-2.5 text-sm font-medium text-[#0f182b] transition-colors hover:bg-[#eef2f7] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0"
                          >
                            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                            <span>Sebelumnya</span>
                          </button>

                          {nextLesson ? (
                            <button
                              type="button"
                              onClick={() => onSelectLesson(nextLesson.id)}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f182b] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0f182b]/90 whitespace-nowrap shrink-0"
                            >
                              <span>Modul Berikutnya</span>
                              <ArrowRight
                                className="h-4 w-4"
                                aria-hidden="true"
                              />
                            </button>
                          ) : nextCourse ? (
                            <button
                              type="button"
                              onClick={() => onSelectCourse(nextCourse.id)}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f182b] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0f182b]/90 whitespace-nowrap shrink-0"
                            >
                              <span>Kelas Berikutnya</span>
                              <ArrowRight
                                className="h-4 w-4"
                                aria-hidden="true"
                              />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={onBackToLanding}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-[#dee6ed] bg-white px-4 py-2.5 text-sm font-medium text-[#0f182b] transition-colors hover:bg-[#eef2f7] whitespace-nowrap shrink-0"
                            >
                              <span>Selesai &amp; Kembali</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* TAB 2: FORM SUBMIT TUGAS URL */}
            {activeTab === 'form' && (
              <PortalSubmitTab
                campus={campus}
                classes={scopedClasses}
                participants={scopedParticipants}
                loading={portalLoading}
                preselectedClassId={preselectedClassId}
                preselectedParticipantId={preselectedParticipantId}
                onSubmitted={onRefreshPortalData}
              />
            )}

            {/* TAB 3: REGISTRASI TARUNA / PESERTA */}
            {activeTab === 'registrasi' && (
              <PortalRegistrasiTab
                campus={campus}
                classes={scopedClasses}
                onRegistered={async (clsId, pId) => {
                  await onRefreshPortalData();
                  setPreselectedClassId(clsId);
                  setPreselectedParticipantId(pId);
                  setActiveTab('form');
                }}
              />
            )}

            {/* TAB 4: DATA TABEL */}
            {activeTab === 'data' && (
              <PortalDataTab
                campus={campus}
                classes={scopedClasses}
                submissions={scopedSubmissions}
                loading={portalLoading}
              />
            )}

            {/* TAB 5: SUMMARY PROGRES */}
            {activeTab === 'summary' && (
              <PortalSummaryTab
                campus={campus}
                submissions={scopedSubmissions}
              />
            )}
          </div>
        </section>
      </main>

      <footer className="mt-12 border-t border-[#dee6ed] py-8 text-center text-xs text-[#677383]">
        © {new Date().getFullYear()} Portal LMS · {campus.name} · Siswanto,
        S.Pd, S.Kom, M.Kom
      </footer>
    </div>
  );
}
