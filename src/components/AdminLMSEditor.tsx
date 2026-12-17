import { useMemo, useState } from 'react';
import { CloudDownload, Plus, Save, Trash2 } from 'lucide-react';
import { CampusScope, LMSCourse, LMSLesson } from '../data/teachingData';
import {
  editorHtmlToParagraphs,
  paragraphsToEditorHtml,
} from '../utils/richText';
import { RichTextEditor } from './RichTextEditor';

interface AdminLMSEditorProps {
  courses: LMSCourse[];
  onSaveCourse: (course: LMSCourse, sortOrder: number) => Promise<void>;
  onDeleteCourse: (courseId: string) => Promise<void>;
  onSeedPipKalk3?: () => Promise<LMSCourse | void>;
}

const SCOPE_LABELS: Record<CampusScope, string> = {
  pip: 'PIP Semarang',
  usm: 'SIPKOL USM',
  semua: 'PIP & USM',
};

function createEmptyLesson(orderNum: number): LMSLesson {
  return {
    id: `lesson-${Date.now().toString(36)}`,
    order: String(orderNum).padStart(2, '0'),
    title: 'Modul Baru',
    duration: '15 Menit',
    summary: 'Ringkasan singkat materi modul ini.',
    paragraphs: ['Penjelasan lengkap materi modul ini.'],
    keyPoints: ['Poin penting pertama'],
    caseStudy: {
      title: 'Studi Kasus Terapan',
      description: 'Deskripsi studi kasus penerapan materi.',
    },
    quiz: {
      question: 'Pertanyaan uji pemahaman modul ini?',
      options: ['Pilihan A (Benar)', 'Pilihan B', 'Pilihan C'],
      correctIndex: 0,
      explanation: 'Penjelasan mengapa jawaban tersebut benar.',
    },
  };
}

function createEmptyCourse(defaultScope: CampusScope = 'pip'): LMSCourse {
  return {
    id: `course-${Date.now().toString(36)}`,
    code: 'MOD-NEW',
    campusScope: defaultScope,
    title: 'Jalur Belajar Baru',
    level: 'Menengah',
    totalDuration: '45 Menit',
    instructorNote: 'Catatan praktis dari instruktur untuk modul ini.',
    description: 'Deskripsi lengkap mengenai apa yang akan dipelajari di jalur kuliah ini.',
    coverImage: '/src/assets/images/lms_workspace_banner_1796364926192.jpg',
    coverAlt: 'Ilustrasi materi kuliah LMS',
    lessons: [createEmptyLesson(1)],
  };
}

