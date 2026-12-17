/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { LMS_COURSES } from './data/teachingData';
import { LandingView } from './components/LandingView';
import { CampusSelectorView } from './components/CampusSelectorView';
import { LMSPortalView, QuizAttempt } from './components/LMSPortalView';
import { AdminPanelView } from './components/AdminPanelView';
import {
  CloudSiteData,
  getDefaultSiteData,
  loadPublicSiteContent,
  submitContactInquiry,
} from './services/firestoreContent';
import {
  DEFAULT_PORTAL_CAMPUSES,
  loadPortalDataset,
  PortalDataset,
} from './services/portalTugasService';

type AppView = 'landing' | 'lms_selector' | 'lms' | 'admin';

interface RouteLocationState {
  view: AppView;
  campusSlug: string;
}

interface PersistedLMSState {
  completedLessonIds: string[];
  quizResults: Record<string, QuizAttempt>;
  lessonNotes: Record<string, string>;
  lastCourseId: string;
  lastLessonId: string;
}

const STORAGE_KEY = 'siswanto_lms_progress_v1';

const DEFAULT_PERSISTED_STATE: PersistedLMSState = {
  completedLessonIds: [],
  quizResults: {},
  lessonNotes: {},
  lastCourseId: LMS_COURSES[0].id,
  lastLessonId: LMS_COURSES[0].lessons[0].id,
};

function parseRouteFromLocation(): RouteLocationState {
  try {
    const rawPath = window.location.pathname.toLowerCase().replace(/\/+$/, '') || '/';
    if (rawPath === '/admin' || rawPath.endsWith('/admin')) {
      return { view: 'admin', campusSlug: 'pip' };
    }
    if (rawPath === '/lms') {
      return { view: 'lms_selector', campusSlug: 'pip' };
    }
    if (rawPath.startsWith('/lms/')) {
      const slug = rawPath.slice('/lms/'.length).split('/')[0].trim();
      if (slug) {
        return { view: 'lms', campusSlug: slug };
      }
      return { view: 'lms_selector', campusSlug: 'pip' };
    }
    if (window.location.hash === '#admin') {
      return { view: 'admin', campusSlug: 'pip' };
    }
    if (window.location.hash === '#lms') {
      return { view: 'lms_selector', campusSlug: 'pip' };
    }
    if (window.location.hash.startsWith('#lms/')) {
      const slug = window.location.hash.slice('#lms/'.length).trim();
      if (slug) return { view: 'lms', campusSlug: slug };
    }
  } catch {
    // Ignore window access errors
  }
  return { view: 'landing', campusSlug: 'pip' };
}

function pushRoutePath(view: AppView, campusSlug?: string) {
  try {
    let targetPath = '/';
    if (view === 'admin') targetPath = '/admin';
    else if (view === 'lms_selector') targetPath = '/lms';
    else if (view === 'lms') targetPath = `/lms/${campusSlug || 'pip'}`;

    if (window.location.pathname !== targetPath) {
      window.history.pushState({ view, campusSlug }, '', targetPath);
    }
  } catch {
    // Fallback silently if history API restricted
  }
}

function loadPersistedState(): PersistedLMSState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedLMSState>;
    return {
      completedLessonIds: Array.isArray(parsed.completedLessonIds)
        ? parsed.completedLessonIds
        : [],
      quizResults: parsed.quizResults || {},
      lessonNotes: parsed.lessonNotes || {},
      lastCourseId: parsed.lastCourseId || LMS_COURSES[0].id,
      lastLessonId: parsed.lastLessonId || LMS_COURSES[0].lessons[0].id,
    };
  } catch {
    return DEFAULT_PERSISTED_STATE;
  }
}

