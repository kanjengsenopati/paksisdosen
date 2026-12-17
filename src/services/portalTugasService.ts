import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { LMS_COURSES } from '../data/teachingData';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { clampRichField } from '../utils/richText';
import {
  BootstrapProgress,
  PRIMARY_ADMIN_EMAIL,
  saveLMSCourseToCloud,
} from './firestoreContent';

export type TaskKey = string;
export type TaskReviewStatus = 'belum' | 'menunggu' | 'revisi' | 'selesai';

export interface PortalTaskDefinition {
  key: string;
  shortLabel: string;
  label: string;
  prominent: boolean;
}

export interface PortalCampus {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  subtitle: string;
  heroTitle: string;
  heroDescription: string;
  participantLabel: string;
  identityLabel: string;
  identityHint: string;
  taskItems: PortalTaskDefinition[];
  sortOrder: number;
}

export const PORTAL_TASK_ITEMS: PortalTaskDefinition[] = [
  {
    key: 'angkutan_laut',
    shortLabel: 'Tugas 1',
    label: 'Aplikasi Bisnis Angkutan Laut',
    prominent: false,
  },
  {
    key: 'manajemen_pelayaran',
    shortLabel: 'Tugas 2',
    label: 'Aplikasi Manajemen Perusahaan Pelayaran',
    prominent: false,
  },
  {
    key: 'uts',
    shortLabel: 'UTS',
    label: 'Ujian Tengah Semester',
    prominent: true,
  },
  {
    key: 'muatan_kapal',
    shortLabel: 'Tugas 3',
    label: 'Aplikasi Muatan Kapal dan Penumpang',
    prominent: false,
  },
  {
    key: 'terminal_peti_kemas',
    shortLabel: 'Tugas 4',
    label: 'Aplikasi Operasional Terminal Peti Kemas',
    prominent: false,
  },
  {
    key: 'uas',
    shortLabel: 'UAS',
    label: 'Ujian Akhir Semester',
    prominent: true,
  },
];

export const USM_DEFAULT_TASK_ITEMS: PortalTaskDefinition[] = [
  {
    key: 'spec_vibe',
    shortLabel: 'Tugas 1',
    label: 'Spesifikasi Sistem & Prototipe Vibe Coding',
    prominent: false,
  },
  {
    key: 'ai_agent_workflow',
    shortLabel: 'Tugas 2',
    label: 'AI Agent & Integrasi Tool Calling',
    prominent: false,
  },
  {
    key: 'uts_sipkol',
    shortLabel: 'Evaluasi Tengah',
    label: 'Uji Kompetensi Tengah Program SIPKOL',
    prominent: true,
  },
  {
    key: 'fullstack_deploy',
    shortLabel: 'Tugas 3',
    label: 'Aplikasi Full-Stack & Database Cloud',
    prominent: false,
  },
  {
    key: 'uas_capstone',
    shortLabel: 'Proyek Akhir',
    label: 'Capstone Project & Deployment Produksi',
    prominent: true,
  },
];

export const DEFAULT_PORTAL_CAMPUSES: PortalCampus[] = [
  {
    id: 'pip',
    slug: 'pip',
    name: 'Kampus PIP Semarang',
    shortName: 'PIP Semarang',
    subtitle: 'Politeknik Ilmu Pelayaran Semarang · KALK-01 & KALK-03',
    heroTitle: 'Pelajari modul kelas,\nkumpulkan tugas & pantau progres.',
    heroDescription:
      'Akses materi perkuliahan PIP Semarang dan studi kasus aplikasi maritim secara mandiri, lalu kumpulkan tautan URL tugas serta ujian melalui verifikasi NIT.',
    participantLabel: 'Taruna',
    identityLabel: 'NIT',
    identityHint: 'Contoh: 6225113301',
    taskItems: PORTAL_TASK_ITEMS,
    sortOrder: 1,
  },
  {
    id: 'usm',
    slug: 'usm',
    name: 'Universitas Semarang (USM)',
    shortName: 'SIPKOL USM',
    subtitle: 'Universitas Semarang · Program Khusus Vibe Coding & AI',
    heroTitle: 'Pelajari modul SIPKOL,\nkumpulkan proyek & pantau progres.',
    heroDescription:
      'Akses modul Vibe Coding, AI Agent, Full-Stack & Business Intelligence untuk peserta Universitas Semarang, lalu kumpulkan tautan proyek aplikasi melalui verifikasi NIM.',
    participantLabel: 'Peserta',
    identityLabel: 'NIM',
    identityHint: 'Contoh: G.211.22.0045',
    taskItems: USM_DEFAULT_TASK_ITEMS,
    sortOrder: 2,
  },
];

export const TASK_STATUS_OPTIONS: {
  value: TaskReviewStatus;
  label: string;
}[] = [
  { value: 'selesai', label: 'Selesai' },
  { value: 'revisi', label: 'Revisi' },
  { value: 'menunggu', label: 'In Review' },
  { value: 'belum', label: 'Belum diisi' },
];

export interface PortalTaskCell {
  url: string;
  status: TaskReviewStatus;
  note: string;
}

export interface PortalAdminReviewEntry {
  status: TaskReviewStatus;
  note: string;
  reviewedUrl: string;
}

export type PortalSubmissionTasks = Record<string, PortalTaskCell>;

