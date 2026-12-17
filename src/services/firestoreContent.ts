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
} from 'firebase/firestore';
import {
  CampusScope,
  CURRICULUM_PILLARS,
  CurriculumPillar,
  EDUCATOR_PROFILE,
  LMS_COURSES,
  LMSCourse,
  PORTFOLIO_PROJECTS,
  PortfolioProject,
  SiteProfile,
  TEACHING_ACTIVITIES,
  TEACHING_METRICS,
  TESTIMONIALS,
  TeachingActivity,
  TeachingMetric,
  Testimonial,
} from '../data/teachingData';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { MAX_PORTRAIT_DATA_URL_LENGTH } from '../utils/imageUpload';
import { clampRichField } from '../utils/richText';

export const PRIMARY_ADMIN_EMAIL = 'syswebcosmg@gmail.com';

export interface CloudSiteData {
  profile: SiteProfile;
  metrics: TeachingMetric[];
  activities: TeachingActivity[];
  projects: PortfolioProject[];
  pillars: CurriculumPillar[];
  testimonials: Testimonial[];
  courses: LMSCourse[];
  cloudSyncedSections: {
    profile: boolean;
    activities: boolean;
    projects: boolean;
    pillars: boolean;
    testimonials: boolean;
    courses: boolean;
  };
  cloudConnected: boolean;
}

export type InquiryStatus = 'baru' | 'dibalas' | 'selesai';

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  organization: string;
  collaborationType: string;
  message: string;
  status: InquiryStatus;
  adminNote: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface AdminWhitelistEntry {
  email: string;
  label: string;
  addedBy: string;
  createdAtMs: number;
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
    .slice(0, 96);
  if (cleaned && /^[a-zA-Z0-9_\-]+$/.test(cleaned)) {
    return cleaned;
  }
  return `${prefix}-${Date.now().toString(36)}`;
}

function toMillis(val: unknown): number {
  if (val instanceof Timestamp) {
    return val.toMillis();
  }
  if (val && typeof val === 'object' && 'seconds' in val) {
    const sec = (val as { seconds?: number }).seconds;
    if (typeof sec === 'number') return sec * 1000;
  }
  return Date.now();
}

export function inferCourseCampusScope(
  courseId: string,
  rawScope: unknown,
): CampusScope {
  if (rawScope === 'pip' || rawScope === 'usm' || rawScope === 'semua') {
    return rawScope;
  }
  if (courseId === 'course-laravel-next-pg' || courseId === 'course-pip-kalk3') {
    return 'pip';
  }
  if (courseId === 'course-ai-vibe') return 'usm';
  return 'semua';
}

export function getDefaultSiteData(): CloudSiteData {
  return {
    profile: EDUCATOR_PROFILE,
    metrics: TEACHING_METRICS,
    activities: TEACHING_ACTIVITIES,
    projects: PORTFOLIO_PROJECTS,
    pillars: CURRICULUM_PILLARS,
    testimonials: TESTIMONIALS,
    courses: LMS_COURSES,
    cloudSyncedSections: {
      profile: false,
      activities: false,
      projects: false,
      pillars: false,
      testimonials: false,
      courses: false,
    },
    cloudConnected: true,
  };
}

