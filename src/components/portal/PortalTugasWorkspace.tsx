import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileSpreadsheet,
  GraduationCap,
  Loader2,
  Search,
  ShieldCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  computeSubmissionFilledCountForTasks,
  computeSubmissionScorePercentForTasks,
  getTaskCellForSubmission,
  groupPortalClasses,
  isValidTaskUrlInput,
  PortalCampus,
  PortalClass,
  PortalParticipant,
  PortalSubmission,
  registerPortalParticipant,
  saveParticipantTaskUrls,
  TASK_STATUS_OPTIONS,
  TaskKey,
  verifyParticipantNitAndLoadSubmission,
} from '../../services/portalTugasService';
import { RichTextContent } from '../RichTextContent';
import {
  ClassGroupedSelect,
  ParticipantSearchCombobox,
  StatusBadge,
  StatusMultiFilter,
} from './PortalUIPrimitives';

function buildEmptyUrlMap(campus: PortalCampus): Record<string, string> {
  const map: Record<string, string> = {};
  for (const item of campus.taskItems) {
    map[item.key] = '';
  }
  return map;
}

function getScoreBadgeClasses(scorePct: number): string {
  if (scorePct === 100) {
    return 'bg-[#009342] text-white';
  }
  if (scorePct >= 50) {
    return 'bg-[#e6effc] text-[#033877]';
  }
  if (scorePct > 0) {
    return 'border border-[#dee6ed] bg-white text-[#0f182b]';
  }
  return 'bg-[#ffe4e6] text-[#c20039]';
}

