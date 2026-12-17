import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Building2,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { LMSCourse } from '../data/teachingData';
import {
  DEFAULT_PORTAL_CAMPUSES,
  PortalCampus,
  PortalDataset,
  PortalTaskDefinition,
  sanitizeTaskKey,
  savePortalCampusToCloud,
} from '../services/portalTugasService';
import { RichTextEditor } from './RichTextEditor';

interface AdminCampusManagerProps {
  campuses: PortalCampus[];
  courses: LMSCourse[];
  portalData: PortalDataset;
  onRefresh: () => Promise<void>;
  onNotice: (notice: { type: 'success' | 'error'; text: string }) => void;
}

export function AdminCampusManager({
  campuses,
  courses,
  portalData,
  onRefresh,
  onNotice,
}: AdminCampusManagerProps) {
  const effectiveCampuses =
    campuses.length > 0 ? campuses : DEFAULT_PORTAL_CAMPUSES;

  const [selectedCampusId, setSelectedCampusId] = useState<string>(
    effectiveCampuses[0]?.id || 'pip',
  );
  const [draft, setDraft] = useState<PortalCampus>(() =>
    structuredClone(effectiveCampuses[0] || DEFAULT_PORTAL_CAMPUSES[0]),
  );
  const [saving, setSaving] = useState(false);

  const selectedSource =
    effectiveCampuses.find((c) => c.id === selectedCampusId) ||
    effectiveCampuses[0];

  useEffect(() => {
    if (selectedSource) {
      setDraft(structuredClone(selectedSource));
    }
  }, [selectedSource]);

  const handleSelectCampus = (campus: PortalCampus) => {
    setSelectedCampusId(campus.id);
    setDraft(structuredClone(campus));
  };

  const updateTask = (
    idx: number,
    patch: Partial<PortalTaskDefinition>,
  ) => {
    setDraft((prev) => ({
      ...prev,
      taskItems: prev.taskItems.map((item, i) =>
        i === idx ? { ...item, ...patch } : item,
      ),
    }));
  };

  const handleMoveTask = (idx: number, direction: -1 | 1) => {
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= draft.taskItems.length) return;
    setDraft((prev) => {
      const next = [...prev.taskItems];
      const [moved] = next.splice(idx, 1);
      next.splice(targetIdx, 0, moved);
      return { ...prev, taskItems: next };
    });
  };

  const handleAddTask = () => {
    if (draft.taskItems.length >= 12) {
      onNotice({
        type: 'error',
        text: 'Maksimal 12 item tugas per kampus agar tabel dan ringkasan tetap ringkas.',
      });
      return;
    }
    const nextNum = draft.taskItems.length + 1;
    const suffix = Date.now().toString(36).slice(-4);
    setDraft((prev) => ({
      ...prev,
      taskItems: [
        ...prev.taskItems,
        {
          key: sanitizeTaskKey(`tugas_${nextNum}_${suffix}`, nextNum),
          shortLabel: `Tugas ${nextNum}`,
          label: `Aplikasi / Tugas ke-${nextNum}`,
          prominent: false,
        },
      ],
    }));
  };

  const handleRemoveTask = (idx: number) => {
    if (draft.taskItems.length <= 1) {
      onNotice({
        type: 'error',
        text: 'Setiap kampus minimal harus memiliki 1 item tugas.',
      });
      return;
    }
    setDraft((prev) => ({
      ...prev,
      taskItems: prev.taskItems.filter((_, i) => i !== idx),
    }));
  };

  const handleResetDefaultTasks = () => {
    const fallbackCampus =
      DEFAULT_PORTAL_CAMPUSES.find((c) => c.id === draft.id) ||
      DEFAULT_PORTAL_CAMPUSES[0];
    setDraft((prev) => ({
      ...prev,
      taskItems: structuredClone(fallbackCampus.taskItems),
    }));
  };

  const handleSaveCampus = async () => {
    if (!draft.name.trim() || !draft.shortName.trim() || !draft.identityLabel.trim()) {
      onNotice({
        type: 'error',
        text: 'Nama kampus, nama singkat, dan label identitas (NIT/NIM) wajib diisi.',
      });
      return;
    }
    const hasEmptyTaskLabel = draft.taskItems.some(
      (t) => !t.shortLabel.trim() || !t.label.trim(),
    );
    if (hasEmptyTaskLabel) {
      onNotice({
        type: 'error',
        text: 'Semua kolom label singkat dan judul tugas wajib diisi.',
      });
      return;
    }

    setSaving(true);
    try {
      await savePortalCampusToCloud(draft);
      await onRefresh();
      onNotice({
        type: 'success',
        text: `Konfigurasi ${draft.name} (${draft.identityLabel}, ${draft.taskItems.length} item tugas) berhasil disimpan ke Firestore.`,
      });
    } catch (error) {
      onNotice({
        type: 'error',
        text:
          error instanceof Error
            ? error.message
            : 'Gagal menyimpan konfigurasi kampus.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-4">
        <div>
          <h2 className="text-lg font-semibold text-neutral-900">
            Pengelola Kampus, Identitas &amp; Daftar Tugas
          </h2>
          <p className="text-xs text-neutral-600">
            Pisahkan rute portal, label identitas (NIT vs NIM), terminologi peserta, dan daftar tugas URL untuk tiap kampus.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSaveCampus}
          disabled={saving}
          className="inline-flex items-center gap-1.5 bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] disabled:opacity-60 whitespace-nowrap shrink-0"
        >
          <Save className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{saving ? 'Menyimpan...' : 'Simpan Pengaturan Kampus'}</span>
        </button>
      </div>

      {/* Campus Switcher Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {effectiveCampuses.map((campus) => {
          const isSelected = campus.id === selectedCampusId;
          const classCount = portalData.classes.filter(
            (c) => c.campusId === campus.id,
          ).length;
          const participantCount = portalData.participants.filter(
            (p) => p.campusId === campus.id,
          ).length;
          const courseCount = courses.filter(
            (c) => c.campusScope === campus.id || c.campusScope === 'semua',
          ).length;

          return (
            <button
              key={campus.id}
              type="button"
              onClick={() => handleSelectCampus(campus)}
              className={`border p-5 text-left transition-colors ${
                isSelected
                  ? 'border-[#1D4ED8] bg-[#e6effc]/40'
                  : 'border-neutral-200 bg-white hover:border-neutral-400'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${
                      isSelected
                        ? 'bg-[#1D4ED8] text-white'
                        : 'bg-neutral-100 text-neutral-700'
                    }`}
                  >
                    <Building2 className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-neutral-900">
                      {campus.name}
                    </p>
                    <p className="font-mono text-[11px] text-[#1D4ED8]">
                      /lms/{campus.slug} · Verifikasi {campus.identityLabel}
                    </p>
                  </div>
                </div>
                <span className="border border-neutral-200 bg-white px-2 py-0.5 font-mono text-[11px] text-neutral-600">
                  {campus.taskItems.length} tugas
                </span>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-neutral-200/80 pt-3 text-xs text-neutral-600 tabular-nums">
                <span>{classCount} kelas</span>
                <span>·</span>
                <span>
                  {participantCount} {campus.participantLabel.toLowerCase()}
                </span>
                <span>·</span>
                <span>{courseCount} kuliah LMS</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Campus Identity & Copy Editor */}
      <div className="border border-neutral-200 bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
            <h3 className="text-sm font-semibold text-neutral-900">
              Identitas &amp; Tampilan Portal · /lms/{draft.slug}
            </h3>
          </div>
          <span className="font-mono text-[11px] text-neutral-500">
            ID Kampus: {draft.id}
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-800">
              Nama Resmi Kampus
            </label>
            <input
              type="text"
              value={draft.name}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, name: e.target.value }))
              }
              className="w-full border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-800">
              Nama Singkat (Header &amp; Tab)
            </label>
            <input
              type="text"
              value={draft.shortName}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, shortName: e.target.value }))
              }
              className="w-full border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-800">
              Sebutan Peserta (Misal: Taruna / Peserta)
            </label>
            <input
              type="text"
              value={draft.participantLabel}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, participantLabel: e.target.value }))
              }
              className="w-full border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-800">
              Label Nomor Identitas (NIT / NIM)
            </label>
            <input
              type="text"
              value={draft.identityLabel}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, identityLabel: e.target.value }))
              }
              className="w-full border border-neutral-300 px-3 py-2 font-mono text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-800">
              Contoh Format / Placeholder Identitas
            </label>
            <input
              type="text"
              value={draft.identityHint}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, identityHint: e.target.value }))
              }
              className="w-full border border-neutral-300 px-3 py-2 font-mono text-xs"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-800">
              Subjudul Kampus
            </label>
            <input
              type="text"
              value={draft.subtitle}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, subtitle: e.target.value }))
              }
              className="w-full border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-800">
              Judul Hero Portal (baris kedua otomatis memakai gradasi biru)
            </label>
            <textarea
              rows={2}
              value={draft.heroTitle}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, heroTitle: e.target.value }))
              }
              className="w-full border border-neutral-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-neutral-800">
              Deskripsi Hero Portal
            </label>
            <RichTextEditor
              value={draft.heroDescription}
              onChange={(html) =>
                setDraft((prev) => ({ ...prev, heroDescription: html }))
              }
              compact
              minHeightClass="min-h-[96px]"
              placeholder="Deskripsi portal tugas dan pembelajaran kampus..."
            />
          </div>
        </div>
      </div>

      {/* Dynamic Task Items Configurator */}
      <div className="border border-neutral-200 bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-100 pb-4">
          <div>
            <h3 className="text-sm font-semibold text-neutral-900">
              Daftar Tugas URL ({draft.taskItems.length} item) · {draft.shortName}
            </h3>
            <p className="mt-1 text-xs text-neutral-600">
              Kolom di bawah otomatis membentuk isian Form Submit, kolom tabel Data, grafik Summary, dan panel Review Dosen untuk {draft.shortName}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleResetDefaultTasks}
              className="inline-flex items-center gap-1.5 border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:border-neutral-900"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Pulihkan Tugas Bawaan</span>
            </button>
            <button
              type="button"
              onClick={handleAddTask}
              className="inline-flex items-center gap-1.5 bg-[#1D4ED8] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1E40AF]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tambah Item Tugas</span>
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {draft.taskItems.map((task, idx) => (
            <div
              key={`${task.key}-${idx}`}
              className={`grid gap-3 border p-4 sm:grid-cols-12 sm:items-center ${
                task.prominent
                  ? 'border-[#1D4ED8]/35 bg-[#fafcfe]'
                  : 'border-neutral-200 bg-white'
              }`}
            >
              <div className="sm:col-span-3">
                <label className="mb-1 block text-[11px] font-semibold text-neutral-600">
                  Label Singkat (Tab / Kolom)
                </label>
                <input
                  type="text"
                  value={task.shortLabel}
                  maxLength={40}
                  onChange={(e) =>
                    updateTask(idx, { shortLabel: e.target.value })
                  }
                  placeholder="Mis. Tugas 1 / UTS"
                  className="h-9 w-full border border-neutral-300 bg-white px-2.5 text-xs font-semibold text-neutral-900"
                />
              </div>

              <div className="sm:col-span-5">
                <label className="mb-1 block text-[11px] font-semibold text-neutral-600">
                  Judul Lengkap Tugas
                </label>
                <input
                  type="text"
                  value={task.label}
                  maxLength={160}
                  onChange={(e) => updateTask(idx, { label: e.target.value })}
                  placeholder="Nama proyek atau evaluasi..."
                  className="h-9 w-full border border-neutral-300 bg-white px-2.5 text-xs text-neutral-900"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-[11px] font-semibold text-neutral-600">
                  Sorotan Ujian
                </label>
                <label className="inline-flex h-9 items-center gap-2 text-xs text-neutral-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={task.prominent}
                    onChange={(e) =>
                      updateTask(idx, { prominent: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#1D4ED8]"
                  />
                  <span>Utama / Ujian</span>
                </label>
              </div>

              <div className="flex items-end justify-end gap-1.5 sm:col-span-2">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleMoveTask(idx, -1)}
                  aria-label="Naikkan urutan tugas"
                  className="flex h-8 w-8 items-center justify-center border border-neutral-300 bg-white text-neutral-700 hover:border-neutral-900 disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={idx === draft.taskItems.length - 1}
                  onClick={() => handleMoveTask(idx, 1)}
                  aria-label="Turunkan urutan tugas"
                  className="flex h-8 w-8 items-center justify-center border border-neutral-300 bg-white text-neutral-700 hover:border-neutral-900 disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleRemoveTask(idx)}
                  aria-label={`Hapus ${task.shortLabel}`}
                  className="flex h-8 w-8 items-center justify-center border border-neutral-200 bg-white text-red-600 hover:border-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end border-t border-neutral-200 pt-4">
          <button
            type="button"
            onClick={handleSaveCampus}
            disabled={saving}
            className="inline-flex items-center gap-2 bg-[#1D4ED8] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1E40AF] disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {saving ? 'Menyimpan...' : `Simpan Pengaturan ${draft.shortName}`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