export interface PortalClass {
  id: string;
  campusId: string;
  name: string;
  sortOrder: number;
}

export interface PortalParticipant {
  id: string;
  campusId: string;
  fullName: string;
  classId: string;
  className: string;
  createdAtMs: number;
}

export interface PortalSubmission {
  id: string;
  campusId: string;
  participantId: string;
  fullName: string;
  classId: string;
  className: string;
  studentUrls: Record<string, string>;
  adminReviews: Record<string, PortalAdminReviewEntry>;
  tasks: PortalSubmissionTasks;
  filledCount: number;
  updatedAtMs: number;
}

export interface PortalDataset {
  campuses: PortalCampus[];
  classes: PortalClass[];
  participants: PortalParticipant[];
  submissions: PortalSubmission[];
}

export interface PortalClassGroup {
  key: 'kalk-01' | 'kalk-03' | 'other';
  label: string;
  classes: PortalClass[];
}

export const DEFAULT_PORTAL_CLASSES: PortalClass[] = [
  { id: 'k1a', campusId: 'pip', name: 'K1A', sortOrder: 1 },
  { id: 'k1b', campusId: 'pip', name: 'K1B', sortOrder: 2 },
  { id: 'k1c', campusId: 'pip', name: 'K1C', sortOrder: 3 },
  { id: 'k1d', campusId: 'pip', name: 'K1D', sortOrder: 4 },
  { id: 'k3a', campusId: 'pip', name: 'K3A', sortOrder: 5 },
  { id: 'k3b', campusId: 'pip', name: 'K3B', sortOrder: 6 },
  { id: 'k3c', campusId: 'pip', name: 'K3C', sortOrder: 7 },
  { id: 'k3d', campusId: 'pip', name: 'K3D', sortOrder: 8 },
  { id: 'sipkol-usm', campusId: 'usm', name: 'SIPKOL-USM', sortOrder: 9 },
  { id: 'usm-ti-pagi', campusId: 'usm', name: 'USM TI Pagi', sortOrder: 10 },
  { id: 'usm-si-sore', campusId: 'usm', name: 'USM SI Sore', sortOrder: 11 },
];

export function inferClassCampusId(classId: string, className: string): string {
  const upper = `${classId} ${className}`.toUpperCase();
  if (upper.includes('USM') || upper.includes('SIPKOL')) {
    return 'usm';
  }
  return 'pip';
}

function getClassGroupPriority(name: string): 1 | 3 | 9 {
  const normalized = name.trim().toUpperCase().replace(/\s+/g, '');
  if (/^K1[A-G]$/.test(normalized)) return 1;
  if (/^K3[A-F]$/.test(normalized)) return 3;
  return 9;
}

export function groupPortalClasses(classes: PortalClass[]): PortalClassGroup[] {
  const sorted = [...classes].sort(
    (a, b) =>
      getClassGroupPriority(a.name) - getClassGroupPriority(b.name) ||
      a.name.localeCompare(b.name, 'id', { numeric: true }),
  );

  const hasKalk = sorted.some((c) => getClassGroupPriority(c.name) !== 9);

  const groups: PortalClassGroup[] = [
    { key: 'kalk-01', label: 'KALK-01', classes: [] },
    { key: 'kalk-03', label: 'KALK-03', classes: [] },
    {
      key: 'other',
      label: hasKalk ? 'Lainnya' : 'Daftar Kelas',
      classes: [],
    },
  ];

  for (const cls of sorted) {
    const p = getClassGroupPriority(cls.name);
    if (p === 1) groups[0].classes.push(cls);
    else if (p === 3) groups[1].classes.push(cls);
    else groups[2].classes.push(cls);
  }

  return groups.filter((g) => g.classes.length > 0);
}

export function resolveCellEffectiveStatus(
  status: TaskReviewStatus | null | undefined,
  hasUrl: boolean,
): TaskReviewStatus {
  if (!hasUrl) return 'belum';
  if (status === 'selesai') return 'selesai';
  if (status === 'revisi') return 'revisi';
  return 'menunggu';
}

export function getTaskCellForSubmission(
  submission: Pick<PortalSubmission, 'studentUrls' | 'adminReviews' | 'tasks'>,
  taskKey: string,
): PortalTaskCell {
  const url = (submission.studentUrls[taskKey] || '').trim();
  const review = submission.adminReviews[taskKey];

  if (!url) {
    return {
      url: '',
      status: 'belum',
      note: review?.note || submission.tasks[taskKey]?.note || '',
    };
  }

  if (review) {
    const matchesReviewedUrl =
      !review.reviewedUrl || review.reviewedUrl.trim() === url;
    const status = matchesReviewedUrl
      ? resolveCellEffectiveStatus(review.status, true)
      : 'menunggu';
    return {
      url,
      status,
      note: review.note || '',
    };
  }

  const legacyCell = submission.tasks[taskKey];
  if (legacyCell && legacyCell.url.trim() === url) {
    return {
      url,
      status: resolveCellEffectiveStatus(legacyCell.status, true),
      note: legacyCell.note || '',
    };
  }

  return {
    url,
    status: 'menunggu',
    note: '',
  };
}