// ============================================================================
// 1. TAB FORM SUBMIT URL TUGAS (CAMPUS-SCOPED & DYNAMIC TASKS)
// ============================================================================
export function PortalSubmitTab({
  campus,
  classes,
  participants,
  loading,
  preselectedClassId,
  preselectedParticipantId,
  onSubmitted,
}: {
  campus: PortalCampus;
  classes: PortalClass[];
  participants: PortalParticipant[];
  loading: boolean;
  preselectedClassId?: string;
  preselectedParticipantId?: string;
  onSubmitted: () => Promise<void>;
}) {
  const [selectedClassId, setSelectedClassId] = useState('');
  const [selectedParticipantId, setSelectedParticipantId] = useState('');
  const [identityCode, setIdentityCode] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [verifiedSubmission, setVerifiedSubmission] =
    useState<PortalSubmission | null>(null);
  const [urlMap, setUrlMap] = useState<Record<string, string>>(() =>
    buildEmptyUrlMap(campus),
  );
  const [saving, setSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const identityInputRef = useRef<HTMLInputElement>(null);
  const card2Ref = useRef<HTMLDivElement>(null);

  // Reset form when active campus changes
  useEffect(() => {
    setSelectedClassId('');
    setSelectedParticipantId('');
    setIdentityCode('');
    setVerifiedSubmission(null);
    setVerifyError(null);
    setSaveNotice(null);
    setUrlMap(buildEmptyUrlMap(campus));
  }, [campus.id]);

  useEffect(() => {
    if (preselectedClassId) {
      setSelectedClassId(preselectedClassId);
    }
    if (preselectedParticipantId) {
      setSelectedParticipantId(preselectedParticipantId);
      setVerifiedSubmission(null);
      setIdentityCode('');
      setVerifyError(null);
      setSaveNotice(null);
    }
  }, [preselectedClassId, preselectedParticipantId]);

  const classParticipants = useMemo(
    () =>
      participants
        .filter(
          (p) => p.campusId === campus.id && p.classId === selectedClassId,
        )
        .sort((a, b) => a.fullName.localeCompare(b.fullName, 'id')),
    [participants, campus.id, selectedClassId],
  );

  const resetVerification = () => {
    setVerifiedSubmission(null);
    setVerifyError(null);
    setSaveNotice(null);
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedParticipantId || !identityCode.trim()) return;
    setVerifying(true);
    setVerifyError(null);
    setSaveNotice(null);

    try {
      const submission = await verifyParticipantNitAndLoadSubmission(
        selectedParticipantId,
        identityCode,
      );
      if (!submission || submission.campusId !== campus.id) {
        setVerifiedSubmission(null);
        setVerifyError(
          `${campus.identityLabel} tidak cocok dengan ${campus.participantLabel.toLowerCase()} terpilih. Periksa kembali ${campus.identityLabel} Anda.`,
        );
        return;
      }

      setVerifiedSubmission(submission);
      const nextUrls = buildEmptyUrlMap(campus);
      for (const item of campus.taskItems) {
        nextUrls[item.key] = submission.studentUrls[item.key] || '';
      }
      setUrlMap(nextUrls);
      identityInputRef.current?.blur();

      requestAnimationFrame(() => {
        if (window.matchMedia('(max-width: 1279px)').matches) {
          const reduced = window.matchMedia(
            '(prefers-reduced-motion: reduce)',
          ).matches;
          card2Ref.current?.scrollIntoView({
            behavior: reduced ? 'auto' : 'smooth',
            block: 'start',
          });
        }
      });
    } catch (error) {
      setVerifyError(
        error instanceof Error
          ? error.message
          : 'Verifikasi gagal. Silakan coba lagi.',
      );
    } finally {
      setVerifying(false);
    }
  };

  const handleSaveTasks = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifiedSubmission) return;

    const invalidTask = campus.taskItems.find(
      (item) => !isValidTaskUrlInput(urlMap[item.key] || ''),
    );
    if (invalidTask) {
      setSaveNotice({
        type: 'error',
        text: `URL ${invalidTask.shortLabel} harus diawali http:// atau https://`,
      });
      return;
    }

    setSaving(true);
    setSaveNotice(null);

    try {
      const result = await saveParticipantTaskUrls({
        participantId: verifiedSubmission.participantId,
        nit: identityCode,
        urlMap,
        campusTasks: campus.taskItems,
        identityLabel: campus.identityLabel,
      });

      setVerifiedSubmission((prev) =>
        prev
          ? {
              ...prev,
              studentUrls: result.updatedStudentUrls,
              filledCount: result.filled,
            }
          : prev,
      );
      setSaveNotice({
        type: 'success',
        text: `Tersimpan. ${result.filled} dari ${result.total} tugas sudah terkumpul.`,
      });
      await onSubmitted();
    } catch (error) {
      setSaveNotice({
        type: 'error',
        text:
          error instanceof Error ? error.message : 'Gagal menyimpan URL tugas.',
      });
    } finally {
      setSaving(false);
    }
  };

  const verifiedFilledCount = verifiedSubmission
    ? computeSubmissionFilledCountForTasks(verifiedSubmission, campus.taskItems)
    : 0;

  return (
    <div className="grid min-w-0 gap-4 sm:gap-6 xl:grid-cols-[1fr_1.3fr]">
      {/* Card 1: Verifikasi Identitas */}
      <div className="card-premium h-fit min-w-0 p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2">
          <ShieldCheck
            className="h-5 w-5 shrink-0 text-[#2b83f5]"
            aria-hidden="true"
          />
          <div>
            <h2 className="text-base font-semibold text-[#0f182b]">
              1. Verifikasi {campus.identityLabel} ({campus.shortName})
            </h2>
          </div>
        </div>

        <form
          onSubmit={handleVerify}
          className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-1"
          aria-busy={verifying}
        >
          <div className="min-w-0 space-y-1.5">
            <label
              htmlFor="submit-kelas"
              className="block text-sm font-medium text-[#0f182b]"
            >
              Kelas ({campus.shortName})
            </label>
            <ClassGroupedSelect
              id="submit-kelas"
              classes={classes}
              value={selectedClassId}
              disabled={verifying || loading || classes.length === 0}
              buttonClassName="h-12 text-base"
              emptyText={`Belum ada kelas untuk ${campus.shortName}`}
              onValueChange={(clsId) => {
                setSelectedClassId(clsId);
                setSelectedParticipantId('');
                setIdentityCode('');
                resetVerification();
              }}
            />
          </div>

          <div className="min-w-0 space-y-1.5">
            <label
              htmlFor="nama"
              className="block text-sm font-medium text-[#0f182b]"
            >
              Nama {campus.participantLabel}
            </label>
            <ParticipantSearchCombobox
              id="nama"
              participants={classParticipants}
              value={selectedParticipantId}
              disabled={!selectedClassId || verifying}
              onValueChange={(pId) => {
                setSelectedParticipantId(pId);
                setIdentityCode('');
                resetVerification();
                requestAnimationFrame(() => identityInputRef.current?.focus());
              }}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="nit-input"
              className="block text-sm font-medium text-[#0f182b]"
            >
              {campus.identityLabel}
            </label>
            <input
              id="nit-input"
              ref={identityInputRef}
              type="text"
              value={identityCode}
              disabled={!selectedParticipantId || verifying}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="go"
              placeholder={`Masukkan ${campus.identityLabel} Anda`}
              maxLength={50}
              onChange={(e) => {
                setIdentityCode(e.target.value);
                resetVerification();
              }}
              className="h-12 w-full rounded-xl border border-[#dee6ed] bg-white px-3 text-base text-[#0f182b] placeholder:text-[#677383] focus:border-[#2b83f5] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#eef2f7]/60 disabled:opacity-60"
            />
          </div>

          <button
            type="submit"
            disabled={verifying || !selectedParticipantId || !identityCode.trim()}
            className="inline-flex h-12 w-full items-center justify-center gap-2 self-end rounded-xl bg-[#2b83f5] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1b6cd8] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
          >
            {verifying ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              {verifying ? 'Memverifikasi...' : `Verifikasi ${campus.identityLabel}`}
            </span>
          </button>

          {verifyError && (
            <p
              role="alert"
              className="text-sm font-medium text-[#d02b31] sm:col-span-2 xl:col-span-1"
            >
              {verifyError}
            </p>
          )}

          {verifiedSubmission && (
            <div
              role="status"
              className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2.5 rounded-xl border border-[#009342]/30 bg-[#d0fae5]/45 p-3 text-sm sm:col-span-2 xl:col-span-1"
            >
              <CheckCircle2
                className="h-5 w-5 shrink-0 text-[#009342]"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="break-words font-semibold text-[#0f182b]">
                  {verifiedSubmission.fullName}
                </p>
                <p className="text-xs text-[#677383]">
                  Terverifikasi · {verifiedSubmission.className} ({campus.shortName})
                </p>
              </div>
            </div>
          )}
        </form>
      </div>

      {/* Card 2: Alamat URL Tugas (Dinamis per Kampus) */}
      <div
        ref={card2Ref}
        className={`card-premium min-w-0 scroll-mt-24 p-5 sm:p-6 ${
          !verifiedSubmission ? 'hidden opacity-60 xl:block' : ''
        }`}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-[#0f182b]">
            2. Alamat URL tugas ({campus.shortName})
          </h2>
          {verifiedSubmission && (
            <span className="font-mono text-xs font-semibold text-[#2b83f5] tabular-nums">
              {verifiedFilledCount}/{campus.taskItems.length} terkumpul
            </span>
          )}
        </div>

        {verifiedSubmission ? (
          <form onSubmit={handleSaveTasks} className="space-y-4">
            {campus.taskItems.map((item) => {
              const currentCell = getTaskCellForSubmission(
                verifiedSubmission,
                item.key,
              );
              const urlVal = urlMap[item.key] || '';
              const urlInvalid = !isValidTaskUrlInput(urlVal);

              return (
                <div
                  key={item.key}
                  className={`space-y-2 ${
                    item.prominent
                      ? 'rounded-xl border border-[#2b83f5]/35 bg-[#e6effc]/45 p-4'
                      : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <label
                      htmlFor={`url-${item.key}`}
                      className={`text-sm font-medium ${
                        item.prominent
                          ? 'text-base font-bold text-[#2b83f5]'
                          : 'text-[#0f182b]'
                      }`}
                    >
                      {item.shortLabel}
                      <span
                        className={`ml-1.5 ${
                          item.prominent
                            ? 'font-semibold text-[#0f182b]'
                            : 'font-normal text-[#677383]'
                        }`}
                      >
                        — {item.label}
                      </span>
                    </label>

                    {item.prominent && (
                      <span className="rounded-md border border-[#2b83f5]/30 bg-white px-2 py-0.5 text-[11px] font-semibold text-[#033877]">
                        Utama
                      </span>
                    )}

                    {currentCell.url.trim() !== '' && (
                      <StatusBadge kind={currentCell.status} />
                    )}
                  </div>

                  {currentCell.note && (
                    <div className="rounded-lg border border-[#dee6ed] bg-[#eef2f7]/60 p-2.5 text-xs text-[#334155]">
                      <span className="font-semibold text-[#0f182b]">
                        Catatan dosen:
                      </span>
                      <RichTextContent
                        content={currentCell.note}
                        compact
                        className="mt-1 text-xs leading-relaxed text-[#0f182b]"
                      />
                    </div>
                  )}

                  <input
                    id={`url-${item.key}`}
                    type="url"
                    autoCapitalize="none"
                    autoCorrect="off"
                    placeholder="https://..."
                    maxLength={500}
                    value={urlVal}
                    onChange={(e) => {
                      const val = e.target.value;
                      setUrlMap((prev) => ({ ...prev, [item.key]: val }));
                      setSaveNotice(null);
                    }}
                    className={`h-12 w-full rounded-xl border px-3 text-sm text-[#0f182b] placeholder:text-[#677383] focus:border-[#2b83f5] focus:outline-none ${
                      item.prominent
                        ? 'border-[#2b83f5]/45 bg-white font-medium'
                        : 'border-[#dee6ed] bg-white'
                    }`}
                  />

                  {urlInvalid && (
                    <p className="text-xs font-medium text-[#d02b31]">
                      URL harus diawali http:// atau https://
                    </p>
                  )}
                </div>
              );
            })}

            {saveNotice && (
              <div
                role="status"
                className={`rounded-xl border px-4 py-3 text-sm font-medium ${
                  saveNotice.type === 'success'
                    ? 'border-[#009342]/30 bg-[#d0fae5]/60 text-[#007956]'
                    : 'border-[#d02b31]/30 bg-[#ffe4e6]/70 text-[#c20039]'
                }`}
              >
                {saveNotice.text}
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#2b83f5] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#1b6cd8] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              <span>{saving ? 'Menyimpan...' : 'Simpan Tugas'}</span>
            </button>

            <p className="text-xs text-[#677383]">
              Boleh diisi bertahap — tautan lama akan dimuat otomatis saat Anda
              verifikasi kembali menggunakan {campus.identityLabel}.
            </p>
          </form>
        ) : (
          <p className="text-sm text-[#677383]">
            Verifikasi {campus.identityLabel} terlebih dahulu pada kartu sebelah kiri untuk membuka
            form pengumpulan URL tugas {campus.shortName}.
          </p>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 2. TAB REGISTRASI PESERTA / TARUNA PER KAMPUS
// ============================================================================
export function PortalRegistrasiTab({
  campus,
  classes,
  onRegistered,
}: {
  campus: PortalCampus;
  classes: PortalClass[];
  onRegistered: (classId: string, participantId: string) => Promise<void>;
}) {
  const [selectedClassId, setSelectedClassId] = useState('');
  const [fullName, setFullName] = useState('');
  const [identityCode, setIdentityCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    setSelectedClassId('');
    setFullName('');
    setIdentityCode('');
    setFeedback(null);
  }, [campus.id]);

  const groupedClasses = useMemo(() => groupPortalClasses(classes), [classes]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const chosenClass = classes.find((c) => c.id === selectedClassId);
    if (!chosenClass) {
      setFeedback({ type: 'error', text: 'Pilih kelas terlebih dahulu.' });
      return;
    }
    if (fullName.trim().length < 3) {
      setFeedback({ type: 'error', text: 'Nama lengkap minimal 3 karakter.' });
      return;
    }
    if (identityCode.trim().length < 4) {
      setFeedback({
        type: 'error',
        text: `${campus.identityLabel} minimal 4 karakter.`,
      });
      return;
    }

    setSubmitting(true);
    setFeedback(null);

    try {
      const created = await registerPortalParticipant({
        campusId: campus.id,
        classId: chosenClass.id,
        className: chosenClass.name,
        fullName,
        nit: identityCode,
        identityLabel: campus.identityLabel,
      });

      setFullName('');
      setIdentityCode('');
      setFeedback({
        type: 'success',
        text: `${created.fullName} (${created.className} · ${campus.shortName}) berhasil didaftarkan. Mengarahkan ke Form Submit...`,
      });
      await onRegistered(chosenClass.id, created.participantId);
    } catch (error) {
      setFeedback({
        type: 'error',
        text:
          error instanceof Error ? error.message : 'Gagal mendaftarkan peserta.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card-premium max-w-3xl p-5 sm:p-6">
      <div className="mb-6 flex items-center gap-2.5">
        <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#e6effc] text-[#2b83f5]">
          <UserPlus className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-[#0f182b]">
            Registrasi {campus.participantLabel} · {campus.shortName}
          </h2>
          <p className="text-xs text-[#677383]">
            Daftarkan kelas, nama lengkap, dan {campus.identityLabel} agar dapat mengumpulkan URL tugas {campus.shortName}.
          </p>
        </div>
      </div>

      <form onSubmit={handleRegister} className="space-y-6">
        <div className="space-y-3">
          <label className="block text-sm font-medium text-[#0f182b]">
            Pilih Kelas ({campus.shortName})
          </label>

          {groupedClasses.length === 0 ? (
            <div className="rounded-xl border border-[#dee6ed] bg-[#eef2f7]/60 p-4 text-sm text-[#677383]">
              Belum ada kelas tersedia untuk {campus.shortName}. Masuk ke{' '}
              <span className="font-semibold text-[#0f182b]">Admin Panel</span>{' '}
              untuk menambahkan daftar kelas kampus ini.
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2">
              {groupedClasses.map((group) => (
                <div
                  key={group.key}
                  className={`space-y-2 ${
                    group.key === 'other' ? 'sm:col-span-2' : ''
                  }`}
                >
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#677383]">
                    {group.label}
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    {group.classes.map((cls) => {
                      const active = selectedClassId === cls.id;
                      return (
                        <button
                          key={cls.id}
                          type="button"
                          onClick={() => {
                            setSelectedClassId(cls.id);
                            setFeedback(null);
                          }}
                          className={`relative flex h-10 w-full items-center justify-center rounded-xl border px-3 text-sm font-semibold transition-colors ${
                            active
                              ? 'border-[#2b83f5] bg-[#2b83f5] text-white shadow-xs'
                              : 'border-[#dee6ed] bg-white text-[#0f182b] hover:border-[#2b83f5]/60 hover:bg-[#e6effc]/40'
                          }`}
                        >
                          <span>{cls.name}</span>
                          {active && (
                            <span
                              className="absolute right-2 top-2 h-2 w-2 rounded-full bg-white"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="reg-fullname"
            className="block text-sm font-medium text-[#0f182b]"
          >
            Nama Lengkap {campus.participantLabel}
          </label>
          <input
            id="reg-fullname"
            type="text"
            value={fullName}
            maxLength={140}
            onChange={(e) => {
              setFullName(e.target.value);
              setFeedback(null);
            }}
            placeholder={`Nama lengkap sesuai data ${campus.participantLabel.toLowerCase()}`}
            className="h-11 w-full rounded-xl border border-[#dee6ed] bg-white px-3.5 text-sm text-[#0f182b] placeholder:text-[#677383] focus:border-[#2b83f5] focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="reg-nit"
            className="block text-sm font-medium text-[#0f182b]"
          >
            {campus.identityLabel}
          </label>
          <input
            id="reg-nit"
            type="text"
            maxLength={50}
            value={identityCode}
            onChange={(e) => {
              setIdentityCode(e.target.value);
              setFeedback(null);
            }}
            placeholder={campus.identityHint}
            className="h-11 w-full rounded-xl border border-[#dee6ed] bg-white px-3.5 font-mono text-sm text-[#0f182b] placeholder:text-[#677383] focus:border-[#2b83f5] focus:outline-none"
          />
        </div>

        {feedback && (
          <div
            role="status"
            className={`rounded-xl border px-4 py-3 text-sm font-medium ${
              feedback.type === 'success'
                ? 'border-[#009342]/30 bg-[#d0fae5]/60 text-[#007956]'
                : 'border-[#d02b31]/30 bg-[#ffe4e6]/70 text-[#c20039]'
            }`}
          >
            {feedback.text}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting || classes.length === 0}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#2b83f5] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#1b6cd8] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto whitespace-nowrap"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{submitting ? 'Menyimpan...' : 'Simpan Registrasi'}</span>
        </button>

        <p className="text-xs text-[#677383]">
          Setelah tersimpan, data Anda khusus tersedia di Portal {campus.shortName} (tab Form Submit,
          Data, dan Summary).
        </p>
      </form>
    </div>
  );
}

// ============================================================================
// 3. TAB DATA TABEL EXPANDABLE (CAMPUS-SCOPED & DYNAMIC TASKS)
// ============================================================================
export function PortalDataTab({
  campus,
  classes,
  submissions,
  loading,
}: {
  campus: PortalCampus;
  classes: PortalClass[];
  submissions: PortalSubmission[];
  loading: boolean;
}) {
  const [searchName, setSearchName] = useState('');
  const [classFilter, setClassFilter] = useState('all');
  const [taskFilter, setTaskFilter] = useState<'all' | TaskKey>('all');
  const [statusFilters, setStatusFilters] = useState<string[]>([]);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());
  const [page, setPage] = useState(1);

  useEffect(() => {
    setSearchName('');
    setClassFilter('all');
    setTaskFilter('all');
    setStatusFilters([]);
    setExpandedIds(new Set());
    setPage(1);
  }, [campus.id]);

  const statusFilterOptions = useMemo(
    () => [
      ...TASK_STATUS_OPTIONS.map((o) => ({ value: o.value, label: o.label })),
      {
        value: 'complete',
        label: `Lengkap (${campus.taskItems.length}/${campus.taskItems.length})`,
      },
      { value: 'incomplete', label: 'Belum lengkap' },
    ],
    [campus.taskItems.length],
  );

  const getStatusFilterLabel = (val: string) =>
    statusFilterOptions.find((o) => o.value === val)?.label || val;

  const availableClasses = useMemo(() => {
    if (classes.length > 0) return classes;
    const map = new Map<string, PortalClass>();
    submissions.forEach((s, idx) => {
      if (!map.has(s.classId)) {
        map.set(s.classId, {
          id: s.classId,
          campusId: campus.id,
          name: s.className,
          sortOrder: idx,
        });
      }
    });
    return Array.from(map.values());
  }, [classes, submissions, campus.id]);

  const filteredSubmissions = useMemo(() => {
    const q = searchName.trim().toLocaleLowerCase('id');
    return submissions.filter((row) => {
      if (row.campusId !== campus.id) return false;
      if (q && !row.fullName.toLocaleLowerCase('id').includes(q)) return false;
      if (classFilter !== 'all' && row.classId !== classFilter) return false;

      const filledForCampus = computeSubmissionFilledCountForTasks(
        row,
        campus.taskItems,
      );

      if (statusFilters.length > 0) {
        const matched = statusFilters.some((st) => {
          if (st === 'complete') {
            return filledForCampus === campus.taskItems.length;
          }
          if (st === 'incomplete') {
            return filledForCampus < campus.taskItems.length;
          }
          if (taskFilter === 'all') {
            return campus.taskItems.some((item) => {
              const cell = getTaskCellForSubmission(row, item.key);
              return cell.status === st;
            });
          }
          const targetCell = getTaskCellForSubmission(row, taskFilter);
          return targetCell.status === st;
        });
        if (!matched) return false;
      }

      return true;
    });
  }, [
    submissions,
    campus.id,
    campus.taskItems,
    searchName,
    classFilter,
    taskFilter,
    statusFilters,
  ]);

  useEffect(() => {
    setPage(1);
  }, [searchName, classFilter, taskFilter, statusFilters]);

  const pageSize = 20;
  const totalPages = Math.max(1, Math.ceil(filteredSubmissions.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageItems = filteredSubmissions.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const hasActiveFilter =
    searchName.trim() !== '' ||
    classFilter !== 'all' ||
    taskFilter !== 'all' ||
    statusFilters.length > 0;

  return (
    <div className="card-premium p-5 sm:p-6">
      <div className="space-y-4 pb-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <FileSpreadsheet
              className="h-5 w-5 text-[#2b83f5]"
              aria-hidden="true"
            />
            <h2 className="text-base font-semibold text-[#0f182b]">
              Data pengumpulan tugas · {campus.shortName}
            </h2>
          </div>
          <span className="inline-flex w-fit items-center rounded-md bg-[#eef2f7] px-2.5 py-1 font-mono text-xs font-semibold text-[#0f182b] tabular-nums">
            {filteredSubmissions.length} {campus.participantLabel.toLowerCase()}
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#677383]"
              aria-hidden="true"
            />
            <input
              type="text"
              placeholder={`Cari nama ${campus.participantLabel.toLowerCase()}...`}
              value={searchName}
              onChange={(e) => setSearchName(e.target.value)}
              aria-label={`Cari nama ${campus.participantLabel.toLowerCase()}`}
              className="h-10 w-full rounded-xl border border-[#dee6ed] bg-white pl-9 pr-3 text-sm text-[#0f182b] placeholder:text-[#677383] focus:border-[#2b83f5] focus:outline-none"
            />
          </div>

          <ClassGroupedSelect
            classes={availableClasses}
            value={classFilter}
            onValueChange={setClassFilter}
            allOption={{ value: 'all', label: 'Semua kelas' }}
            buttonClassName="h-10"
          />

          <select
            aria-label="Filter tugas"
            value={taskFilter}
            onChange={(e) => setTaskFilter(e.target.value)}
            className="h-10 w-full rounded-xl border border-[#dee6ed] bg-white px-3 text-sm text-[#0f182b] focus:border-[#2b83f5] focus:outline-none"
          >
            <option value="all">Semua tugas</option>
            {campus.taskItems.map((item) => (
              <option key={item.key} value={item.key}>
                {item.shortLabel}
              </option>
            ))}
          </select>

          <StatusMultiFilter
            options={statusFilterOptions}
            selected={statusFilters}
            onChange={setStatusFilters}
          />
        </div>

        {hasActiveFilter && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#677383]">
            <span>
              {statusFilters.length > 0
                ? `Menampilkan ${campus.participantLabel.toLowerCase()} dengan ${
                    taskFilter === 'all'
                      ? 'minimal satu tugas'
                      : `kolom ${
                          campus.taskItems.find((t) => t.key === taskFilter)
                            ?.shortLabel || 'tugas'
                        }`
                  } berstatus ${statusFilters.map(getStatusFilterLabel).join(' / ')}.`
                : 'Filter aktif diterapkan.'}
            </span>
            <button
              type="button"
              onClick={() => {
                setSearchName('');
                setClassFilter('all');
                setTaskFilter('all');
                setStatusFilters([]);
              }}
              className="font-semibold text-[#2b83f5] hover:underline"
            >
              Bersihkan filter
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="space-y-2 py-4">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-12 animate-pulse rounded-xl bg-[#eef2f7]"
            />
          ))}
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border border-[#dee6ed]">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#dee6ed] bg-[#fafcfe] text-xs font-semibold text-[#677383]">
                  <th className="w-12 px-4 py-3">No</th>
                  <th className="min-w-[180px] px-4 py-3">
                    Nama {campus.participantLabel}
                  </th>
                  <th className="px-4 py-3">Kelas</th>
                  <th className="min-w-[170px] px-4 py-3">
                    Detail Tugas &amp; Evaluasi
                  </th>
                  <th className="px-4 py-3">Terkumpul</th>
                  <th className="px-4 py-3 text-right">Skor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#dee6ed]">
                {pageItems.map((row, idx) => {
                  const filledForCampus = computeSubmissionFilledCountForTasks(
                    row,
                    campus.taskItems,
                  );
                  const scorePct = computeSubmissionScorePercentForTasks(
                    row,
                    campus.taskItems,
                  );
                  const isOpen = expandedIds.has(row.participantId);

                  return (
                    <Fragment key={row.participantId}>
                      <tr
                        onClick={() => toggleExpanded(row.participantId)}
                        className="cursor-pointer transition-colors hover:bg-[#fafcfe]"
                      >
                        <td className="px-4 py-3 font-mono text-xs text-[#677383] tabular-nums">
                          {(safePage - 1) * pageSize + idx + 1}
                        </td>
                        <td className="px-4 py-3 font-medium text-[#0f182b]">
                          {row.fullName}
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex rounded-md border border-[#dee6ed] bg-white px-2 py-0.5 text-xs font-medium text-[#0f182b]">
                            {row.className}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleExpanded(row.participantId);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#2b83f5] transition-colors hover:bg-[#e6effc] whitespace-nowrap"
                          >
                            <span>{isOpen ? 'Tutup detail' : 'Lihat detail'}</span>
                            <ChevronDown
                              className={`h-4 w-4 transition-transform duration-150 ${
                                isOpen ? 'rotate-180' : ''
                              }`}
                              aria-hidden="true"
                            />
                          </button>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-medium text-[#0f182b] tabular-nums">
                          {filledForCampus}/{campus.taskItems.length}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <span
                            className={`inline-flex rounded-md px-2.5 py-0.5 font-mono text-xs font-bold tabular-nums ${getScoreBadgeClasses(
                              scorePct,
                            )}`}
                          >
                            {scorePct}%
                          </span>
                        </td>
                      </tr>

                      {isOpen && (
                        <tr className="bg-[#eef2f7]/45">
                          <td colSpan={6} className="p-3 sm:p-4">
                            <div className="overflow-x-auto rounded-xl border border-[#dee6ed] bg-white">
                              <table className="w-full border-collapse text-left text-xs">
                                <thead>
                                  <tr className="border-b border-[#dee6ed]">
                                    {campus.taskItems.map((item) => (
                                      <th
                                        key={item.key}
                                        className={`min-w-[175px] px-3.5 py-2.5 font-semibold ${
                                          item.prominent
                                            ? 'bg-[#e6effc]/70 font-bold text-[#2b83f5]'
                                            : 'bg-[#fafcfe] text-[#0f182b]'
                                        }`}
                                      >
                                        {item.shortLabel}
                                      </th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody>
                                  <tr>
                                    {campus.taskItems.map((item) => {
                                      const cell = getTaskCellForSubmission(
                                        row,
                                        item.key,
                                      );
                                      const hasUrl = cell.url.trim() !== '';
                                      const matchedFilter =
                                        statusFilters.length > 0 &&
                                        (taskFilter === 'all' ||
                                          taskFilter === item.key) &&
                                        statusFilters.includes(cell.status);

                                      return (
                                        <td
                                          key={item.key}
                                          className={`align-top px-3.5 py-3 ${
                                            item.prominent ? 'bg-[#e6effc]/25' : ''
                                          } ${
                                            matchedFilter
                                              ? 'ring-2 ring-inset ring-[#2b83f5]/50'
                                              : ''
                                          }`}
                                        >
                                          {hasUrl ? (
                                            <div className="space-y-2">
                                              <a
                                                href={cell.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                onClick={(e) =>
                                                  e.stopPropagation()
                                                }
                                                className="inline-flex items-center gap-1 text-xs font-semibold text-[#2b83f5] underline-offset-4 hover:underline"
                                              >
                                                <span>Buka URL</span>
                                                <ExternalLink
                                                  className="h-3.5 w-3.5"
                                                  aria-hidden="true"
                                                />
                                              </a>
                                              <div>
                                                <StatusBadge kind={cell.status} />
                                              </div>
                                              {cell.note && (
                                                <RichTextContent
                                                  content={cell.note}
                                                  compact
                                                  className="max-w-[220px] text-[11px] leading-relaxed text-[#334155]"
                                                />
                                              )}
                                            </div>
                                          ) : (
                                            <StatusBadge kind="belum" />
                                          )}
                                        </td>
                                      );
                                    })}
                                  </tr>
                                </tbody>
                              </table>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}

                {filteredSubmissions.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-10 text-center text-sm text-[#677383]"
                    >
                      Belum ada data pengumpulan untuk {campus.shortName} pada filter ini.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {filteredSubmissions.length > 0 && (
            <div className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row">
              <p className="text-xs text-[#677383] tabular-nums">
                Menampilkan {(safePage - 1) * pageSize + 1}–
                {Math.min(safePage * pageSize, filteredSubmissions.length)} dari{' '}
                {filteredSubmissions.length} {campus.participantLabel.toLowerCase()}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex h-9 items-center gap-1 rounded-xl border border-[#dee6ed] bg-white px-3 text-xs font-semibold text-[#0f182b] transition-colors hover:bg-[#eef2f7] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Sebelumnya</span>
                </button>
                <span className="px-2 font-mono text-xs font-semibold text-[#0f182b] tabular-nums">
                  {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex h-9 items-center gap-1 rounded-xl border border-[#dee6ed] bg-white px-3 text-xs font-semibold text-[#0f182b] transition-colors hover:bg-[#eef2f7] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
                >
                  <span>Berikutnya</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ============================================================================
// 4. TAB SUMMARY PROGRES (CAMPUS-SCOPED & DYNAMIC TASKS)
// ============================================================================
export function PortalSummaryTab({
  campus,
  submissions,
}: {
  campus: PortalCampus;
  submissions: PortalSubmission[];
}) {
  const scopedSubmissions = useMemo(
    () => submissions.filter((s) => s.campusId === campus.id),
    [submissions, campus.id],
  );

  const totalParticipants = scopedSubmissions.length;
  const submittersCount = scopedSubmissions.filter(
    (s) => computeSubmissionFilledCountForTasks(s, campus.taskItems) > 0,
  ).length;
  const totalTasksSubmitted = scopedSubmissions.reduce(
    (sum, s) => sum + computeSubmissionFilledCountForTasks(s, campus.taskItems),
    0,
  );
  const averageScore =
    totalParticipants === 0
      ? 0
      : Math.round(
          scopedSubmissions.reduce(
            (sum, s) =>
              sum + computeSubmissionScorePercentForTasks(s, campus.taskItems),
            0,
          ) / totalParticipants,
        );

  const perClass = useMemo(() => {
    const map = new Map<string, PortalSubmission[]>();
    scopedSubmissions.forEach((s) => {
      const list = map.get(s.className) || [];
      list.push(s);
      map.set(s.className, list);
    });

    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b, 'id', { numeric: true }))
      .map(([name, list]) => {
        const submitters = list.filter(
          (item) =>
            computeSubmissionFilledCountForTasks(item, campus.taskItems) > 0,
        ).length;
        const avg = Math.round(
          list.reduce(
            (sum, item) =>
              sum +
              computeSubmissionScorePercentForTasks(item, campus.taskItems),
            0,
          ) / list.length,
        );
        return {
          name,
          total: list.length,
          submitters,
          avg,
        };
      });
  }, [scopedSubmissions, campus.taskItems]);

  const perTask = useMemo(
    () =>
      campus.taskItems.map((item) => {
        const count = scopedSubmissions.filter(
          (s) => (s.studentUrls[item.key] || '').trim() !== '',
        ).length;
        const pct =
          totalParticipants === 0
            ? 0
            : Math.round((count / totalParticipants) * 100);
        return {
          ...item,
          count,
          pct,
        };
      }),
    [scopedSubmissions, campus.taskItems, totalParticipants],
  );

  const kpis = [
    {
      label: `Total ${campus.participantLabel.toLowerCase()}`,
      value: totalParticipants,
      icon: GraduationCap,
    },
    {
      label: 'Sudah mengumpulkan',
      value: submittersCount,
      icon: CheckCircle2,
    },
    {
      label: 'Total tugas masuk',
      value: totalTasksSubmitted,
      icon: Users,
    },
    {
      label: 'Rata-rata skor',
      value: `${averageScore}%`,
      icon: BarChart3,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top 4 KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="card-premium p-4 sm:p-5">
              <div className="flex items-center gap-2.5">
                <div className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#e6effc] text-[#2b83f5]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#677383]">
                  {kpi.label}
                </span>
              </div>
              <div className="mt-2.5 text-center font-mono text-2xl font-bold tracking-tight text-[#0f182b] tabular-nums sm:text-3xl">
                {kpi.value}
              </div>
            </div>
          );
        })}
      </div>

      {/* 2 Progress Panels */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-premium p-5 sm:p-6">
          <h3 className="mb-5 text-base font-semibold text-[#0f182b]">
            Progres per kelas ({campus.shortName})
          </h3>

          {perClass.length === 0 ? (
            <p className="text-sm text-[#677383]">
              Belum ada peserta terdaftar untuk {campus.shortName}.
            </p>
          ) : (
            <div className="space-y-5">
              {perClass.map((cls) => (
                <div key={cls.name} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-[#0f182b]">
                      {cls.name}
                    </span>
                    <span className="font-mono text-xs text-[#677383] tabular-nums">
                      {cls.submitters}/{cls.total} · rata-rata {cls.avg}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#eef2f7]">
                    <div
                      className="h-full rounded-full bg-[#2b83f5] transition-all duration-200"
                      style={{ width: `${cls.avg}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card-premium p-5 sm:p-6">
          <h3 className="mb-5 text-base font-semibold text-[#0f182b]">
            Progres per jenis tugas ({campus.shortName})
          </h3>

          <div className="space-y-5">
            {perTask.map((task) => (
              <div key={task.key} className="space-y-2">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span
                    className={`truncate ${
                      task.prominent
                        ? 'font-bold text-[#2b83f5]'
                        : 'font-medium text-[#0f182b]'
                    }`}
                  >
                    {task.shortLabel}. {task.label}
                  </span>
                  <span className="whitespace-nowrap font-mono text-xs text-[#677383] tabular-nums shrink-0">
                    {task.count} · {task.pct}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#eef2f7]">
                  <div
                    className={`h-full rounded-full transition-all duration-200 ${
                      task.prominent ? 'bg-[#2b83f5]' : 'bg-[#033877]'
                    }`}
                    style={{ width: `${task.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