export async function loadPublicSiteContent(): Promise<CloudSiteData> {
  const defaults = getDefaultSiteData();

  try {
    const [
      profileSnap,
      activitiesSnap,
      projectsSnap,
      pillarsSnap,
      testimonialsSnap,
      coursesSnap,
    ] = await Promise.all([
      getDoc(doc(db, 'site_content', 'profile')),
      getDocs(query(collection(db, 'teaching_activities'), orderBy('sortOrder', 'asc'), limit(100))),
      getDocs(query(collection(db, 'portfolio_projects'), orderBy('sortOrder', 'asc'), limit(100))),
      getDocs(query(collection(db, 'curriculum_pillars'), orderBy('sortOrder', 'asc'), limit(50))),
      getDocs(query(collection(db, 'testimonials'), orderBy('sortOrder', 'asc'), limit(50))),
      getDocs(query(collection(db, 'lms_courses'), orderBy('sortOrder', 'asc'), limit(50))),
    ]);

    let profile = defaults.profile;
    let metrics = defaults.metrics;
    const hasProfile = profileSnap.exists();
    if (hasProfile) {
      const data = profileSnap.data();
      profile = {
        name: data.name || defaults.profile.name,
        shortName: data.shortName || defaults.profile.shortName,
        role: data.role || defaults.profile.role,
        city: data.city || defaults.profile.city,
        heroKicker: data.heroKicker || defaults.profile.heroKicker,
        heroTitle: data.heroTitle || defaults.profile.heroTitle,
        heroDescription: data.heroDescription || defaults.profile.heroDescription,
        portraitUrl: data.portraitUrl || defaults.profile.portraitUrl,
        portraitAlt: data.portraitAlt || defaults.profile.portraitAlt,
        aboutParagraphs: Array.isArray(data.aboutParagraphs)
          ? data.aboutParagraphs
          : defaults.profile.aboutParagraphs,
        teachingHistory: Array.isArray(data.teachingHistory)
          ? data.teachingHistory
          : defaults.profile.teachingHistory,
        educationHistory: Array.isArray(data.educationHistory)
          ? data.educationHistory
          : defaults.profile.educationHistory,
      };
      if (Array.isArray(data.metrics) && data.metrics.length > 0) {
        metrics = data.metrics;
      }
    }

    const activities = !activitiesSnap.empty
      ? activitiesSnap.docs.map((d) => {
          const data = d.data();
          return {
            id: data.id || d.id,
            title: data.title,
            category: data.category,
            partner: data.partner,
            date: data.date,
            location: data.location,
            participants: data.participants,
            summary: data.summary,
            outcomes: Array.isArray(data.outcomes) ? data.outcomes : [],
            syllabusHighlights: Array.isArray(data.syllabusHighlights)
              ? data.syllabusHighlights
              : [],
            imageUrl: data.imageUrl,
            imageAlt: data.imageAlt,
            featured: Boolean(data.featured),
            linkedCourseId: data.linkedCourseId || undefined,
          } as TeachingActivity;
        })
      : defaults.activities;

    const projects = !projectsSnap.empty
      ? projectsSnap.docs.map((d) => {
          const data = d.data();
          return {
            id: data.id || d.id,
            title: data.title,
            client: data.client,
            sector: data.sector,
            year: data.year,
            role: data.role,
            summary: data.summary,
            techStack: Array.isArray(data.techStack) ? data.techStack : [],
            keyFeatures: Array.isArray(data.keyFeatures) ? data.keyFeatures : [],
            impactMetrics: Array.isArray(data.impactMetrics)
              ? data.impactMetrics
              : [],
            visualVariant: data.visualVariant,
            featured: Boolean(data.featured),
          } as PortfolioProject;
        })
      : defaults.projects;

    const pillars = !pillarsSnap.empty
      ? pillarsSnap.docs.map((d) => {
          const data = d.data();
          return {
            id: data.id || d.id,
            number: data.number,
            title: data.title,
            subtitle: data.subtitle,
            description: data.description,
            topics: Array.isArray(data.topics) ? data.topics : [],
            linkedCourseId: data.linkedCourseId || '',
          } as CurriculumPillar;
        })
      : defaults.pillars;

    const testimonials = !testimonialsSnap.empty
      ? testimonialsSnap.docs.map((d) => {
          const data = d.data();
          return {
            id: data.id || d.id,
            quote: data.quote,
            authorName: data.authorName,
            authorRole: data.authorRole,
            organization: data.organization,
            outcomeMetric: data.outcomeMetric,
          } as Testimonial;
        })
      : defaults.testimonials;

    const courses = !coursesSnap.empty
      ? coursesSnap.docs.map((d) => {
          const data = d.data();
          const courseId = data.id || d.id;
          return {
            id: courseId,
            code: data.code,
            campusScope: inferCourseCampusScope(courseId, data.campusScope),
            title: data.title,
            level: data.level,
            totalDuration: data.totalDuration,
            instructorNote: data.instructorNote,
            description: data.description,
            coverImage: data.coverImage,
            coverAlt: data.coverAlt,
            lessons: Array.isArray(data.lessons) ? data.lessons : [],
          } as LMSCourse;
        })
      : defaults.courses;

    return {
      profile,
      metrics,
      activities,
      projects,
      pillars,
      testimonials,
      courses,
      cloudSyncedSections: {
        profile: hasProfile,
        activities: !activitiesSnap.empty,
        projects: !projectsSnap.empty,
        pillars: !pillarsSnap.empty,
        testimonials: !testimonialsSnap.empty,
        courses: !coursesSnap.empty,
      },
      cloudConnected: true,
    };
  } catch (error) {
    console.warn('Menggunakan data bawaan karena Firestore belum terjangkau:', error);
    return {
      ...defaults,
      cloudConnected: false,
    };
  }
}

