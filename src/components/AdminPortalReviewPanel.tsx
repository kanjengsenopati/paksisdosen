import { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FolderPlus,
  KeyRound,
  Plus,
  RefreshCw,
  Save,
  Search,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  adminDeleteParticipant,
  adminResetParticipantNit,
  adminSaveTaskReview,
  computeSubmissionFilledCountForTasks,
  DEFAULT_PORTAL_CAMPUSES,
  DEFAULT_PORTAL_CLASSES,
  deletePortalClassFromCloud,
  getTaskCellForSubmission,
  groupPortalClasses,
  PortalAdminReviewEntry,
  PortalCampus,
  PortalDataset,
  PortalSubmission,
  registerPortalParticipant,
  resolveCellEffectiveStatus,
  savePortalClassToCloud,
  TaskKey,
  TaskReviewStatus,
} from '../services/portalTugasService';
import { RichTextEditor } from './RichTextEditor';
import { ClassGroupedSelect, StatusBadge } from './portal/PortalUIPrimitives';

interface AdminPortalReviewPanelProps {
  mode: 'review_tugas' | 'peserta_kelas';
  portalData: PortalDataset;
  loading: boolean;
  onRefresh: () => Promise<void>;
  onNotice: (notice: { type: 'success' | 'error'; text: string }) => void;
}

type ReviewStatusFilter = 'semua' | 'perlu_review' | 'revisi' | 'selesai' | 'belum';