export function computeSubmissionFilledCountForTasks(
  submission: Pick<PortalSubmission, 'studentUrls'>,
  taskItems: PortalTaskDefinition[],
): number {
  if (taskItems.length === 0) return 0;
  return taskItems.filter(
    (item) => (submission.studentUrls[item.key] || '').trim() !== '',
  ).length;
}

export function computeSubmissionScorePercentForTasks(
  submission: Pick<PortalSubmission, 'studentUrls'>,
  taskItems: PortalTaskDefinition[],
): number {
  if (taskItems.length === 0) return 0;
  const filled = computeSubmissionFilledCountForTasks(submission, taskItems);
  return Math.round((filled / taskItems.length) * 100);
}

// Backward-compatible wrapper when checking default PIP task items
export function computeSubmissionFilledCount(tasks: PortalSubmissionTasks): number {
  return PORTAL_TASK_ITEMS.filter(
    (item) => (tasks[item.key]?.url || '').trim() !== '',
  ).length;
}

export function computeSubmissionScorePercent(tasks: PortalSubmissionTasks): number {
  const filled = computeSubmissionFilledCount(tasks);
  return Math.round((filled / PORTAL_TASK_ITEMS.length) * 100);
}

export function isValidTaskUrlInput(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  if (!/^https?:\/\/\S+\.\S+/i.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function clampString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

function sanitizeId(raw: string, prefix: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_\-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
  if (cleaned && /^[a-zA-Z0-9_\-]+$/.test(cleaned)) {
    return cleaned;
  }
  return `${prefix}-${Date.now().toString(36)}`;
}

export function sanitizeTaskKey(raw: string, fallbackIndex: number): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40);
  return cleaned || `tugas_${fallbackIndex + 1}`;
}

function toMillis(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (val && typeof val === 'object' && 'seconds' in val) {
    const sec = (val as { seconds?: number }).seconds;
    if (typeof sec === 'number') return sec * 1000;
  }
  return Date.now();
}

function normalizeTaskDefinitions(rawList: unknown): PortalTaskDefinition[] {
  if (!Array.isArray(rawList) || rawList.length === 0) {
    return [];
  }
  const seen = new Set<string>();
  const items: PortalTaskDefinition[] = [];

  rawList.slice(0, 12).forEach((rawItem, idx) => {
    const obj = (rawItem && typeof rawItem === 'object'
      ? rawItem
      : {}) as Partial<PortalTaskDefinition>;
    let key = sanitizeTaskKey(String(obj.key || obj.shortLabel || ''), idx);
    while (seen.has(key)) {
      key = `${key}_${idx + 1}`.slice(0, 40);
    }
    seen.add(key);

    items.push({
      key,
      shortLabel: clampString(String(obj.shortLabel || `Tugas ${idx + 1}`), 40),
      label: clampString(String(obj.label || `Tugas ${idx + 1}`), 160),
      prominent: Boolean(obj.prominent),
    });
  });

  return items;
}

function buildSubmissionFromRawDoc(
  docId: string,
  data: Record<string, unknown>,
  fallbackCampusId: string,
): PortalSubmission {
  const studentUrls: Record<string, string> = {};
  const adminReviews: Record<string, PortalAdminReviewEntry> = {};
  const tasks: PortalSubmissionTasks = {};

  // Parse modern studentUrls
  if (data.studentUrls && typeof data.studentUrls === 'object') {
    for (const [key, val] of Object.entries(
      data.studentUrls as Record<string, unknown>,
    )) {
      if (typeof val === 'string' && val.trim()) {
        studentUrls[key] = val.trim().slice(0, 500);
      }
    }
  }

  // Parse modern adminReviews
  if (data.adminReviews && typeof data.adminReviews === 'object') {
    for (const [key, val] of Object.entries(
      data.adminReviews as Record<string, unknown>,
    )) {
      if (val && typeof val === 'object') {
        const rev = val as Partial<PortalAdminReviewEntry>;
        adminReviews[key] = {
          status:
            rev.status === 'selesai' ||
            rev.status === 'revisi' ||
            rev.status === 'menunggu'
              ? rev.status
              : 'belum',
          note: typeof rev.note === 'string' ? rev.note.trim().slice(0, 1000) : '',
          reviewedUrl:
            typeof rev.reviewedUrl === 'string' ? rev.reviewedUrl.trim() : '',
        };
      }
    }
  }

  // Backward compatibility with legacy v1 `tasks` map
  if (data.tasks && typeof data.tasks === 'object') {
    for (const [key, rawCell] of Object.entries(
      data.tasks as Record<string, unknown>,
    )) {
      if (!rawCell || typeof rawCell !== 'object') continue;
      const cell = rawCell as Partial<PortalTaskCell>;
      const url = typeof cell.url === 'string' ? cell.url.trim().slice(0, 500) : '';
      const note =
        typeof cell.note === 'string' ? cell.note.trim().slice(0, 1000) : '';
      const status = resolveCellEffectiveStatus(cell.status, url !== '');

      if (url && !studentUrls[key]) {
        studentUrls[key] = url;
      }
      if (!adminReviews[key] && (url || note || status !== 'belum')) {
        adminReviews[key] = {
          status,
          note,
          reviewedUrl: url,
        };
      }
    }
  }

  const allKeys = new Set([
    ...Object.keys(studentUrls),
    ...Object.keys(adminReviews),
  ]);
  for (const key of allKeys) {
    tasks[key] = getTaskCellForSubmission(
      { studentUrls, adminReviews, tasks: {} },
      key,
    );
  }

  const classId = typeof data.classId === 'string' ? data.classId : '';
  const className = typeof data.className === 'string' ? data.className : '';
  const campusId =
    typeof data.campusId === 'string' && data.campusId.trim()
      ? data.campusId.trim().toLowerCase()
      : fallbackCampusId || inferClassCampusId(classId, className);

  const filledCount = Object.values(studentUrls).filter(
    (u) => u.trim() !== '',
  ).length;

  return {
    id: typeof data.id === 'string' ? data.id : docId,
    campusId,
    participantId:
      typeof data.participantId === 'string' ? data.participantId : docId,
    fullName: typeof data.fullName === 'string' ? data.fullName : '',
    classId,
    className,
    studentUrls,
    adminReviews,
    tasks,
    filledCount,
    updatedAtMs: toMillis(data.updatedAt),
  };
}