export async function submitContactInquiry(input: {
  name: string;
  email: string;
  organization: string;
  collaborationType: string;
  message: string;
}): Promise<{ id: string }> {
  const inquiryId = `inq_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 7)}`;
  const path = `contact_inquiries/${inquiryId}`;

  const payload = {
    id: inquiryId,
    name: clampString(input.name, 120),
    email: clampString(input.email, 160),
    organization: clampString(input.organization || '', 160),
    collaborationType: clampString(input.collaborationType, 120),
    message: clampString(input.message, 3000),
    status: 'baru',
    adminNote: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'contact_inquiries', inquiryId), payload);
    return { id: inquiryId };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function verifyAdminAccess(
  email: string | null | undefined,
  emailVerified: boolean | undefined,
): Promise<boolean> {
  if (!email || !emailVerified) return false;
  const normalized = email.trim().toLowerCase();
  if (normalized === PRIMARY_ADMIN_EMAIL) return true;

  try {
    const snap = await getDoc(doc(db, 'admin_whitelist', normalized));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function saveSiteProfileToCloud(
  profile: SiteProfile,
  metrics: TeachingMetric[],
): Promise<void> {
  const path = 'site_content/profile';
  const trimmedPortraitUrl = profile.portraitUrl.trim();
  if (!trimmedPortraitUrl) {
    throw new Error('URL atau berkas foto profil tidak boleh kosong.');
  }
  if (trimmedPortraitUrl.length > MAX_PORTRAIT_DATA_URL_LENGTH) {
    throw new Error(
      'Ukuran foto profil melebihi batas maksimal 250 KB. Silakan unggah ulang foto agar dikompresi otomatis atau gunakan URL gambar.',
    );
  }

  const payload = {
    name: clampString(profile.name, 150),
    shortName: clampString(profile.shortName, 80),
    role: clampString(profile.role, 220),
    city: clampString(profile.city, 120),
    heroKicker: clampString(profile.heroKicker, 220),
    heroTitle: clampString(profile.heroTitle, 260),
    heroDescription: clampRichField(profile.heroDescription, 4000),
    portraitUrl: trimmedPortraitUrl,
    portraitAlt: clampString(profile.portraitAlt, 260),
    aboutParagraphs: profile.aboutParagraphs
      .map((p) => clampRichField(p, 12000))
      .filter(Boolean)
      .slice(0, 10),
    teachingHistory: profile.teachingHistory.slice(0, 20).map((item, idx) => ({
      number: clampString(item.number || String(idx + 1).padStart(2, '0'), 10),
      role: clampString(item.role, 120),
      institution: clampString(item.institution, 160),
      period: clampString(item.period, 80),
    })),
    educationHistory: profile.educationHistory.slice(0, 20).map((item, idx) => ({
      number: clampString(item.number || String(idx + 1).padStart(2, '0'), 10),
      degree: clampString(item.degree, 40),
      major: clampString(item.major, 160),
      institution: clampString(item.institution, 160),
    })),
    metrics: metrics.slice(0, 12).map((m) => ({
      value: clampString(m.value, 40),
      label: clampString(m.label, 80),
      context: clampString(m.context, 200),
    })),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'site_content', 'profile'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveTeachingActivityToCloud(
  activity: TeachingActivity,
  sortOrder: number,
): Promise<string> {
  const id = sanitizeId(activity.id, 'act');
  const path = `teaching_activities/${id}`;
  const payload = {
    id,
    title: clampString(activity.title, 220),
    category: activity.category,
    partner: clampString(activity.partner, 160),
    date: clampString(activity.date, 80),
    location: clampString(activity.location, 120),
    participants: clampString(activity.participants, 120),
    summary: clampRichField(activity.summary, 6000),
    outcomes: activity.outcomes.map((x) => clampString(x, 500)).filter(Boolean).slice(0, 15),
    syllabusHighlights: activity.syllabusHighlights
      .map((x) => clampString(x, 300))
      .filter(Boolean)
      .slice(0, 15),
    imageUrl: clampString(
      activity.imageUrl || '/src/assets/images/teaching_bootcamp_session_1796364925224.jpg',
      500,
    ),
    imageAlt: clampString(activity.imageAlt || activity.title, 260),
    featured: Boolean(activity.featured),
    linkedCourseId: clampString(activity.linkedCourseId || '', 128),
    sortOrder: Math.max(0, Math.min(10000, Math.round(sortOrder))),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'teaching_activities', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteTeachingActivityFromCloud(id: string): Promise<void> {
  const path = `teaching_activities/${id}`;
  try {
    await deleteDoc(doc(db, 'teaching_activities', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function savePortfolioProjectToCloud(
  project: PortfolioProject,
  sortOrder: number,
): Promise<string> {
  const id = sanitizeId(project.id, 'proj');
  const path = `portfolio_projects/${id}`;
  const payload = {
    id,
    title: clampString(project.title, 220),
    client: clampString(project.client, 160),
    sector: project.sector,
    year: clampString(project.year, 30),
    role: clampString(project.role, 160),
    summary: clampRichField(project.summary, 6000),
    techStack: project.techStack.map((x) => clampString(x, 80)).filter(Boolean).slice(0, 20),
    keyFeatures: project.keyFeatures.map((x) => clampString(x, 500)).filter(Boolean).slice(0, 20),
    impactMetrics: project.impactMetrics.map((x) => clampString(x, 500)).filter(Boolean).slice(0, 15),
    visualVariant: project.visualVariant,
    featured: Boolean(project.featured),
    sortOrder: Math.max(0, Math.min(10000, Math.round(sortOrder))),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'portfolio_projects', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deletePortfolioProjectFromCloud(id: string): Promise<void> {
  const path = `portfolio_projects/${id}`;
  try {
    await deleteDoc(doc(db, 'portfolio_projects', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveCurriculumPillarToCloud(
  pillar: CurriculumPillar,
  sortOrder: number,
): Promise<string> {
  const id = sanitizeId(pillar.id, 'pillar');
  const path = `curriculum_pillars/${id}`;
  const payload = {
    id,
    number: clampString(pillar.number, 10),
    title: clampString(pillar.title, 200),
    subtitle: clampString(pillar.subtitle, 320),
    description: clampRichField(pillar.description, 6000),
    topics: pillar.topics.map((x) => clampString(x, 120)).filter(Boolean).slice(0, 15),
    linkedCourseId: clampString(pillar.linkedCourseId || '', 128),
    sortOrder: Math.max(0, Math.min(10000, Math.round(sortOrder))),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'curriculum_pillars', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCurriculumPillarFromCloud(id: string): Promise<void> {
  const path = `curriculum_pillars/${id}`;
  try {
    await deleteDoc(doc(db, 'curriculum_pillars', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveTestimonialToCloud(
  item: Testimonial,
  sortOrder: number,
): Promise<string> {
  const id = sanitizeId(item.id, 'testi');
  const path = `testimonials/${id}`;
  const payload = {
    id,
    quote: clampRichField(item.quote, 4000),
    authorName: clampString(item.authorName, 120),
    authorRole: clampString(item.authorRole, 160),
    organization: clampString(item.organization, 160),
    outcomeMetric: clampString(item.outcomeMetric, 220),
    sortOrder: Math.max(0, Math.min(10000, Math.round(sortOrder))),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'testimonials', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteTestimonialFromCloud(id: string): Promise<void> {
  const path = `testimonials/${id}`;
  try {
    await deleteDoc(doc(db, 'testimonials', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveLMSCourseToCloud(
  course: LMSCourse,
  sortOrder: number,
): Promise<string> {
  const id = sanitizeId(course.id, 'course');
  const path = `lms_courses/${id}`;

  // Strip undefined properties inside lessons (Firestore rejects undefined values)
  const cleanLessons = course.lessons.slice(0, 40).map((lesson, idx) => {
    const base = {
      id: sanitizeId(lesson.id, `lesson-${idx + 1}`),
      order: clampString(lesson.order || String(idx + 1).padStart(2, '0'), 10),
      title: clampString(lesson.title, 220),
      duration: clampString(lesson.duration, 60),
      summary: clampRichField(lesson.summary, 4000),
      paragraphs: lesson.paragraphs.map((p) => clampRichField(p, 12000)).filter(Boolean),
      keyPoints: lesson.keyPoints.map((k) => clampString(k, 500)).filter(Boolean),
      caseStudy: {
        title: clampString(lesson.caseStudy?.title || 'Studi Kasus', 220),
        description: clampRichField(lesson.caseStudy?.description || '', 6000),
      },
      quiz: {
        question: clampString(lesson.quiz?.question || '', 500),
        options: (lesson.quiz?.options || []).map((o) => clampString(o, 400)),
        correctIndex: Math.max(0, Number(lesson.quiz?.correctIndex || 0)),
        explanation: clampRichField(lesson.quiz?.explanation || '', 4000),
      },
    };

    if (lesson.codeBlock && lesson.codeBlock.code.trim()) {
      return {
        ...base,
        codeBlock: {
          language: clampString(lesson.codeBlock.language || 'typescript', 40),
          filename: clampString(lesson.codeBlock.filename || 'snippet.ts', 120),
          code: lesson.codeBlock.code.slice(0, 8000),
        },
      };
    }

    return base;
  });

  const payload = {
    id,
    code: clampString(course.code, 40),
    campusScope: inferCourseCampusScope(id, course.campusScope),
    title: clampString(course.title, 220),
    level: clampString(course.level, 120),
    totalDuration: clampString(course.totalDuration, 60),
    instructorNote: clampRichField(course.instructorNote, 4000),
    description: clampRichField(course.description, 6000),
    coverImage: clampString(
      course.coverImage || '/src/assets/images/lms_workspace_banner_1796364926192.jpg',
      500,
    ),
    coverAlt: clampString(course.coverAlt || course.title, 260),
    lessons: cleanLessons,
    sortOrder: Math.max(0, Math.min(10000, Math.round(sortOrder))),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'lms_courses', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteLMSCourseFromCloud(id: string): Promise<void> {
  const path = `lms_courses/${id}`;
  try {
    await deleteDoc(doc(db, 'lms_courses', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedPipKalk3CourseToCloud(): Promise<LMSCourse> {
  const pipCourse = LMS_COURSES.find((c) => c.id === 'course-pip-kalk3');
  if (!pipCourse) {
    throw new Error('Data bawaan Kuliah PIP KALK 3 tidak ditemukan.');
  }

  // Gantikan entri kuliah PIP lama bila masih tersimpan di Firestore
  await deleteLMSCourseFromCloud('course-laravel-next-pg');
  const sortIdx = LMS_COURSES.findIndex((c) => c.id === 'course-pip-kalk3');
  await saveLMSCourseToCloud(pipCourse, sortIdx >= 0 ? sortIdx + 1 : 2);
  return pipCourse;
}

export async function listContactInquiries(): Promise<ContactInquiry[]> {
  const path = 'contact_inquiries';
  try {
    const snap = await getDocs(
      query(collection(db, 'contact_inquiries'), orderBy('createdAt', 'desc'), limit(100)),
    );
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: data.id || d.id,
        name: data.name || '',
        email: data.email || '',
        organization: data.organization || '',
        collaborationType: data.collaborationType || '',
        message: data.message || '',
        status: (data.status as InquiryStatus) || 'baru',
        adminNote: data.adminNote || '',
        createdAtMs: toMillis(data.createdAt),
        updatedAtMs: toMillis(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateContactInquiryInCloud(
  id: string,
  status: InquiryStatus,
  adminNote: string,
): Promise<void> {
  const path = `contact_inquiries/${id}`;
  try {
    await updateDoc(doc(db, 'contact_inquiries', id), {
      status,
      adminNote: clampRichField(adminNote, 3000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteContactInquiryFromCloud(id: string): Promise<void> {
  const path = `contact_inquiries/${id}`;
  try {
    await deleteDoc(doc(db, 'contact_inquiries', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function listAdminWhitelist(): Promise<AdminWhitelistEntry[]> {
  const path = 'admin_whitelist';
  try {
    const snap = await getDocs(
      query(collection(db, 'admin_whitelist'), orderBy('createdAt', 'asc'), limit(50)),
    );
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        email: data.email || d.id,
        label: data.label || '',
        addedBy: data.addedBy || PRIMARY_ADMIN_EMAIL,
        createdAtMs: toMillis(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addAdminWhitelistEntry(
  email: string,
  label: string,
  addedBy: string,
): Promise<void> {
  const normalized = email.trim().toLowerCase();
  const path = `admin_whitelist/${normalized}`;
  try {
    await setDoc(doc(db, 'admin_whitelist', normalized), {
      email: normalized,
      label: clampString(label || 'Admin Kolaborator', 120),
      addedBy: addedBy.trim().toLowerCase(),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeAdminWhitelistEntry(email: string): Promise<void> {
  const normalized = email.trim().toLowerCase();
  const path = `admin_whitelist/${normalized}`;
  try {
    await deleteDoc(doc(db, 'admin_whitelist', normalized));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export interface BootstrapProgress {
  done: number;
  total: number;
  label: string;
}

export interface BootstrapResult {
  alreadyInitialized: boolean;
  createdDocs: number;
}

export async function seedAllDefaultContentToCloud(
  currentSynced: CloudSiteData['cloudSyncedSections'],
  overwriteAll = false,
  onProgress?: (progress: BootstrapProgress) => void,
): Promise<number> {
  const tasks: { label: string; run: () => Promise<void> }[] = [];

  if (overwriteAll || !currentSynced.profile) {
    tasks.push({
      label: 'Profil & Riwayat',
      run: () => saveSiteProfileToCloud(EDUCATOR_PROFILE, TEACHING_METRICS),
    });
  }

  if (overwriteAll || !currentSynced.activities) {
    TEACHING_ACTIVITIES.forEach((item, idx) => {
      tasks.push({
        label: `Aktivitas (${idx + 1}/${TEACHING_ACTIVITIES.length})`,
        run: async () => {
          await saveTeachingActivityToCloud(item, idx + 1);
        },
      });
    });
  }

  if (overwriteAll || !currentSynced.projects) {
    PORTFOLIO_PROJECTS.forEach((item, idx) => {
      tasks.push({
        label: `Portofolio (${idx + 1}/${PORTFOLIO_PROJECTS.length})`,
        run: async () => {
          await savePortfolioProjectToCloud(item, idx + 1);
        },
      });
    });
  }

  if (overwriteAll || !currentSynced.pillars) {
    CURRICULUM_PILLARS.forEach((item, idx) => {
      tasks.push({
        label: `Pilar Kurikulum (${idx + 1}/${CURRICULUM_PILLARS.length})`,
        run: async () => {
          await saveCurriculumPillarToCloud(item, idx + 1);
        },
      });
    });
  }

  if (overwriteAll || !currentSynced.testimonials) {
    TESTIMONIALS.forEach((item, idx) => {
      tasks.push({
        label: `Testimoni (${idx + 1}/${TESTIMONIALS.length})`,
        run: async () => {
          await saveTestimonialToCloud(item, idx + 1);
        },
      });
    });
  }

  if (overwriteAll || !currentSynced.courses) {
    if (overwriteAll) {
      tasks.push({
        label: 'Membersihkan kuliah PIP lama',
        run: () => deleteLMSCourseFromCloud('course-laravel-next-pg'),
      });
    }
    LMS_COURSES.forEach((item, idx) => {
      tasks.push({
        label: `Kuliah LMS (${idx + 1}/${LMS_COURSES.length})`,
        run: async () => {
          await saveLMSCourseToCloud(item, idx + 1);
        },
      });
    });
  }

  const total = tasks.length;
  for (let i = 0; i < tasks.length; i += 1) {
    onProgress?.({ done: i, total, label: tasks[i].label });
    await tasks[i].run();
    onProgress?.({ done: i + 1, total, label: tasks[i].label });
  }

  return tasks.length;
}

export async function autoBootstrapCloudDatabaseIfNeeded(
  adminEmail: string,
  currentSynced: CloudSiteData['cloudSyncedSections'],
  onProgress?: (progress: BootstrapProgress) => void,
): Promise<BootstrapResult> {
  const bootstrapRef = doc(db, 'system_meta', 'bootstrap');
  const normalizedAdmin = adminEmail.trim().toLowerCase();

  try {
    const snap = await getDoc(bootstrapRef);
    if (snap.exists() && snap.data()?.initialized === true) {
      return { alreadyInitialized: true, createdDocs: 0 };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'system_meta/bootstrap');
  }

  // Check if contact_inquiries & primary whitelist already exist
  let needSampleInquiry = false;
  try {
    const inqSnap = await getDocs(query(collection(db, 'contact_inquiries'), limit(1)));
    needSampleInquiry = inqSnap.empty;
  } catch {
    needSampleInquiry = false;
  }

  let needPrimaryWhitelist = false;
  try {
    const wlSnap = await getDoc(doc(db, 'admin_whitelist', PRIMARY_ADMIN_EMAIL));
    needPrimaryWhitelist = !wlSnap.exists();
  } catch {
    needPrimaryWhitelist = false;
  }

  const extraSteps = (needSampleInquiry ? 1 : 0) + (needPrimaryWhitelist ? 1 : 0) + 1;
  const contentWritten = await seedAllDefaultContentToCloud(
    currentSynced,
    false,
    (prog) => {
      onProgress?.({
        done: prog.done,
        total: prog.total + extraSteps,
        label: prog.label,
      });
    },
  );

  let extraDone = 0;
  const totalOverall = contentWritten + extraSteps;

  if (needSampleInquiry) {
    onProgress?.({
      done: contentWritten + extraDone,
      total: totalOverall,
      label: 'Contoh Pesan Kotak Masuk',
    });
    const sampleId = 'inq_sample_01';
    try {
      await setDoc(doc(db, 'contact_inquiries', sampleId), {
        id: sampleId,
        name: 'Dr. Hendra Wijaya',
        email: 'hendra.wijaya@usm.ac.id',
        organization: 'Universitas Semarang (Program SIPKOL)',
        collaborationType: 'Pelatihan SIPKOL (Vibe Coding)',
        message:
          'Contoh pesan awal hasil inisialisasi database otomatis. Anda dapat mencoba mengubah status menjadi Dibalas atau Selesai, menambahkan catatan internal, atau menghapus pesan contoh ini.',
        status: 'baru',
        adminNote: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      extraDone += 1;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `contact_inquiries/${sampleId}`);
    }
  }

  if (needPrimaryWhitelist) {
    onProgress?.({
      done: contentWritten + extraDone,
      total: totalOverall,
      label: 'Daftar Whitelist Admin',
    });
    await addAdminWhitelistEntry(
      PRIMARY_ADMIN_EMAIL,
      'Pemilik Utama',
      normalizedAdmin || PRIMARY_ADMIN_EMAIL,
    );
    extraDone += 1;
  }

  onProgress?.({
    done: contentWritten + extraDone,
    total: totalOverall,
    label: 'Menyimpan Penanda Inisialisasi',
  });

  const totalCreated = contentWritten + extraDone;
  try {
    await setDoc(bootstrapRef, {
      initialized: true,
      seededAt: serverTimestamp(),
      seededBy: normalizedAdmin || PRIMARY_ADMIN_EMAIL,
      totalDocs: totalCreated,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'system_meta/bootstrap');
  }

  onProgress?.({
    done: totalOverall,
    total: totalOverall,
    label: 'Selesai',
  });

  return { alreadyInitialized: false, createdDocs: totalCreated };
}