export default function App() {
  const [routeState, setRouteState] = useState<RouteLocationState>(
    parseRouteFromLocation,
  );
  const [lmsState, setLmsState] = useState<PersistedLMSState>(loadPersistedState);
  const [siteData, setSiteData] = useState<CloudSiteData>(getDefaultSiteData);
  const [portalData, setPortalData] = useState<PortalDataset>({
    campuses: DEFAULT_PORTAL_CAMPUSES,
    classes: [],
    participants: [],
    submissions: [],
  });
  const [portalLoading, setPortalLoading] = useState(true);

  const refreshPortalData = useCallback(async () => {
    setPortalLoading(true);
    try {
      const dataset = await loadPortalDataset();
      setPortalData(dataset);
    } finally {
      setPortalLoading(false);
    }
  }, []);

  const refreshSiteData = useCallback(async () => {
    const [freshSite] = await Promise.all([
      loadPublicSiteContent(),
      refreshPortalData(),
    ]);
    setSiteData(freshSite);
  }, [refreshPortalData]);

  useEffect(() => {
    void refreshSiteData();
  }, [refreshSiteData]);

  useEffect(() => {
    const handlePopState = () => {
      setRouteState(parseRouteFromLocation());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lmsState));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [lmsState]);

  const activeCourses =
    siteData.courses.length > 0 ? siteData.courses : LMS_COURSES;
  const totalLessonCount = activeCourses.reduce(
    (sum, course) => sum + course.lessons.length,
    0,
  );

  const campuses =
    portalData.campuses.length > 0
      ? portalData.campuses
      : DEFAULT_PORTAL_CAMPUSES;

  const activeCampus =
    campuses.find((c) => c.slug === routeState.campusSlug) ||
    campuses.find((c) => c.id === routeState.campusSlug) ||
    campuses[0];

  const handleOpenCampusPortal = (campusSlug: string, courseId?: string) => {
    const matchedCampus =
      campuses.find((c) => c.slug === campusSlug || c.id === campusSlug) ||
      campuses[0];

    const campusCourses = activeCourses.filter(
      (c) => c.campusScope === matchedCampus.id || c.campusScope === 'semua',
    );
    const targetCourse = courseId
      ? campusCourses.find((c) => c.id === courseId) || campusCourses[0]
      : campusCourses[0];

    if (targetCourse) {
      setLmsState((prev) => ({
        ...prev,
        lastCourseId: targetCourse.id,
        lastLessonId: targetCourse.lessons[0]?.id || prev.lastLessonId,
      }));
    }

    setRouteState({ view: 'lms', campusSlug: matchedCampus.slug });
    pushRoutePath('lms', matchedCampus.slug);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleOpenLMS = (courseId?: string, campusSlug?: string) => {
    if (campusSlug) {
      handleOpenCampusPortal(campusSlug, courseId);
      return;
    }

    if (courseId) {
      const matchedCourse = activeCourses.find((c) => c.id === courseId);
      if (matchedCourse) {
        setLmsState((prev) => ({
          ...prev,
          lastCourseId: matchedCourse.id,
          lastLessonId: matchedCourse.lessons[0]?.id || prev.lastLessonId,
        }));
        if (
          matchedCourse.campusScope === 'pip' ||
          matchedCourse.campusScope === 'usm'
        ) {
          handleOpenCampusPortal(matchedCourse.campusScope, matchedCourse.id);
          return;
        }
      }
    }

    setRouteState((prev) => ({ ...prev, view: 'lms_selector' }));
    pushRoutePath('lms_selector');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleOpenAdmin = () => {
    setRouteState((prev) => ({ ...prev, view: 'admin' }));
    pushRoutePath('admin');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleBackToLanding = () => {
    setRouteState((prev) => ({ ...prev, view: 'landing' }));
    pushRoutePath('landing');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleSelectCourse = (courseId: string) => {
    const targetCourse =
      activeCourses.find((course) => course.id === courseId) || activeCourses[0];
    setLmsState((prev) => ({
      ...prev,
      lastCourseId: targetCourse.id,
      lastLessonId: targetCourse.lessons[0]?.id || '',
    }));
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleSelectLesson = (lessonId: string) => {
    setLmsState((prev) => ({
      ...prev,
      lastLessonId: lessonId,
    }));
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleToggleLessonComplete = (lessonId: string) => {
    setLmsState((prev) => {
      const exists = prev.completedLessonIds.includes(lessonId);
      return {
        ...prev,
        completedLessonIds: exists
          ? prev.completedLessonIds.filter((id) => id !== lessonId)
          : [...prev.completedLessonIds, lessonId],
      };
    });
  };

  const handleAnswerQuiz = (
    lessonId: string,
    selectedIndex: number,
    isCorrect: boolean,
  ) => {
    setLmsState((prev) => ({
      ...prev,
      quizResults: {
        ...prev.quizResults,
        [lessonId]: { selectedIndex, isCorrect },
      },
    }));
  };

  const handleResetQuiz = (lessonId: string) => {
    setLmsState((prev) => {
      const nextQuizResults = { ...prev.quizResults };
      delete nextQuizResults[lessonId];
      return {
        ...prev,
        quizResults: nextQuizResults,
      };
    });
  };

  const handleUpdateNote = (lessonId: string, value: string) => {
    setLmsState((prev) => ({
      ...prev,
      lessonNotes: {
        ...prev.lessonNotes,
        [lessonId]: value,
      },
    }));
  };

  const handleResetAllProgress = () => {
    setLmsState({
      ...DEFAULT_PERSISTED_STATE,
      lastCourseId: activeCourses[0]?.id || DEFAULT_PERSISTED_STATE.lastCourseId,
      lastLessonId:
        activeCourses[0]?.lessons[0]?.id || DEFAULT_PERSISTED_STATE.lastLessonId,
    });
  };

  if (routeState.view === 'admin') {
    return (
      <AdminPanelView
        siteData={siteData}
        onRefreshSiteData={refreshSiteData}
        onBackToPublic={handleBackToLanding}
      />
    );
  }

  if (routeState.view === 'lms_selector') {
    return (
      <CampusSelectorView
        campuses={campuses}
        courses={activeCourses}
        portalData={portalData}
        loading={portalLoading}
        onSelectCampus={(slug) => handleOpenCampusPortal(slug)}
        onBackToLanding={handleBackToLanding}
        onOpenAdmin={handleOpenAdmin}
      />
    );
  }

  if (routeState.view === 'lms') {
    return (
      <LMSPortalView
        campus={activeCampus}
        allCampuses={campuses}
        courses={activeCourses}
        portalData={portalData}
        portalLoading={portalLoading}
        activeCourseId={lmsState.lastCourseId}
        activeLessonId={lmsState.lastLessonId}
        completedLessonIds={lmsState.completedLessonIds}
        quizResults={lmsState.quizResults}
        lessonNotes={lmsState.lessonNotes}
        onSelectCourse={handleSelectCourse}
        onSelectLesson={handleSelectLesson}
        onToggleLessonComplete={handleToggleLessonComplete}
        onAnswerQuiz={handleAnswerQuiz}
        onResetQuiz={handleResetQuiz}
        onUpdateNote={handleUpdateNote}
        onResetAllProgress={handleResetAllProgress}
        onRefreshPortalData={refreshPortalData}
        onSelectCampus={(slug) => handleOpenCampusPortal(slug)}
        onOpenCampusSelector={() => handleOpenLMS()}
        onBackToLanding={handleBackToLanding}
        onOpenAdmin={handleOpenAdmin}
      />
    );
  }

  return (
    <LandingView
      profile={siteData.profile}
      metrics={siteData.metrics}
      activities={siteData.activities}
      projects={siteData.projects}
      pillars={siteData.pillars}
      testimonials={siteData.testimonials}
      onSubmitInquiry={submitContactInquiry}
      onOpenLMS={handleOpenLMS}
      onOpenAdmin={handleOpenAdmin}
      completedCount={lmsState.completedLessonIds.length}
      totalLessonCount={totalLessonCount}
    />
  );
}