export async function hashParticipantNit(
  participantId: string,
  nit: string,
): Promise<string> {
  const normalizedNit = nit.trim().toLowerCase().replace(/\s+/g, '');
  const input = `portal_nit:${participantId}:${normalizedNit}`;
  const data = new TextEncoder().encode(input);
  const digest = await window.crypto.subtle.digest('SHA-256', data);
  const hex = Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return hex.slice(0, 40);
}

export async function loadPortalDataset(): Promise<PortalDataset> {
  try {
    const [campusesSnap, classesSnap, participantsSnap, submissionsSnap] =
      await Promise.all([
        getDocs(
          query(
            collection(db, 'portal_campuses'),
            orderBy('sortOrder', 'asc'),
            limit(20),
          ),
        ),
        getDocs(
          query(
            collection(db, 'portal_classes'),
            orderBy('sortOrder', 'asc'),
            limit(100),
          ),
        ),
        getDocs(
          query(
            collection(db, 'portal_participants'),
            orderBy('fullName', 'asc'),
            limit(500),
          ),
        ),
        getDocs(
          query(
            collection(db, 'portal_submissions'),
            orderBy('fullName', 'asc'),
            limit(500),
          ),
        ),
      ]);

    const cloudCampuses: PortalCampus[] = campusesSnap.docs.map((d) => {
      const data = d.data();
      const id = String(data.id || d.id).toLowerCase();
      const fallback =
        DEFAULT_PORTAL_CAMPUSES.find((c) => c.id === id) ||
        DEFAULT_PORTAL_CAMPUSES[0];
      const parsedTasks = normalizeTaskDefinitions(data.taskItems);
      return {
        id,
        slug: String(data.slug || id).toLowerCase(),
        name: String(data.name || fallback.name),
        shortName: String(data.shortName || fallback.shortName),
        subtitle: String(data.subtitle || fallback.subtitle),
        heroTitle: String(data.heroTitle || fallback.heroTitle),
        heroDescription: String(data.heroDescription || fallback.heroDescription),
        participantLabel: String(data.participantLabel || fallback.participantLabel),
        identityLabel: String(data.identityLabel || fallback.identityLabel),
        identityHint: String(data.identityHint || fallback.identityHint),
        taskItems: parsedTasks.length > 0 ? parsedTasks : fallback.taskItems,
        sortOrder:
          typeof data.sortOrder === 'number' ? data.sortOrder : fallback.sortOrder,
      };
    });

    // Ensure PIP and USM always exist cleanly even before first admin login
    const campusesMap = new Map<string, PortalCampus>();
    for (const def of DEFAULT_PORTAL_CAMPUSES) {
      campusesMap.set(def.id, def);
    }
    for (const cloud of cloudCampuses) {
      campusesMap.set(cloud.id, cloud);
    }
    const campuses = Array.from(campusesMap.values()).sort(
      (a, b) => a.sortOrder - b.sortOrder,
    );

    const classes: PortalClass[] = classesSnap.docs.map((d) => {
      const data = d.data();
      const id = String(data.id || d.id);
      const name = String(data.name || id);
      const campusId =
        typeof data.campusId === 'string' && data.campusId.trim()
          ? data.campusId.trim().toLowerCase()
          : inferClassCampusId(id, name);
      return {
        id,
        campusId,
        name,
        sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 0,
      };
    });

    const classCampusLookup = new Map<string, string>();
    for (const cls of classes) {
      classCampusLookup.set(cls.id, cls.campusId);
    }

    const participants: PortalParticipant[] = participantsSnap.docs.map((d) => {
      const data = d.data();
      const classId = String(data.classId || '');
      const className = String(data.className || '');
      const campusId =
        typeof data.campusId === 'string' && data.campusId.trim()
          ? data.campusId.trim().toLowerCase()
          : classCampusLookup.get(classId) ||
            inferClassCampusId(classId, className);
      return {
        id: String(data.id || d.id),
        campusId,
        fullName: String(data.fullName || ''),
        classId,
        className,
        createdAtMs: toMillis(data.createdAt),
      };
    });

    const submissions: PortalSubmission[] = submissionsSnap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      const classId = typeof data.classId === 'string' ? data.classId : '';
      const className = typeof data.className === 'string' ? data.className : '';
      const fallbackCampus =
        classCampusLookup.get(classId) || inferClassCampusId(classId, className);
      return buildSubmissionFromRawDoc(d.id, data, fallbackCampus);
    });

    return { campuses, classes, participants, submissions };
  } catch (error) {
    console.warn('Gagal memuat dataset portal tugas:', error);
    return {
      campuses: DEFAULT_PORTAL_CAMPUSES,
      classes: [],
      participants: [],
      submissions: [],
    };
  }
}