export function AdminPortalReviewPanel({
  mode,
  portalData,
  loading,
  onRefresh,
  onNotice,
}: AdminPortalReviewPanelProps) {
  const campuses =
    portalData.campuses.length > 0
      ? portalData.campuses
      : DEFAULT_PORTAL_CAMPUSES;

  const [selectedCampusId, setSelectedCampusId] = useState<string>(
    campuses[0]?.id || 'pip',
  );

  const activeCampus: PortalCampus =
    campuses.find((c) => c.id === selectedCampusId) || campuses[0];

  // Scoped datasets strictly for activeCampus
  const scopedClasses = useMemo(
    () => portalData.classes.filter((c) => c.campusId === activeCampus.id),
    [portalData.classes, activeCampus.id],
  );

  const scopedParticipants = useMemo(
    () => portalData.participants.filter((p) => p.campusId === activeCampus.id),
    [portalData.participants, activeCampus.id],
  );

  const scopedSubmissions = useMemo(
    () => portalData.submissions.filter((s) => s.campusId === activeCampus.id),
    [portalData.submissions, activeCampus.id],
  );

  // ---------------------------------------------------------------------------
  // State: Review Tugas
  // ---------------------------------------------------------------------------
  const [reviewSearch, setReviewSearch] = useState('');
  const [reviewClassFilter, setReviewClassFilter] = useState('all');
  const [reviewTaskFilter, setReviewTaskFilter] = useState<'all' | TaskKey>('all');
  const [reviewStatusFilter, setReviewStatusFilter] =
    useState<ReviewStatusFilter>('semua');
  const [selectedSubmissionId, setSelectedSubmissionId] = useState<string | null>(
    null,
  );
  const [reviewDrafts, setReviewDrafts] = useState<
    Record<string, PortalAdminReviewEntry>
  >({});
  const [savingReview, setSavingReview] = useState(false);

  // ---------------------------------------------------------------------------
  // State: Kelas & Peserta
  // ---------------------------------------------------------------------------
  const [newClassName, setNewClassName] = useState('');
  const [savingClass, setSavingClass] = useState(false);
  const [confirmDeleteClassId, setConfirmDeleteClassId] = useState<string | null>(
    null,
  );

  const [participantSearch, setParticipantSearch] = useState('');
  const [participantClassFilter, setParticipantClassFilter] = useState('all');
  const [showAddParticipant, setShowAddParticipant] = useState(false);
  const [newParticipantClassId, setNewParticipantClassId] = useState('');
  const [newParticipantName, setNewParticipantName] = useState('');
  const [newParticipantIdentity, setNewParticipantIdentity] = useState('');
  const [savingParticipant, setSavingParticipant] = useState(false);

  const [resetIdTargetId, setResetIdTargetId] = useState<string | null>(null);
  const [resetIdValue, setResetIdValue] = useState('');
  const [savingResetId, setSavingResetId] = useState(false);
  const [confirmDeleteParticipantId, setConfirmDeleteParticipantId] = useState<
    string | null
  >(null);

  // Reset filters & selection when switching campus
  useEffect(() => {
    setReviewSearch('');
    setReviewClassFilter('all');
    setReviewTaskFilter('all');
    setReviewStatusFilter('semua');
    setSelectedSubmissionId(null);

    setNewClassName('');
    setConfirmDeleteClassId(null);
    setParticipantSearch('');
    setParticipantClassFilter('all');
    setNewParticipantClassId('');
    setResetIdTargetId(null);
    setResetIdValue('');
  }, [activeCampus.id]);

  // Build unified map from participantId -> submission
  const submissionByParticipantId = useMemo(() => {
    const map = new Map<string, PortalSubmission>();
    for (const sub of scopedSubmissions) {
      map.set(sub.participantId, sub);
    }
    return map;
  }, [scopedSubmissions]);

  // Review stats strictly for activeCampus & its dynamic taskItems
  const reviewStats = useMemo(() => {
    let menunggu = 0;
    let revisi = 0;
    let selesai = 0;
    for (const sub of scopedSubmissions) {
      for (const item of activeCampus.taskItems) {
        const cell = getTaskCellForSubmission(sub, item.key);
        if (!cell.url) continue;
        if (cell.status === 'menunggu') menunggu += 1;
        else if (cell.status === 'revisi') revisi += 1;
        else if (cell.status === 'selesai') selesai += 1;
      }
    }
    return {
      participants: scopedParticipants.length,
      menunggu,
      revisi,
      selesai,
    };
  }, [scopedSubmissions, scopedParticipants.length, activeCampus.taskItems]);

  // Filtered submissions for Review Tugas
  const filteredSubmissions = useMemo(() => {
    const q = reviewSearch.trim().toLowerCase();
    const taskKeys =
      reviewTaskFilter === 'all'
        ? activeCampus.taskItems.map((t) => t.key)
        : [reviewTaskFilter];

    return scopedSubmissions.filter((sub) => {
      if (reviewClassFilter !== 'all' && sub.classId !== reviewClassFilter) {
        return false;
      }
      if (
        q &&
        !sub.fullName.toLowerCase().includes(q) &&
        !sub.className.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (reviewStatusFilter === 'semua') return true;

      return taskKeys.some((key) => {
        const cell = getTaskCellForSubmission(sub, key);
        const effective = resolveCellEffectiveStatus(cell.status, Boolean(cell.url));
        if (reviewStatusFilter === 'perlu_review') return effective === 'menunggu';
        return effective === reviewStatusFilter;
      });
    });
  }, [
    scopedSubmissions,
    activeCampus.taskItems,
    reviewClassFilter,
    reviewSearch,
    reviewTaskFilter,
    reviewStatusFilter,
  ]);

  const selectedSubmission = useMemo(() => {
    return (
      filteredSubmissions.find((s) => s.participantId === selectedSubmissionId) ||
      filteredSubmissions[0] ||
      null
    );
  }, [filteredSubmissions, selectedSubmissionId]);

  const selectedSubmissionIndex = useMemo(() => {
    if (!selectedSubmission) return -1;
    return filteredSubmissions.findIndex(
      (s) => s.participantId === selectedSubmission.participantId,
    );
  }, [filteredSubmissions, selectedSubmission]);

  const canGoPrevParticipant = selectedSubmissionIndex > 0;
  const canGoNextParticipant =
    selectedSubmissionIndex >= 0 &&
    selectedSubmissionIndex < filteredSubmissions.length - 1;

  const handleSelectPrevParticipant = () => {
    if (!canGoPrevParticipant) return;
    setSelectedSubmissionId(
      filteredSubmissions[selectedSubmissionIndex - 1].participantId,
    );
  };

  const handleSelectNextParticipant = () => {
    if (!canGoNextParticipant) return;
    setSelectedSubmissionId(
      filteredSubmissions[selectedSubmissionIndex + 1].participantId,
    );
  };

  useEffect(() => {
    if (!selectedSubmission) {
      setReviewDrafts({});
      return;
    }
    const drafts: Record<string, PortalAdminReviewEntry> = {};
    for (const item of activeCampus.taskItems) {
      const cell = getTaskCellForSubmission(selectedSubmission, item.key);
      drafts[item.key] = {
        status: cell.status,
        note: cell.note,
        reviewedUrl: cell.url,
      };
    }
    setReviewDrafts(drafts);
  }, [selectedSubmission?.participantId, selectedSubmission?.updatedAtMs, activeCampus.taskItems]);

  const handleUpdateCellDraft = (
    taskKey: TaskKey,
    patch: { status?: TaskReviewStatus; note?: string },
  ) => {
    if (!selectedSubmission) return;
    const studentUrl = (selectedSubmission.studentUrls[taskKey] || '').trim();
    const hasUrl = Boolean(studentUrl);

    setReviewDrafts((prev) => {
      const current = prev[taskKey] || {
        status: hasUrl ? 'menunggu' : 'belum',
        note: '',
        reviewedUrl: studentUrl,
      };
      const nextStatus = hasUrl
        ? patch.status === 'belum'
          ? 'menunggu'
          : patch.status ?? current.status
        : 'belum';
      return {
        ...prev,
        [taskKey]: {
          status: nextStatus,
          note: patch.note !== undefined ? patch.note : current.note,
          reviewedUrl: studentUrl,
        },
      };
    });
  };

  const handleSaveReview = async () => {
    if (!selectedSubmission) return;
    setSavingReview(true);
    try {
      await adminSaveTaskReview(
        selectedSubmission,
        activeCampus.taskItems,
        reviewDrafts,
      );
      await onRefresh();
      onNotice({
        type: 'success',
        text: `Status review dan catatan dosen untuk ${selectedSubmission.fullName} (${activeCampus.shortName}) berhasil disimpan.`,
      });
    } catch (error) {
      onNotice({
        type: 'error',
        text:
          error instanceof Error
            ? error.message
            : 'Gagal menyimpan review tugas.',
      });
    } finally {
      setSavingReview(false);
    }
  };

  // ---------------------------------------------------------------------------
  // Handlers: Kelas & Peserta
  // ---------------------------------------------------------------------------
  const groupedClasses = useMemo(
    () => groupPortalClasses(scopedClasses),
    [scopedClasses],
  );

  const filteredParticipants = useMemo(() => {
    const q = participantSearch.trim().toLowerCase();
    return scopedParticipants.filter((p) => {
      if (participantClassFilter !== 'all' && p.classId !== participantClassFilter) {
        return false;
      }
      if (
        q &&
        !p.fullName.toLowerCase().includes(q) &&
        !p.className.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [scopedParticipants, participantClassFilter, participantSearch]);

  const handleAddClass = async () => {
    const trimmed = newClassName.trim();
    if (!trimmed) {
      onNotice({ type: 'error', text: 'Masukkan nama kelas baru terlebih dahulu.' });
      return;
    }
    setSavingClass(true);
    try {
      await savePortalClassToCloud(
        activeCampus.id,
        trimmed,
        portalData.classes.length + 1,
      );
      setNewClassName('');
      await onRefresh();
      onNotice({
        type: 'success',
        text: `Kelas "${trimmed}" berhasil ditambahkan ke ${activeCampus.shortName}.`,
      });
    } catch (error) {
      onNotice({
        type: 'error',
        text: error instanceof Error ? error.message : 'Gagal menyimpan kelas.',
      });
    } finally {
      setSavingClass(false);
    }
  };

  const handleSeedDefaultClasses = async () => {
    setSavingClass(true);
    try {
      const existingIds = new Set(portalData.classes.map((c) => c.id));
      const campusDefaults = DEFAULT_PORTAL_CLASSES.filter(
        (c) => c.campusId === activeCampus.id,
      );
      let added = 0;
      for (const cls of campusDefaults) {
        if (!existingIds.has(cls.id)) {
          await savePortalClassToCloud(
            cls.campusId,
            cls.name,
            cls.sortOrder,
            cls.id,
          );
          added += 1;
        }
      }
      await onRefresh();
      onNotice({
        type: 'success',
        text:
          added > 0
            ? `${added} kelas bawaan ${activeCampus.shortName} berhasil ditambahkan.`
            : `Seluruh kelas bawaan ${activeCampus.shortName} sudah tersedia.`,
      });
    } catch (error) {
      onNotice({
        type: 'error',
        text:
          error instanceof Error ? error.message : 'Gagal memuat kelas bawaan.',
      });
    } finally {
      setSavingClass(false);
    }
  };

  const handleDeleteClass = async (classId: string) => {
    setSavingClass(true);
    try {
      await deletePortalClassFromCloud(classId);
      setConfirmDeleteClassId(null);
      await onRefresh();
      onNotice({ type: 'success', text: 'Kelas berhasil dihapus.' });
    } catch (error) {
      onNotice({
        type: 'error',
        text: error instanceof Error ? error.message : 'Gagal menghapus kelas.',
      });
    } finally {
      setSavingClass(false);
    }
  };

  const handleAddParticipant = async (e: React.FormEvent) => {
    e.preventDefault();
    const cls = scopedClasses.find((c) => c.id === newParticipantClassId);
    if (!cls) {
      onNotice({
        type: 'error',
        text: `Pilih kelas ${activeCampus.participantLabel.toLowerCase()} terlebih dahulu.`,
      });
      return;
    }
    setSavingParticipant(true);
    try {
      const created = await registerPortalParticipant({
        campusId: activeCampus.id,
        classId: cls.id,
        className: cls.name,
        fullName: newParticipantName,
        nit: newParticipantIdentity,
        identityLabel: activeCampus.identityLabel,
      });
      setNewParticipantName('');
      setNewParticipantIdentity('');
      setShowAddParticipant(false);
      await onRefresh();
      onNotice({
        type: 'success',
        text: `${activeCampus.participantLabel} ${created.fullName} (${created.className} · ${activeCampus.shortName}) berhasil didaftarkan.`,
      });
    } catch (error) {
      onNotice({
        type: 'error',
        text:
          error instanceof Error
            ? error.message
            : `Gagal mendaftarkan ${activeCampus.participantLabel.toLowerCase()} baru.`,
      });
    } finally {
      setSavingParticipant(false);
    }
  };

  const handleSaveResetId = async (participantId: string, fullName: string) => {
    if (resetIdValue.trim().length < 4) {
      onNotice({
        type: 'error',
        text: `${activeCampus.identityLabel} baru minimal 4 karakter.`,
      });
      return;
    }
    setSavingResetId(true);
    try {
      await adminResetParticipantNit(participantId, resetIdValue);
      setResetIdTargetId(null);
      setResetIdValue('');
      onNotice({
        type: 'success',
        text: `${activeCampus.identityLabel} untuk ${fullName} berhasil diperbarui.`,
      });
    } catch (error) {
      onNotice({
        type: 'error',
        text:
          error instanceof Error
            ? error.message
            : `Gagal mereset ${activeCampus.identityLabel}.`,
      });
    } finally {
      setSavingResetId(false);
    }
  };

  const handleDeleteParticipant = async (participantId: string) => {
    try {
      await adminDeleteParticipant(participantId);
      setConfirmDeleteParticipantId(null);
      await onRefresh();
      onNotice({
        type: 'success',
        text: `Data ${activeCampus.participantLabel.toLowerCase()} dan pengumpulan tugasnya berhasil dihapus.`,
      });
    } catch (error) {
      onNotice({
        type: 'error',
        text:
          error instanceof Error ? error.message : 'Gagal menghapus peserta.',
      });
    }
  };

  // Campus Selector Bar shared by both Admin modes
  const renderCampusSwitcherBar = () => (
    <div className="flex flex-wrap items-center justify-between gap-3 border border-neutral-200 bg-white p-3.5">
      <div className="flex items-center gap-2 text-xs font-semibold text-neutral-700">
        <Building2 className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
        <span>Kampus Aktif:</span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {campuses.map((campus) => {
          const isSelected = campus.id === activeCampus.id;
          const pCount = portalData.participants.filter(
            (p) => p.campusId === campus.id,
          ).length;
          return (
            <button
              key={campus.id}
              type="button"
              onClick={() => setSelectedCampusId(campus.id)}
              className={`border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                isSelected
                  ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                  : 'border-neutral-200 bg-[#FAF9F6] text-neutral-700 hover:border-neutral-400'
              }`}
            >
              {campus.name} ({campus.identityLabel} · {pCount})
            </button>
          );
        })}
      </div>
    </div>
  );

  // ===========================================================================
  // RENDER MODE 1: REVIEW TUGAS PER KAMPUS
  // ===========================================================================
  if (mode === 'review_tugas') {
    return (
      <div className="space-y-6">
        {renderCampusSwitcherBar()}

        {/* Top Metrics Bar */}
        <div className="grid grid-cols-2 border border-neutral-200 bg-white sm:grid-cols-4">
          <div className="border-b border-r border-neutral-200 p-4 sm:border-b-0">
            <p className="text-xs text-neutral-500">
              Total {activeCampus.participantLabel} ({activeCampus.shortName})
            </p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-neutral-900">
              {reviewStats.participants}
            </p>
          </div>
          <div className="border-b border-neutral-200 p-4 sm:border-b-0 sm:border-r">
            <p className="text-xs text-neutral-500">Perlu Review (In Review)</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#ca8a00]">
              {reviewStats.menunggu}
            </p>
          </div>
          <div className="border-r border-neutral-200 p-4">
            <p className="text-xs text-neutral-500">Perlu Revisi</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#d02b31]">
              {reviewStats.revisi}
            </p>
          </div>
          <div className="p-4">
            <p className="text-xs text-neutral-500">Tugas Selesai</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#009342]">
              {reviewStats.selesai}
            </p>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="border border-neutral-200 bg-white p-4">
          <div className="grid gap-3 md:grid-cols-12">
            <div className="relative md:col-span-4">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={reviewSearch}
                onChange={(e) => setReviewSearch(e.target.value)}
                placeholder={`Cari nama atau kelas ${activeCampus.participantLabel.toLowerCase()}...`}
                className="h-10 w-full border border-neutral-300 bg-white pl-9 pr-3 text-sm focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>

            <div className="md:col-span-3">
              <ClassGroupedSelect
                classes={scopedClasses}
                value={reviewClassFilter}
                onValueChange={setReviewClassFilter}
                allOption={{ value: 'all', label: 'Semua kelas' }}
                placeholder="Semua kelas"
                buttonClassName="h-10 rounded-none border-neutral-300"
              />
            </div>

            <div className="md:col-span-2">
              <select
                aria-label="Filter jenis tugas"
                value={reviewTaskFilter}
                onChange={(e) =>
                  setReviewTaskFilter(e.target.value as 'all' | TaskKey)
                }
                className="h-10 w-full border border-neutral-300 bg-white px-2.5 text-sm text-neutral-800 focus:border-[#1D4ED8] focus:outline-none"
              >
                <option value="all">Semua tugas</option>
                {activeCampus.taskItems.map((t) => (
                  <option key={t.key} value={t.key}>
                    {t.shortLabel}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3 flex gap-2">
              <select
                aria-label="Filter status review"
                value={reviewStatusFilter}
                onChange={(e) =>
                  setReviewStatusFilter(e.target.value as ReviewStatusFilter)
                }
                className="h-10 flex-1 border border-neutral-300 bg-white px-2.5 text-sm text-neutral-800 focus:border-[#1D4ED8] focus:outline-none"
              >
                <option value="semua">Semua status</option>
                <option value="perlu_review">Perlu Review (In Review)</option>
                <option value="revisi">Revisi</option>
                <option value="selesai">Selesai</option>
                <option value="belum">Belum diisi</option>
              </select>

              <button
                type="button"
                onClick={onRefresh}
                disabled={loading}
                aria-label="Muat ulang daftar tugas"
                className="inline-flex h-10 items-center justify-center border border-neutral-300 bg-white px-3 text-neutral-700 hover:border-neutral-900 disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </div>

        {/* Full-Width Review Panel with Compact Participant Switcher */}
        {loading && scopedSubmissions.length === 0 ? (
          <div className="border border-neutral-200 bg-white p-8 text-center text-sm text-neutral-600">
            Memuat data pengumpulan URL tugas {activeCampus.shortName} dari Firestore...
          </div>
        ) : filteredSubmissions.length === 0 ? (
          <div className="border border-neutral-200 bg-white p-10 text-center text-sm text-neutral-600">
            Tidak ada pengumpulan tugas {activeCampus.shortName} yang sesuai dengan filter.
          </div>
        ) : (
          selectedSubmission && (
            <div className="border border-neutral-200 bg-white">
              {/* Participant Switcher Bar (Dropdown + Prev/Next) */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 bg-[#FAF9F6] px-6 py-3.5">
                <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
                  <label
                    htmlFor="review-participant-select"
                    className="whitespace-nowrap text-xs font-semibold text-neutral-700"
                  >
                    Pilih {activeCampus.participantLabel}{' '}
                    <span className="font-mono tabular-nums text-neutral-500">
                      ({selectedSubmissionIndex + 1}/{filteredSubmissions.length})
                    </span>
                  </label>
                  <select
                    id="review-participant-select"
                    value={selectedSubmission.participantId}
                    onChange={(e) => setSelectedSubmissionId(e.target.value)}
                    className="h-9 min-w-[240px] flex-1 border border-neutral-300 bg-white px-3 text-sm font-medium text-neutral-900 focus:border-[#1D4ED8] focus:outline-none sm:max-w-xl"
                  >
                    {filteredSubmissions.map((sub) => {
                      const filledCount = computeSubmissionFilledCountForTasks(
                        sub,
                        activeCampus.taskItems,
                      );
                      const pendingCount = activeCampus.taskItems.filter((t) => {
                        const cell = getTaskCellForSubmission(sub, t.key);
                        return Boolean(cell.url) && cell.status === 'menunggu';
                      }).length;

                      return (
                        <option key={sub.participantId} value={sub.participantId}>
                          {sub.fullName} — {sub.className} · {filledCount}/
                          {activeCampus.taskItems.length} URL
                          {pendingCount > 0 ? ` · ${pendingCount} perlu review` : ''}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSelectPrevParticipant}
                    disabled={!canGoPrevParticipant}
                    aria-label={`${activeCampus.participantLabel} sebelumnya`}
                    className="inline-flex h-9 shrink-0 items-center gap-1 whitespace-nowrap border border-neutral-300 bg-white px-3 text-xs font-semibold text-neutral-800 transition-colors hover:border-neutral-900 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Sebelumnya</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSelectNextParticipant}
                    disabled={!canGoNextParticipant}
                    aria-label={`${activeCampus.participantLabel} berikutnya`}
                    className="inline-flex h-9 shrink-0 items-center gap-1 whitespace-nowrap border border-neutral-300 bg-white px-3 text-xs font-semibold text-neutral-800 transition-colors hover:border-neutral-900 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <span>Berikutnya</span>
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Active Participant Review Workspace */}
              <div className="space-y-5 p-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-4">
                  <div>
                    <p className="font-mono text-xs font-semibold text-[#1D4ED8]">
                      {activeCampus.shortName} · Kelas {selectedSubmission.className}
                    </p>
                    <h2 className="mt-0.5 text-xl font-bold text-neutral-900">
                      {selectedSubmission.fullName}
                    </h2>
                    <p className="mt-1 text-xs text-neutral-500">
                      Progres pengisian:{' '}
                      <span className="font-mono tabular-nums font-medium text-neutral-700">
                        {computeSubmissionFilledCountForTasks(
                          selectedSubmission,
                          activeCampus.taskItems,
                        )}{' '}
                        dari {activeCampus.taskItems.length}
                      </span>{' '}
                      item tugas
                      {(() => {
                        const activePendingCount = activeCampus.taskItems.filter((t) => {
                          const cell = getTaskCellForSubmission(
                            selectedSubmission,
                            t.key,
                          );
                          return Boolean(cell.url) && cell.status === 'menunggu';
                        }).length;
                        return activePendingCount > 0 ? (
                          <span className="font-semibold text-[#ca8a00]">
                            {' '}
                            ·{' '}
                            <span className="font-mono tabular-nums">
                              {activePendingCount}
                            </span>{' '}
                            menunggu review
                          </span>
                        ) : null;
                      })()}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleSaveReview}
                    disabled={savingReview}
                    className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap bg-[#1D4ED8] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1E40AF] disabled:opacity-60"
                  >
                    <Save className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {savingReview
                        ? 'Menyimpan Review...'
                        : 'Simpan Semua Review'}
                    </span>
                  </button>
                </div>

                <div className="space-y-4">
                  {activeCampus.taskItems.map((item) => {
                    const liveCell = getTaskCellForSubmission(
                      selectedSubmission,
                      item.key,
                    );
                    const draft = reviewDrafts[item.key] || {
                      status: liveCell.status,
                      note: liveCell.note,
                      reviewedUrl: liveCell.url,
                    };
                    const hasUrl = Boolean(liveCell.url.trim());
                    const effectiveStatus = resolveCellEffectiveStatus(
                      draft.status,
                      hasUrl,
                    );

                    return (
                      <div
                        key={item.key}
                        className={`space-y-3 border p-4 ${
                          item.prominent
                            ? 'border-[#1D4ED8]/30 bg-[#fafcfe]'
                            : 'border-neutral-200 bg-white'
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`px-2 py-0.5 text-[11px] font-bold uppercase ${
                                  item.prominent
                                    ? 'bg-[#1D4ED8] text-white'
                                    : 'bg-neutral-100 text-neutral-700'
                                }`}
                              >
                                {item.shortLabel}
                              </span>
                              <h3 className="text-sm font-semibold text-neutral-900">
                                {item.label}
                              </h3>
                            </div>

                            {hasUrl ? (
                              <a
                                href={liveCell.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-2 inline-flex max-w-full items-center gap-1.5 break-all font-mono text-xs text-[#1D4ED8] hover:underline"
                              >
                                <ExternalLink
                                  className="h-3.5 w-3.5 shrink-0"
                                  aria-hidden="true"
                                />
                                <span>{liveCell.url}</span>
                              </a>
                            ) : (
                              <p className="mt-2 text-xs italic text-neutral-400">
                                Belum ada tautan URL yang dikirim{' '}
                                {activeCampus.participantLabel.toLowerCase()}.
                              </p>
                            )}
                          </div>

                          <StatusBadge kind={effectiveStatus} />
                        </div>

                        <div className="grid gap-4 border-t border-neutral-100 pt-3 md:grid-cols-12">
                          <div className="md:col-span-3">
                            <label
                              htmlFor={`status-${item.key}`}
                              className="mb-1 block text-xs font-semibold text-neutral-700"
                            >
                              Status Penilaian
                            </label>
                            <select
                              id={`status-${item.key}`}
                              disabled={!hasUrl}
                              value={effectiveStatus}
                              onChange={(e) =>
                                handleUpdateCellDraft(item.key, {
                                  status: e.target.value as TaskReviewStatus,
                                })
                              }
                              className="h-9 w-full border border-neutral-300 bg-white px-2.5 text-xs font-medium text-neutral-900 focus:border-[#1D4ED8] focus:outline-none disabled:bg-neutral-100 disabled:text-neutral-500"
                            >
                              {!hasUrl ? (
                                <option value="belum">Belum diisi</option>
                              ) : (
                                <>
                                  <option value="menunggu">In Review</option>
                                  <option value="revisi">Revisi</option>
                                  <option value="selesai">Selesai</option>
                                </>
                              )}
                            </select>
                          </div>

                          <div className="md:col-span-9">
                            <label
                              htmlFor={`note-${item.key}`}
                              className="mb-1 block text-xs font-semibold text-neutral-700"
                            >
                              Catatan Dosen
                            </label>
                            <RichTextEditor
                              id={`note-${item.key}`}
                              value={draft.note}
                              onChange={(html) =>
                                handleUpdateCellDraft(item.key, {
                                  note: html,
                                })
                              }
                              compact
                              minHeightClass="min-h-[84px]"
                              placeholder="Tulis masukan perbaikan atau apresiasi untuk tugas ini..."
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex justify-end border-t border-neutral-200 pt-4">
                  <button
                    type="button"
                    onClick={handleSaveReview}
                    disabled={savingReview}
                    className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap bg-[#1D4ED8] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1E40AF] disabled:opacity-60"
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {savingReview
                        ? 'Menyimpan...'
                        : 'Simpan Status & Catatan Dosen'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )
        )}
      </div>
    );
  }

  // ===========================================================================
  // RENDER MODE 2: KELOLA KELAS & PESERTA PER KAMPUS
  // ===========================================================================
  return (
    <div className="space-y-8">
      {renderCampusSwitcherBar()}

      {/* SECTION A: MANAJEMEN KELAS */}
      <div className="border border-neutral-200 bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-4">
          <div>
            <h2 className="text-base font-semibold text-neutral-900">
              Daftar Kelas · {activeCampus.name}
            </h2>
            <p className="mt-1 text-xs text-neutral-600">
              Kelas di bawah hanya tampil pada rute <code className="font-mono">/lms/{activeCampus.slug}</code>.
            </p>
          </div>

          {DEFAULT_PORTAL_CLASSES.some((c) => c.campusId === activeCampus.id) && (
            <button
              type="button"
              onClick={handleSeedDefaultClasses}
              disabled={savingClass}
              className="inline-flex items-center gap-1.5 border border-neutral-300 bg-white px-3.5 py-2 text-xs font-semibold text-neutral-900 hover:border-[#1D4ED8] hover:text-[#1D4ED8] disabled:opacity-50"
            >
              <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Muat Kelas Bawaan {activeCampus.shortName}</span>
            </button>
          )}
        </div>

        {/* Add class bar */}
        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            value={newClassName}
            onChange={(e) => setNewClassName(e.target.value)}
            placeholder={
              activeCampus.id === 'pip'
                ? 'Tambah nama kelas PIP baru (mis. K1E atau K3E)'
                : 'Tambah nama kelas USM baru (mis. SIPKOL-USM-B2)'
            }
            className="h-10 flex-1 min-w-[220px] border border-neutral-300 px-3 text-sm focus:border-[#1D4ED8] focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAddClass}
            disabled={savingClass}
            className="inline-flex h-10 items-center gap-1.5 bg-[#1D4ED8] px-4 text-xs font-semibold text-white hover:bg-[#1E40AF] disabled:opacity-60"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Tambah Kelas ke {activeCampus.shortName}</span>
          </button>
        </div>

        {/* Grouped classes list */}
        {groupedClasses.length === 0 ? (
          <p className="text-xs text-neutral-500">
            Belum ada kelas terdaftar untuk {activeCampus.shortName}.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            {groupedClasses.map((group) => (
              <div
                key={group.key}
                className="border border-neutral-200 bg-[#FAF9F6] p-4 space-y-2.5"
              >
                <p className="font-mono text-xs font-bold text-neutral-700">
                  {group.label} ({group.classes.length})
                </p>
                <div className="space-y-1.5">
                  {group.classes.map((cls) => (
                    <div
                      key={cls.id}
                      className="flex items-center justify-between gap-2 border border-neutral-200 bg-white px-3 py-2 text-xs"
                    >
                      <span className="font-semibold text-neutral-900">
                        {cls.name}
                      </span>
                      {confirmDeleteClassId === cls.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDeleteClass(cls.id)}
                            className="bg-red-600 px-2 py-0.5 text-[11px] font-semibold text-white"
                          >
                            Hapus
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteClassId(null)}
                            className="text-[11px] text-neutral-500 hover:text-neutral-800"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteClassId(cls.id)}
                          className="text-red-600 hover:text-red-700"
                          aria-label={`Hapus kelas ${cls.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SECTION B: DAFTAR PESERTA & RESET NIT/NIM */}
      <div className="border border-neutral-200 bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-4">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
            <div>
              <h2 className="text-base font-semibold text-neutral-900">
                Daftar {activeCampus.participantLabel} · {activeCampus.shortName} (
                {scopedParticipants.length})
              </h2>
              <p className="text-xs text-neutral-600">
                Kelola data {activeCampus.participantLabel.toLowerCase()}, pantau progres tugas, tambah manual, atau reset{' '}
                {activeCampus.identityLabel} jika lupa.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowAddParticipant((prev) => !prev)}
            className="inline-flex items-center gap-1.5 bg-[#1D4ED8] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF]"
          >
            <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {showAddParticipant
                ? 'Tutup Form'
                : `Daftarkan ${activeCampus.participantLabel}`}
            </span>
          </button>
        </div>

        {/* Add Participant Form */}
        {showAddParticipant && (
          <form
            onSubmit={handleAddParticipant}
            className="grid gap-3 border border-[#1D4ED8]/30 bg-[#fafcfe] p-4 sm:grid-cols-12"
          >
            <div className="sm:col-span-3">
              <label className="mb-1 block text-xs font-semibold text-neutral-700">
                Kelas ({activeCampus.shortName})
              </label>
              <ClassGroupedSelect
                classes={scopedClasses}
                value={newParticipantClassId}
                onValueChange={setNewParticipantClassId}
                placeholder="Pilih kelas"
                buttonClassName="h-10 rounded-none border-neutral-300"
              />
            </div>
            <div className="sm:col-span-4">
              <label className="mb-1 block text-xs font-semibold text-neutral-700">
                Nama Lengkap {activeCampus.participantLabel}
              </label>
              <input
                type="text"
                required
                value={newParticipantName}
                onChange={(e) => setNewParticipantName(e.target.value)}
                placeholder="Nama lengkap..."
                className="h-10 w-full border border-neutral-300 bg-white px-3 text-sm"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="mb-1 block text-xs font-semibold text-neutral-700">
                {activeCampus.identityLabel}
              </label>
              <input
                type="text"
                required
                value={newParticipantIdentity}
                onChange={(e) => setNewParticipantIdentity(e.target.value)}
                placeholder={activeCampus.identityHint}
                className="h-10 w-full border border-neutral-300 bg-white px-3 font-mono text-sm"
              />
            </div>
            <div className="flex items-end sm:col-span-2">
              <button
                type="submit"
                disabled={savingParticipant}
                className="h-10 w-full bg-[#1D4ED8] text-xs font-semibold text-white hover:bg-[#1E40AF] disabled:opacity-60"
              >
                {savingParticipant ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </form>
        )}

        {/* Search & Class filter */}
        <div className="grid gap-3 sm:grid-cols-12">
          <div className="relative sm:col-span-7">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={participantSearch}
              onChange={(e) => setParticipantSearch(e.target.value)}
              placeholder={`Cari nama atau kelas ${activeCampus.participantLabel.toLowerCase()}...`}
              className="h-10 w-full border border-neutral-300 px-9 text-sm focus:border-[#1D4ED8] focus:outline-none"
            />
          </div>
          <div className="sm:col-span-4">
            <ClassGroupedSelect
              classes={scopedClasses}
              value={participantClassFilter}
              onValueChange={setParticipantClassFilter}
              allOption={{ value: 'all', label: 'Semua kelas' }}
              placeholder="Semua kelas"
              buttonClassName="h-10 rounded-none border-neutral-300"
            />
          </div>
          <div className="sm:col-span-1 flex justify-end">
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              aria-label="Muat ulang peserta"
              className="inline-flex h-10 w-full items-center justify-center border border-neutral-300 bg-white text-neutral-700 hover:border-neutral-900"
            >
              <RefreshCw
                className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        {/* Participants list */}
        {filteredParticipants.length === 0 ? (
          <div className="border border-neutral-200 bg-[#FAF9F6] p-8 text-center text-sm text-neutral-600">
            Belum ada {activeCampus.participantLabel.toLowerCase()} terdaftar untuk{' '}
            {activeCampus.shortName} pada filter ini.
          </div>
        ) : (
          <div className="divide-y divide-neutral-200 border border-neutral-200">
            {filteredParticipants.map((p) => {
              const sub = submissionByParticipantId.get(p.id);
              const filledCount = sub
                ? computeSubmissionFilledCountForTasks(sub, activeCampus.taskItems)
                : 0;
              const isResetting = resetIdTargetId === p.id;

              return (
                <div key={p.id} className="p-4 space-y-3 bg-white">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-neutral-900">
                        {p.fullName}
                      </p>
                      <p className="mt-0.5 font-mono text-xs text-neutral-500">
                        Kelas {p.className} · Progres {filledCount}/
                        {activeCampus.taskItems.length} URL
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setResetIdTargetId(isResetting ? null : p.id);
                          setResetIdValue('');
                        }}
                        className="inline-flex items-center gap-1 border border-neutral-300 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-800 hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
                      >
                        <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Reset {activeCampus.identityLabel}</span>
                      </button>

                      {confirmDeleteParticipantId === p.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDeleteParticipant(p.id)}
                            className="bg-red-600 px-3 py-1.5 text-xs font-semibold text-white"
                          >
                            Konfirmasi Hapus
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteParticipantId(null)}
                            className="border border-neutral-300 px-2.5 py-1.5 text-xs text-neutral-700"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteParticipantId(p.id)}
                          className="border border-neutral-200 px-2.5 py-1.5 text-xs text-red-600 hover:border-red-400"
                        >
                          Hapus
                        </button>
                      )}
                    </div>
                  </div>

                  {isResetting && (
                    <div className="flex flex-wrap items-center gap-2 border-t border-neutral-100 pt-3">
                      <input
                        type="text"
                        value={resetIdValue}
                        onChange={(e) => setResetIdValue(e.target.value)}
                        placeholder={`Masukkan ${activeCampus.identityLabel} baru untuk ${p.fullName}`}
                        className="h-9 flex-1 min-w-[200px] border border-neutral-300 px-3 font-mono text-xs focus:border-[#1D4ED8] focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={savingResetId}
                        onClick={() => handleSaveResetId(p.id, p.fullName)}
                        className="h-9 bg-[#1D4ED8] px-3.5 text-xs font-semibold text-white hover:bg-[#1E40AF] disabled:opacity-60"
                      >
                        {savingResetId
                          ? 'Menyimpan...'
                          : `Simpan ${activeCampus.identityLabel} Baru`}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setResetIdTargetId(null);
                          setResetIdValue('');
                        }}
                        className="h-9 border border-neutral-300 px-3 text-xs text-neutral-700"
                      >
                        Batal
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