export function AdminLMSEditor({
  courses,
  onSaveCourse,
  onDeleteCourse,
  onSeedPipKalk3,
}: AdminLMSEditorProps) {
  const [campusFilter, setCampusFilter] = useState<'all' | CampusScope>('all');
  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    courses[0]?.id || '',
  );
  const [draftCourse, setDraftCourse] = useState<LMSCourse>(
    () => courses[0] || createEmptyCourse('pip'),
  );
  const [selectedLessonIdx, setSelectedLessonIdx] = useState<number>(0);
  const [saving, setSaving] = useState(false);
  const [seedingKalk3, setSeedingKalk3] = useState(false);
  const [confirmSeedKalk3, setConfirmSeedKalk3] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const visibleCourses = useMemo(
    () =>
      campusFilter === 'all'
        ? courses
        : courses.filter((c) => c.campusScope === campusFilter),
    [courses, campusFilter],
  );

  const selectCourse = (course: LMSCourse) => {
    setSelectedCourseId(course.id);
    setDraftCourse(structuredClone(course));
    setSelectedLessonIdx(0);
    setConfirmDeleteId(null);
    setStatusMessage(null);
  };

  const handleNewCourse = () => {
    const scope: CampusScope = campusFilter === 'all' ? 'pip' : campusFilter;
    const empty = createEmptyCourse(scope);
    setSelectedCourseId(empty.id);
    setDraftCourse(empty);
    setSelectedLessonIdx(0);
    setConfirmDeleteId(null);
    setStatusMessage(null);
  };

  const handleSave = async () => {
    if (!draftCourse.title.trim() || !draftCourse.code.trim()) {
      setStatusMessage({
        type: 'error',
        text: 'Kode dan judul kuliah wajib diisi.',
      });
      return;
    }

    setSaving(true);
    setStatusMessage(null);
    try {
      const existingIndex = courses.findIndex((c) => c.id === draftCourse.id);
      const sortOrder = existingIndex >= 0 ? existingIndex + 1 : courses.length + 1;
      await onSaveCourse(draftCourse, sortOrder);
      setStatusMessage({
        type: 'success',
        text: `Kuliah "${draftCourse.title}" beserta ${draftCourse.lessons.length} modul berhasil disimpan ke Firestore.`,
      });
    } catch (error) {
      setStatusMessage({
        type: 'error',
        text:
          error instanceof Error
            ? error.message
            : 'Gagal menyimpan kuliah ke Firestore.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSeedPipKalk3 = async () => {
    if (!onSeedPipKalk3) return;
    setSeedingKalk3(true);
    setStatusMessage(null);
    try {
      const seeded = await onSeedPipKalk3();
      if (seeded) {
        if (campusFilter !== 'all' && campusFilter !== 'pip') {
          setCampusFilter('pip');
        }
        selectCourse(seeded);
      }
      setConfirmSeedKalk3(false);
      setStatusMessage({
        type: 'success',
        text: 'Seed Kuliah PIP KALK 3 (4 modul Factory & Meta Prompting Google AI Studio) berhasil diterapkan ke Firestore dan menggantikan kuliah PIP lama.',
      });
    } catch (error) {
      setStatusMessage({
        type: 'error',
        text:
          error instanceof Error
            ? error.message
            : 'Gagal menyinkronkan seed Kuliah PIP KALK 3.',
      });
    } finally {
      setSeedingKalk3(false);
    }
  };

  const handleDelete = async (courseId: string) => {
    setSaving(true);
    setStatusMessage(null);
    try {
      await onDeleteCourse(courseId);
      const remaining = courses.filter((c) => c.id !== courseId);
      if (remaining.length > 0) {
        selectCourse(remaining[0]);
      } else {
        handleNewCourse();
      }
      setStatusMessage({
        type: 'success',
        text: 'Kuliah berhasil dihapus dari Firestore.',
      });
    } catch (error) {
      setStatusMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Gagal menghapus kuliah.',
      });
    } finally {
      setSaving(false);
      setConfirmDeleteId(null);
    }
  };

  const activeLesson =
    draftCourse.lessons[selectedLessonIdx] || draftCourse.lessons[0];

  const updateLesson = (updater: (lesson: LMSLesson) => LMSLesson) => {
    setDraftCourse((prev) => ({
      ...prev,
      lessons: prev.lessons.map((l, idx) =>
        idx === selectedLessonIdx ? updater(l) : l,
      ),
    }));
  };

  const handleAddLesson = () => {
    const nextLesson = createEmptyLesson(draftCourse.lessons.length + 1);
    setDraftCourse((prev) => ({
      ...prev,
      lessons: [...prev.lessons, nextLesson],
    }));
    setSelectedLessonIdx(draftCourse.lessons.length);
  };

  const handleRemoveLesson = (idxToRemove: number) => {
    if (draftCourse.lessons.length <= 1) {
      setStatusMessage({
        type: 'error',
        text: 'Setiap kuliah minimal harus memiliki 1 modul pelajaran.',
      });
      return;
    }
    setDraftCourse((prev) => ({
      ...prev,
      lessons: prev.lessons.filter((_, idx) => idx !== idxToRemove),
    }));
    setSelectedLessonIdx((prevIdx) => Math.max(0, Math.min(prevIdx, draftCourse.lessons.length - 2)));
  };

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-4">
        <div>
          <h2 className="text-lg font-semibold text-neutral-900">
            Pengelola Kuliah &amp; Modul LMS
          </h2>
          <p className="text-xs text-neutral-600">
            Pilih kuliah untuk mengedit silabus, teks pembelajaran, cuplikan kode/prompt, dan kuis interaktif.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onSeedPipKalk3 && (
            confirmSeedKalk3 ? (
              <div className="flex items-center gap-1.5 border border-amber-300 bg-amber-50 px-2.5 py-1">
                <button
                  type="button"
                  onClick={handleSeedPipKalk3}
                  disabled={seedingKalk3}
                  className="bg-amber-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-60 whitespace-nowrap shrink-0"
                >
                  {seedingKalk3 ? 'Menerapkan...' : 'Ya, Seed PIP KALK 3'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmSeedKalk3(false)}
                  disabled={seedingKalk3}
                  className="border border-neutral-300 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:border-neutral-900 whitespace-nowrap shrink-0"
                >
                  Batal
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmSeedKalk3(true)}
                disabled={seedingKalk3 || saving}
                className="inline-flex items-center gap-1.5 border border-[#1D4ED8]/40 bg-[#e6effc]/50 px-3.5 py-2 text-xs font-semibold text-[#1D4ED8] hover:border-[#1D4ED8] hover:bg-[#e6effc] disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                <CloudDownload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Seed Kuliah PIP KALK 3</span>
              </button>
            )
          )}
          <button
            type="button"
            onClick={handleNewCourse}
            className="inline-flex items-center gap-1.5 border border-neutral-300 bg-white px-3.5 py-2 text-xs font-semibold text-neutral-900 hover:border-neutral-900 whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Tambah Kuliah</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || seedingKalk3}
            className="inline-flex items-center gap-1.5 bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{saving ? 'Menyimpan...' : 'Simpan Kuliah ke Cloud'}</span>
          </button>
        </div>
      </div>

      {statusMessage && (
        <div
          role="status"
          className={`border px-4 py-3 text-xs font-medium ${
            statusMessage.type === 'success'
              ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
              : 'border-red-300 bg-red-50 text-red-700'
          }`}
        >
          {statusMessage.text}
        </div>
      )}

      {/* Filter Kampus + Course Selector Tabs */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-1.5 border border-neutral-200 bg-[#F1F0EC] p-1 w-fit">
          {(
            [
              { id: 'all', label: `Semua Kampus (${courses.length})` },
              {
                id: 'pip',
                label: `PIP Semarang (${courses.filter((c) => c.campusScope === 'pip').length})`,
              },
              {
                id: 'usm',
                label: `SIPKOL USM (${courses.filter((c) => c.campusScope === 'usm').length})`,
              },
              {
                id: 'semua',
                label: `Lintas Kampus (${courses.filter((c) => c.campusScope === 'semua').length})`,
              },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                setCampusFilter(f.id);
                const matchedList =
                  f.id === 'all'
                    ? courses
                    : courses.filter((c) => c.campusScope === f.id);
                if (matchedList.length > 0 && !matchedList.some((c) => c.id === selectedCourseId)) {
                  selectCourse(matchedList[0]);
                }
              }}
              className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                campusFilter === f.id
                  ? 'bg-white text-neutral-900 shadow-xs'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {visibleCourses.map((course) => {
            const isSelected = course.id === selectedCourseId;
            return (
              <button
                key={course.id}
                type="button"
                onClick={() => selectCourse(course)}
                className={`border px-3.5 py-2 text-left text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isSelected
                    ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                    : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400'
                }`}
              >
                <span className="font-mono">{course.code}</span>
                <span
                  className={`mx-1.5 px-1.5 py-0.5 font-mono text-[10px] ${
                    isSelected
                      ? 'bg-white/20 text-white'
                      : 'bg-neutral-100 text-neutral-600'
                  }`}
                >
                  {SCOPE_LABELS[course.campusScope] || 'Umum'}
                </span>
                {course.title}
              </button>
            );
          })}
          {visibleCourses.length === 0 && (
            <p className="text-xs text-neutral-500">
              Belum ada kuliah untuk filter kampus ini. Klik &ldquo;Tambah Kuliah&rdquo; untuk membuatnya.
            </p>
          )}
        </div>
      </div>

      {/* Course Metadata Form */}
      <div className="border border-neutral-200 bg-white p-6">
        <div className="mb-4 flex items-center justify-between gap-4 border-b border-neutral-100 pb-3">
          <h3 className="text-sm font-semibold text-neutral-900">
            Informasi Utama Kuliah
          </h3>
          {courses.some((c) => c.id === draftCourse.id) && (
            <div>
              {confirmDeleteId === draftCourse.id ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleDelete(draftCourse.id)}
                    disabled={saving}
                    className="bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                  >
                    Konfirmasi Hapus
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(null)}
                    className="border border-neutral-300 px-3 py-1.5 text-xs font-medium text-neutral-700"
                  >
                    Batal
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(draftCourse.id)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-700"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Hapus Kuliah</span>
                </button>
              )}
            </div>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-800">
              Kode Kuliah
            </label>
            <input
              type="text"
              value={draftCourse.code}
              onChange={(e) =>
                setDraftCourse((prev) => ({ ...prev, code: e.target.value }))
              }
              className="w-full border border-neutral-300 px-3 py-2 font-mono text-xs text-neutral-900"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-neutral-800">
              Judul Kuliah
            </label>
            <input
              type="text"
              value={draftCourse.title}
              onChange={(e) =>
                setDraftCourse((prev) => ({ ...prev, title: e.target.value }))
              }
              className="w-full border border-neutral-300 px-3 py-2 text-sm text-neutral-900"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-800">
              Total Durasi
            </label>
            <input
              type="text"
              value={draftCourse.totalDuration}
              onChange={(e) =>
                setDraftCourse((prev) => ({
                  ...prev,
                  totalDuration: e.target.value,
                }))
              }
              className="w-full border border-neutral-300 px-3 py-2 text-sm text-neutral-900"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-800">
              Kampus Pemilik Modul
            </label>
            <select
              value={draftCourse.campusScope || 'semua'}
              onChange={(e) =>
                setDraftCourse((prev) => ({
                  ...prev,
                  campusScope: e.target.value as CampusScope,
                }))
              }
              className="h-[38px] w-full border border-neutral-300 bg-white px-3 text-sm text-neutral-900"
            >
              <option value="pip">Kampus PIP Semarang (/lms/pip)</option>
              <option value="usm">Universitas Semarang / SIPKOL (/lms/usm)</option>
              <option value="semua">Semua Kampus (PIP &amp; USM)</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-800">
              Level / Program
            </label>
            <input
              type="text"
              value={draftCourse.level}
              onChange={(e) =>
                setDraftCourse((prev) => ({ ...prev, level: e.target.value }))
              }
              className="w-full border border-neutral-300 px-3 py-2 text-sm text-neutral-900"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-neutral-800">
              URL Gambar Sampul
            </label>
            <input
              type="text"
              value={draftCourse.coverImage}
              onChange={(e) =>
                setDraftCourse((prev) => ({
                  ...prev,
                  coverImage: e.target.value,
                }))
              }
              className="w-full border border-neutral-300 px-3 py-2 font-mono text-xs text-neutral-900"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-neutral-800">
              Deskripsi Kuliah
            </label>
            <RichTextEditor
              value={draftCourse.description}
              onChange={(html) =>
                setDraftCourse((prev) => ({
                  ...prev,
                  description: html,
                }))
              }
              minHeightClass="min-h-[96px]"
              placeholder="Ringkasan tujuan pembelajaran dan cakupan kuliah..."
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-neutral-800">
              Catatan Instruktur
            </label>
            <RichTextEditor
              value={draftCourse.instructorNote}
              onChange={(html) =>
                setDraftCourse((prev) => ({
                  ...prev,
                  instructorNote: html,
                }))
              }
              compact
              minHeightClass="min-h-[84px]"
              placeholder="Panduan belajar atau catatan praktis dari dosen pengampu..."
            />
          </div>
        </div>
      </div>

      {/* Lessons Master-Detail Editor */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="border border-neutral-200 bg-white p-4 lg:col-span-4">
          <div className="mb-3 flex items-center justify-between border-b border-neutral-200 pb-3">
            <h3 className="text-sm font-semibold text-neutral-900 tabular-nums">
              Daftar Modul ({draftCourse.lessons.length})
            </h3>
            <button
              type="button"
              onClick={handleAddLesson}
              className="inline-flex items-center gap-1 border border-neutral-300 px-2.5 py-1 text-xs font-medium text-neutral-800 hover:border-neutral-900"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Modul</span>
            </button>
          </div>

          <div className="divide-y divide-neutral-200">
            {draftCourse.lessons.map((lesson, idx) => {
              const active = idx === selectedLessonIdx;
              return (
                <div
                  key={`${lesson.id}-${idx}`}
                  className={`flex items-center justify-between gap-2 py-2.5 px-2 ${
                    active ? 'bg-[#F1F0EC]' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedLessonIdx(idx)}
                    className="flex-1 text-left"
                  >
                    <p className="font-mono text-[11px] text-[#1D4ED8] tabular-nums">
                      {lesson.order} · {lesson.duration}
                    </p>
                    <p className="text-xs font-semibold text-neutral-900 line-clamp-2">
                      {lesson.title}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveLesson(idx)}
                    aria-label={`Hapus modul ${lesson.title}`}
                    className="p-1.5 text-neutral-400 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {activeLesson && (
          <div className="space-y-5 border border-neutral-200 bg-white p-6 lg:col-span-8">
            <h3 className="border-b border-neutral-200 pb-3 text-sm font-semibold text-neutral-900">
              Edit Modul {activeLesson.order}
            </h3>

            <div className="grid gap-4 sm:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-800">
                  Urutan
                </label>
                <input
                  type="text"
                  value={activeLesson.order}
                  onChange={(e) =>
                    updateLesson((l) => ({ ...l, order: e.target.value }))
                  }
                  className="w-full border border-neutral-300 px-3 py-2 font-mono text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-neutral-800">
                  Judul Modul
                </label>
                <input
                  type="text"
                  value={activeLesson.title}
                  onChange={(e) =>
                    updateLesson((l) => ({ ...l, title: e.target.value }))
                  }
                  className="w-full border border-neutral-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-800">
                  Durasi
                </label>
                <input
                  type="text"
                  value={activeLesson.duration}
                  onChange={(e) =>
                    updateLesson((l) => ({ ...l, duration: e.target.value }))
                  }
                  className="w-full border border-neutral-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-neutral-800">
                Ringkasan Modul
              </label>
              <RichTextEditor
                value={activeLesson.summary}
                onChange={(html) =>
                  updateLesson((l) => ({ ...l, summary: html }))
                }
                compact
                minHeightClass="min-h-[84px]"
                placeholder="Ringkasan singkat materi modul ini..."
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-neutral-800">
                Konten Materi Modul
              </label>
              <RichTextEditor
                value={paragraphsToEditorHtml(activeLesson.paragraphs)}
                onChange={(html) =>
                  updateLesson((l) => ({
                    ...l,
                    paragraphs: editorHtmlToParagraphs(html),
                  }))
                }
                minHeightClass="min-h-[180px]"
                placeholder="Tulis penjelasan lengkap materi dengan heading, poin daftar, kode inline, atau tautan referensi..."
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-neutral-800">
                Poin Kunci (1 poin per baris)
              </label>
              <textarea
                rows={3}
                value={activeLesson.keyPoints.join('\n')}
                onChange={(e) =>
                  updateLesson((l) => ({
                    ...l,
                    keyPoints: e.target.value
                      .split('\n')
                      .map((k) => k.trim())
                      .filter(Boolean),
                  }))
                }
                className="w-full border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="grid gap-4 border-t border-neutral-200 pt-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-800">
                  Nama File Kode (Opsional)
                </label>
                <input
                  type="text"
                  value={activeLesson.codeBlock?.filename || ''}
                  onChange={(e) =>
                    updateLesson((l) => ({
                      ...l,
                      codeBlock: {
                        language: l.codeBlock?.language || 'typescript',
                        filename: e.target.value,
                        code: l.codeBlock?.code || '',
                      },
                    }))
                  }
                  placeholder="Misal: src/agent/tools.ts"
                  className="w-full border border-neutral-300 px-3 py-2 font-mono text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-800">
                  Bahasa Kode
                </label>
                <input
                  type="text"
                  value={activeLesson.codeBlock?.language || 'typescript'}
                  onChange={(e) =>
                    updateLesson((l) => ({
                      ...l,
                      codeBlock: {
                        language: e.target.value,
                        filename: l.codeBlock?.filename || 'snippet.ts',
                        code: l.codeBlock?.code || '',
                      },
                    }))
                  }
                  className="w-full border border-neutral-300 px-3 py-2 font-mono text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-neutral-800">
                  Isi Cuplikan Kode (kosongkan jika tidak ada blok kode)
                </label>
                <textarea
                  rows={4}
                  value={activeLesson.codeBlock?.code || ''}
                  onChange={(e) =>
                    updateLesson((l) => ({
                      ...l,
                      codeBlock: e.target.value.trim()
                        ? {
                            language: l.codeBlock?.language || 'typescript',
                            filename: l.codeBlock?.filename || 'snippet.ts',
                            code: e.target.value,
                          }
                        : undefined,
                    }))
                  }
                  className="w-full border border-neutral-300 px-3 py-2 font-mono text-xs"
                />
              </div>
            </div>

            <div className="grid gap-4 border-t border-neutral-200 pt-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-neutral-800">
                  Judul Studi Kasus
                </label>
                <input
                  type="text"
                  value={activeLesson.caseStudy.title}
                  onChange={(e) =>
                    updateLesson((l) => ({
                      ...l,
                      caseStudy: { ...l.caseStudy, title: e.target.value },
                    }))
                  }
                  className="w-full border border-neutral-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-neutral-800">
                  Deskripsi Studi Kasus
                </label>
                <RichTextEditor
                  value={activeLesson.caseStudy.description}
                  onChange={(html) =>
                    updateLesson((l) => ({
                      ...l,
                      caseStudy: {
                        ...l.caseStudy,
                        description: html,
                      },
                    }))
                  }
                  minHeightClass="min-h-[100px]"
                  placeholder="Jelaskan skenario studi kasus penerapan materi..."
                />
              </div>
            </div>

            <div className="space-y-3 border-t border-neutral-200 pt-4">
              <h4 className="text-xs font-semibold text-neutral-900">
                Uji Pemahaman (Kuis)
              </h4>
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-800">
                  Pertanyaan Kuis
                </label>
                <input
                  type="text"
                  value={activeLesson.quiz.question}
                  onChange={(e) =>
                    updateLesson((l) => ({
                      ...l,
                      quiz: { ...l.quiz, question: e.target.value },
                    }))
                  }
                  className="w-full border border-neutral-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-800">
                  Pilihan Jawaban (1 opsi per baris)
                </label>
                <textarea
                  rows={3}
                  value={activeLesson.quiz.options.join('\n')}
                  onChange={(e) =>
                    updateLesson((l) => ({
                      ...l,
                      quiz: {
                        ...l.quiz,
                        options: e.target.value
                          .split('\n')
                          .map((o) => o.trim())
                          .filter(Boolean),
                      },
                    }))
                  }
                  className="w-full border border-neutral-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-neutral-800">
                    Indeks Jawaban Benar (0 = pertama)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={Math.max(0, activeLesson.quiz.options.length - 1)}
                    value={activeLesson.quiz.correctIndex}
                    onChange={(e) =>
                      updateLesson((l) => ({
                        ...l,
                        quiz: {
                          ...l.quiz,
                          correctIndex: Math.max(0, Number(e.target.value) || 0),
                        },
                      }))
                    }
                    className="w-full border border-neutral-300 px-3 py-2 font-mono text-xs"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-neutral-800">
                    Penjelasan Jawaban
                  </label>
                  <RichTextEditor
                    value={activeLesson.quiz.explanation}
                    onChange={(html) =>
                      updateLesson((l) => ({
                        ...l,
                        quiz: { ...l.quiz, explanation: html },
                      }))
                    }
                    compact
                    minHeightClass="min-h-[84px]"
                    placeholder="Jelaskan alasan jawaban benar agar peserta memahami konsepnya..."
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