export async function registerPortalParticipant(input: {
  campusId: string;
  classId: string;
  className: string;
  fullName: string;
  nit: string;
  identityLabel?: string;
}): Promise<{ participantId: string; fullName: string; className: string }> {
  const idLabel = input.identityLabel || 'NIT';
  const cleanName = clampString(input.fullName, 140);
  const cleanNit = clampString(input.nit.replace(/\s+/g, ''), 50);
  const cleanCampusId = clampString(input.campusId.toLowerCase(), 64);

  if (!cleanCampusId) {
    throw new Error('Identitas kampus belum dipilih.');
  }
  if (cleanName.length < 3) {
    throw new Error('Nama lengkap minimal 3 karakter.');
  }
  if (cleanNit.length < 4) {
    throw new Error(`${idLabel} minimal 4 karakter.`);
  }

  const slugName = sanitizeId(cleanName, 'peserta').slice(0, 32);
  const participantId = `trn_${slugName}_${Date.now().toString(36)}`;
  const nitDigest = await hashParticipantNit(participantId, cleanNit);
  const verifId = `${participantId}__${nitDigest}`;

  const batch = writeBatch(db);

  batch.set(doc(db, 'portal_participants', participantId), {
    id: participantId,
    campusId: cleanCampusId,
    fullName: cleanName,
    classId: input.classId,
    className: clampString(input.className, 60),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(doc(db, 'portal_participant_nits', verifId), {
    id: verifId,
    participantId,
    createdAt: serverTimestamp(),
  });

  batch.set(doc(db, 'portal_submissions', participantId), {
    id: participantId,
    campusId: cleanCampusId,
    participantId,
    fullName: cleanName,
    classId: input.classId,
    className: clampString(input.className, 60),
    studentUrls: {},
    adminReviews: {},
    filledCount: 0,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    return {
      participantId,
      fullName: cleanName,
      className: input.className,
    };
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.CREATE,
      `portal_participants/${participantId}`,
    );
  }
}

export async function verifyParticipantNitAndLoadSubmission(
  participantId: string,
  nit: string,
): Promise<PortalSubmission | null> {
  const cleanNit = nit.trim().replace(/\s+/g, '');
  if (!participantId || !cleanNit) return null;

  const nitDigest = await hashParticipantNit(participantId, cleanNit);
  const verifId = `${participantId}__${nitDigest}`;

  try {
    const verifSnap = await getDoc(doc(db, 'portal_participant_nits', verifId));
    if (!verifSnap.exists()) {
      return null;
    }

    const subSnap = await getDoc(doc(db, 'portal_submissions', participantId));
    if (!subSnap.exists()) {
      const partSnap = await getDoc(doc(db, 'portal_participants', participantId));
      if (!partSnap.exists()) return null;
      const pData = partSnap.data();
      const classId = String(pData.classId || '');
      const className = String(pData.className || '');
      const campusId =
        typeof pData.campusId === 'string' && pData.campusId.trim()
          ? pData.campusId
          : inferClassCampusId(classId, className);
      return {
        id: participantId,
        campusId,
        participantId,
        fullName: String(pData.fullName || ''),
        classId,
        className,
        studentUrls: {},
        adminReviews: {},
        tasks: {},
        filledCount: 0,
        updatedAtMs: Date.now(),
      };
    }

    const data = subSnap.data() as Record<string, unknown>;
    return buildSubmissionFromRawDoc(subSnap.id, data, '');
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.GET,
      `portal_participant_nits/${verifId}`,
    );
  }
}

export async function saveParticipantTaskUrls(input: {
  participantId: string;
  nit: string;
  urlMap: Record<string, string>;
  campusTasks: PortalTaskDefinition[];
  identityLabel?: string;
}): Promise<{
  filled: number;
  total: number;
  updatedStudentUrls: Record<string, string>;
}> {
  const idLabel = input.identityLabel || 'NIT';
  const verified = await verifyParticipantNitAndLoadSubmission(
    input.participantId,
    input.nit,
  );
  if (!verified) {
    throw new Error(
      `Verifikasi ${idLabel} tidak valid. Silakan periksa kembali ${idLabel} Anda.`,
    );
  }

  const nextStudentUrls: Record<string, string> = { ...verified.studentUrls };

  for (const item of input.campusTasks) {
    const nextUrl = clampString(input.urlMap[item.key] || '', 500);
    if (!isValidTaskUrlInput(nextUrl)) {
      throw new Error(`URL ${item.shortLabel} harus diawali http:// atau https://`);
    }
    if (nextUrl) {
      nextStudentUrls[item.key] = nextUrl;
    } else {
      delete nextStudentUrls[item.key];
    }
  }

  const filled = input.campusTasks.filter(
    (t) => (nextStudentUrls[t.key] || '').trim() !== '',
  ).length;
  const path = `portal_submissions/${input.participantId}`;

  try {
    await updateDoc(doc(db, 'portal_submissions', input.participantId), {
      studentUrls: nextStudentUrls,
      filledCount: filled,
      updatedAt: serverTimestamp(),
    });
    return {
      filled,
      total: input.campusTasks.length,
      updatedStudentUrls: nextStudentUrls,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ============================================================================
// Admin Management Operations
// ============================================================================

export async function savePortalCampusToCloud(campus: PortalCampus): Promise<string> {
  const id = sanitizeId(campus.id, 'campus').toLowerCase();
  const path = `portal_campuses/${id}`;

  const cleanTasks = campus.taskItems
    .slice(0, 12)
    .map((item, idx) => ({
      key: sanitizeTaskKey(item.key || item.shortLabel, idx),
      shortLabel: clampString(item.shortLabel || `Tugas ${idx + 1}`, 40),
      label: clampString(item.label || `Tugas ${idx + 1}`, 160),
      prominent: Boolean(item.prominent),
    }));

  if (cleanTasks.length === 0) {
    throw new Error('Setiap kampus minimal harus memiliki 1 item tugas.');
  }

  try {
    await setDoc(doc(db, 'portal_campuses', id), {
      id,
      slug: id,
      name: clampString(campus.name, 120),
      shortName: clampString(campus.shortName, 60),
      subtitle: clampString(campus.subtitle, 220),
      heroTitle: clampString(campus.heroTitle, 200),
      heroDescription: clampRichField(campus.heroDescription, 3000),
      participantLabel: clampString(campus.participantLabel || 'Peserta', 60),
      identityLabel: clampString(campus.identityLabel || 'NIM', 40),
      identityHint: clampString(campus.identityHint || 'Masukkan nomor induk', 120),
      taskItems: cleanTasks,
      sortOrder: Math.max(0, Math.min(10000, Math.round(campus.sortOrder || 1))),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function savePortalClassToCloud(
  campusId: string,
  name: string,
  sortOrder: number,
  existingId?: string,
): Promise<string> {
  const cleanName = clampString(name, 60);
  const cleanCampusId = clampString(campusId.toLowerCase(), 64);
  if (!cleanName) {
    throw new Error('Nama kelas wajib diisi.');
  }
  if (!cleanCampusId) {
    throw new Error('Kampus pemilik kelas wajib dipilih.');
  }
  const id = existingId
    ? sanitizeId(existingId, 'cls')
    : sanitizeId(`${cleanCampusId}-${cleanName}`, 'cls');
  const path = `portal_classes/${id}`;

  try {
    await setDoc(doc(db, 'portal_classes', id), {
      id,
      campusId: cleanCampusId,
      name: cleanName,
      sortOrder: Math.max(0, Math.min(10000, Math.round(sortOrder))),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deletePortalClassFromCloud(classId: string): Promise<void> {
  const path = `portal_classes/${classId}`;
  try {
    await deleteDoc(doc(db, 'portal_classes', classId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function adminResetParticipantNit(
  participantId: string,
  newNit: string,
): Promise<void> {
  const cleanNit = clampString(newNit.replace(/\s+/g, ''), 50);
  if (cleanNit.length < 4) {
    throw new Error('Nomor identitas baru minimal 4 karakter.');
  }
  const nitDigest = await hashParticipantNit(participantId, cleanNit);
  const verifId = `${participantId}__${nitDigest}`;
  const path = `portal_participant_nits/${verifId}`;

  try {
    await setDoc(doc(db, 'portal_participant_nits', verifId), {
      id: verifId,
      participantId,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function adminDeleteParticipant(participantId: string): Promise<void> {
  try {
    await Promise.all([
      deleteDoc(doc(db, 'portal_participants', participantId)),
      deleteDoc(doc(db, 'portal_submissions', participantId)),
    ]);
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.DELETE,
      `portal_participants/${participantId}`,
    );
  }
}

export async function adminSaveTaskReview(
  submission: PortalSubmission,
  campusTasks: PortalTaskDefinition[],
  nextReviewsInput: Record<string, PortalAdminReviewEntry>,
): Promise<void> {
  const nextAdminReviews: Record<string, PortalAdminReviewEntry> = {
    ...submission.adminReviews,
  };

  for (const item of campusTasks) {
    const url = (submission.studentUrls[item.key] || '').trim();
    const draft = nextReviewsInput[item.key];
    if (!draft) continue;

    if (!url) {
      if (draft.note.trim()) {
        nextAdminReviews[item.key] = {
          status: 'belum',
          note: clampRichField(draft.note, 3000),
          reviewedUrl: '',
        };
      } else {
        delete nextAdminReviews[item.key];
      }
      continue;
    }

    nextAdminReviews[item.key] = {
      status: resolveCellEffectiveStatus(draft.status, true),
      note: clampRichField(draft.note || '', 3000),
      reviewedUrl: url,
    };
  }

  const filledCount = campusTasks.filter(
    (t) => (submission.studentUrls[t.key] || '').trim() !== '',
  ).length;
  const path = `portal_submissions/${submission.participantId}`;

  try {
    await setDoc(doc(db, 'portal_submissions', submission.participantId), {
      id: submission.participantId,
      campusId: submission.campusId,
      participantId: submission.participantId,
      fullName: clampString(submission.fullName, 140),
      classId: submission.classId,
      className: clampString(submission.className, 60),
      studentUrls: submission.studentUrls,
      adminReviews: nextAdminReviews,
      filledCount,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function autoBootstrapPortalIfNeeded(
  adminEmail: string,
  onProgress?: (progress: BootstrapProgress) => void,
): Promise<{ alreadyInitialized: boolean; createdDocs: number }> {
  const sentinelRef = doc(db, 'system_meta', 'portal_campus_v2');
  const normalizedAdmin = (adminEmail || PRIMARY_ADMIN_EMAIL).trim().toLowerCase();

  try {
    const snap = await getDoc(sentinelRef);
    if (snap.exists() && snap.data()?.initialized === true) {
      return { alreadyInitialized: true, createdDocs: 0 };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'system_meta/portal_campus_v2');
  }

  let createdDocs = 0;

  // 1. Seed / ensure both campuses exist in Firestore
  for (let i = 0; i < DEFAULT_PORTAL_CAMPUSES.length; i += 1) {
    const campus = DEFAULT_PORTAL_CAMPUSES[i];
    onProgress?.({
      done: i,
      total: 10,
      label: `Konfigurasi Kampus (${campus.shortName})`,
    });
    const campusRef = doc(db, 'portal_campuses', campus.id);
    const existingCampus = await getDoc(campusRef);
    if (!existingCampus.exists()) {
      await savePortalCampusToCloud(campus);
      createdDocs += 1;
    }
  }

  // 2. Ensure all default courses have campusScope set cleanly
  try {
    const coursesSnap = await getDocs(
      query(collection(db, 'lms_courses'), limit(50)),
    );
    if (!coursesSnap.empty) {
      for (const cDoc of coursesSnap.docs) {
        const d = cDoc.data();
        if (!d.campusScope) {
          const def = LMS_COURSES.find((c) => c.id === cDoc.id);
          await saveLMSCourseToCloud(
            {
              id: cDoc.id,
              code: d.code || def?.code || 'MOD',
              campusScope:
                def?.campusScope ||
                (cDoc.id === 'course-laravel-next-pg' || cDoc.id === 'course-pip-kalk3'
                  ? 'pip'
                  : cDoc.id === 'course-ai-vibe'
                    ? 'usm'
                    : 'semua'),
              title: d.title || def?.title || 'Kuliah LMS',
              level: d.level || def?.level || 'Umum',
              totalDuration: d.totalDuration || def?.totalDuration || '30 Menit',
              instructorNote: d.instructorNote || def?.instructorNote || '-',
              description: d.description || def?.description || '-',
              coverImage: d.coverImage || def?.coverImage || '/src/assets/images/lms_workspace_banner_1796364926192.jpg',
              coverAlt: d.coverAlt || def?.coverAlt || 'Materi LMS',
              lessons: Array.isArray(d.lessons) ? d.lessons : [],
            },
            typeof d.sortOrder === 'number' ? d.sortOrder : 1,
          );
          createdDocs += 1;
        }
      }
    }
  } catch {
    // Non-fatal if lms_courses empty
  }

  // 3. Migrate existing classes to have campusId and ensure defaults exist
  const existingClassesSnap = await getDocs(
    query(collection(db, 'portal_classes'), limit(100)),
  );
  const existingClassCampusMap = new Map<string, string>();

  for (const cDoc of existingClassesSnap.docs) {
    const d = cDoc.data();
    const id = String(d.id || cDoc.id);
    const name = String(d.name || id);
    const inferredCampus = inferClassCampusId(id, name);
    existingClassCampusMap.set(id, String(d.campusId || inferredCampus));

    if (!d.campusId) {
      await savePortalClassToCloud(
        inferredCampus,
        name,
        typeof d.sortOrder === 'number' ? d.sortOrder : 1,
        id,
      );
      createdDocs += 1;
    }
  }

  for (const cls of DEFAULT_PORTAL_CLASSES) {
    if (!existingClassCampusMap.has(cls.id)) {
      await savePortalClassToCloud(cls.campusId, cls.name, cls.sortOrder, cls.id);
      existingClassCampusMap.set(cls.id, cls.campusId);
      createdDocs += 1;
    }
  }

  // 4. Migrate existing participants & submissions to have campusId + studentUrls/adminReviews
  onProgress?.({
    done: 5,
    total: 10,
    label: 'Migrasi & Isolasi Data Peserta per Kampus',
  });

  const existingParticipantsSnap = await getDocs(
    query(collection(db, 'portal_participants'), limit(500)),
  );
  let hasPipParticipant = false;
  let hasUsmParticipant = false;

  for (const pDoc of existingParticipantsSnap.docs) {
    const d = pDoc.data();
    const classId = String(d.classId || '');
    const className = String(d.className || '');
    const campusId =
      typeof d.campusId === 'string' && d.campusId.trim()
        ? d.campusId.trim().toLowerCase()
        : existingClassCampusMap.get(classId) ||
          inferClassCampusId(classId, className);

    if (campusId === 'pip') hasPipParticipant = true;
    if (campusId === 'usm') hasUsmParticipant = true;

    if (!d.campusId) {
      await setDoc(doc(db, 'portal_participants', pDoc.id), {
        id: d.id || pDoc.id,
        campusId,
        fullName: String(d.fullName || ''),
        classId,
        className,
        createdAt: d.createdAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      createdDocs += 1;
    }
  }

  const existingSubmissionsSnap = await getDocs(
    query(collection(db, 'portal_submissions'), limit(500)),
  );
  for (const sDoc of existingSubmissionsSnap.docs) {
    const d = sDoc.data() as Record<string, unknown>;
    if (!d.campusId || !d.studentUrls || !d.adminReviews) {
      const classId = typeof d.classId === 'string' ? d.classId : '';
      const className = typeof d.className === 'string' ? d.className : '';
      const campusId =
        existingClassCampusMap.get(classId) ||
        inferClassCampusId(classId, className);
      const converted = buildSubmissionFromRawDoc(sDoc.id, d, campusId);
      await setDoc(doc(db, 'portal_submissions', sDoc.id), {
        id: converted.participantId,
        campusId: converted.campusId,
        participantId: converted.participantId,
        fullName: converted.fullName,
        classId: converted.classId,
        className: converted.className,
        studentUrls: converted.studentUrls,
        adminReviews: converted.adminReviews,
        filledCount: converted.filledCount,
        updatedAt: serverTimestamp(),
      });
      createdDocs += 1;
    }
  }

  // 5. Seed sample participants for each campus if empty
  const samples: {
    id: string;
    campusId: string;
    fullName: string;
    classId: string;
    className: string;
    nit: string;
    studentUrls: Record<string, string>;
    adminReviews: Record<string, PortalAdminReviewEntry>;
  }[] = [];

  if (!hasPipParticipant) {
    samples.push(
      {
        id: 'trn_sample_bima_k1a',
        campusId: 'pip',
        fullName: 'Bima Pratama Putra',
        classId: 'k1a',
        className: 'K1A',
        nit: '6225113301',
        studentUrls: {
          angkutan_laut: 'https://angkutan-laut-demo.vercel.app',
          manajemen_pelayaran: 'https://manajemen-pelayaran-demo.vercel.app',
          uts: 'https://uts-pelayaran-demo.vercel.app',
        },
        adminReviews: {
          angkutan_laut: {
            status: 'selesai',
            note: 'Struktur modul manifest dan tarif pelayaran sudah rapi.',
            reviewedUrl: 'https://angkutan-laut-demo.vercel.app',
          },
          uts: {
            status: 'revisi',
            note: 'Mohon tambahkan validasi input kode pelabuhan muat dan bongkar.',
            reviewedUrl: 'https://uts-pelayaran-demo.vercel.app',
          },
        },
      },
      {
        id: 'trn_sample_nadia_k3a',
        campusId: 'pip',
        fullName: 'Nadia Kusuma Wardani',
        classId: 'k3a',
        className: 'K3A',
        nit: '6225113302',
        studentUrls: {
          angkutan_laut: 'https://nadia-angkutan-laut.vercel.app',
        },
        adminReviews: {
          angkutan_laut: {
            status: 'selesai',
            note: 'Bagus, laporan rekapitulasi kontainer sudah lengkap.',
            reviewedUrl: 'https://nadia-angkutan-laut.vercel.app',
          },
        },
      },
    );
  }

  if (!hasUsmParticipant) {
    samples.push({
      id: 'trn_sample_bagas_usm',
      campusId: 'usm',
      fullName: 'Bagas Prasetyo',
      classId: 'sipkol-usm',
      className: 'SIPKOL-USM',
      nit: 'G211220001',
      studentUrls: {
        spec_vibe: 'https://sipkol-spec-bagas.vercel.app',
        ai_agent_workflow: 'https://sipkol-agent-bagas.vercel.app',
      },
      adminReviews: {
        spec_vibe: {
          status: 'selesai',
          note: 'Dokumen Spec-First rapi dan endpoint kontrak sudah jelas.',
          reviewedUrl: 'https://sipkol-spec-bagas.vercel.app',
        },
      },
    });
  }

  for (const sample of samples) {
    onProgress?.({
      done: 8,
      total: 10,
      label: `Contoh ${sample.campusId.toUpperCase()} (${sample.fullName})`,
    });
    const nitDigest = await hashParticipantNit(sample.id, sample.nit);
    const verifId = `${sample.id}__${nitDigest}`;
    const filledCount = Object.keys(sample.studentUrls).length;

    const batch = writeBatch(db);
    batch.set(doc(db, 'portal_participants', sample.id), {
      id: sample.id,
      campusId: sample.campusId,
      fullName: sample.fullName,
      classId: sample.classId,
      className: sample.className,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'portal_participant_nits', verifId), {
      id: verifId,
      participantId: sample.id,
      createdAt: serverTimestamp(),
    });
    batch.set(doc(db, 'portal_submissions', sample.id), {
      id: sample.id,
      campusId: sample.campusId,
      participantId: sample.id,
      fullName: sample.fullName,
      classId: sample.classId,
      className: sample.className,
      studentUrls: sample.studentUrls,
      adminReviews: sample.adminReviews,
      filledCount,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    createdDocs += 3;
  }

  onProgress?.({
    done: 9,
    total: 10,
    label: 'Menyimpan Penanda Multi-Kampus',
  });

  await setDoc(sentinelRef, {
    initialized: true,
    seededAt: serverTimestamp(),
    seededBy: normalizedAdmin,
    totalDocs: createdDocs,
  });

  onProgress?.({
    done: 10,
    total: 10,
    label: 'Selesai',
  });

  return { alreadyInitialized: false, createdDocs };
}
