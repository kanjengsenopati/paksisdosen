import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  Building2,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Cloud,
  Copy,
  Database,
  Download,
  Globe,
  Inbox,
  Layers,
  LogOut,
  Menu,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  ActivityCategory,
  CurriculumPillar,
  EDUCATOR_PROFILE,
  LMSCourse,
  PortfolioProject,
  ProjectSector,
  ProjectVisualVariant,
  SiteProfile,
  TeachingActivity,
  TeachingMetric,
  Testimonial,
} from '../data/teachingData';
import { auth, googleProvider, resolvedFirebaseConfig } from '../lib/firebase';
import {
  addAdminWhitelistEntry,
  AdminWhitelistEntry,
  autoBootstrapCloudDatabaseIfNeeded,
  BootstrapProgress,
  CloudSiteData,
  ContactInquiry,
  deleteContactInquiryFromCloud,
  deleteCurriculumPillarFromCloud,
  deleteLMSCourseFromCloud,
  deletePortfolioProjectFromCloud,
  deleteTeachingActivityFromCloud,
  deleteTestimonialFromCloud,
  InquiryStatus,
  listAdminWhitelist,
  listContactInquiries,
  PRIMARY_ADMIN_EMAIL,
  removeAdminWhitelistEntry,
  saveCurriculumPillarToCloud,
  saveLMSCourseToCloud,
  savePortfolioProjectToCloud,
  saveSiteProfileToCloud,
  saveTeachingActivityToCloud,
  saveTestimonialToCloud,
  seedAllDefaultContentToCloud,
  seedPipKalk3CourseToCloud,
  updateContactInquiryInCloud,
  verifyAdminAccess,
} from '../services/firestoreContent';
import {
  autoBootstrapPortalIfNeeded,
  DEFAULT_PORTAL_CAMPUSES,
  getTaskCellForSubmission,
  loadPortalDataset,
  PortalDataset,
} from '../services/portalTugasService';
import { compressPortraitFileToDataUrl } from '../utils/imageUpload';
import {
  editorHtmlToParagraphs,
  paragraphsToEditorHtml,
} from '../utils/richText';
import { AdminCampusManager } from './AdminCampusManager';
import { AdminLMSEditor } from './AdminLMSEditor';
import { AdminPortalReviewPanel } from './AdminPortalReviewPanel';
import { ResilientImage } from './ResilientImage';
import { RichTextEditor } from './RichTextEditor';

type AdminTab =
  | 'ringkasan'
  | 'profil'
  | 'aktivitas'
  | 'portofolio'
  | 'kurikulum'
  | 'lms'
  | 'kampus'
  | 'review_tugas'
  | 'peserta_kelas'
  | 'kontak'
  | 'pengaturan';

interface AdminPanelViewProps {
  siteData: CloudSiteData;
  onRefreshSiteData: () => Promise<void>;
  onBackToPublic: () => void;
}

const ACTIVITY_CATEGORIES: ActivityCategory[] = [
  'Perkuliahan',
  'Pelatihan Khusus',
  'Bootcamp',
  'Lokakarya',
  'Mentoring',
];

const PROJECT_SECTORS: ProjectSector[] = [
  'ERP, HRM & Pendidikan',
  'Konstruksi & Properti',
  'Publikasi & Hospitality',
  'Retail & PoS',
];

const VISUAL_VARIANTS: { value: ProjectVisualVariant; label: string }[] = [
  { value: 'hrm', label: 'HRM Web & Mobile' },
  { value: 'erp', label: 'ERP Dashboard' },
  { value: 'construction', label: 'Konstruksi & RAB' },
  { value: 'property', label: 'Properti & Kavling' },
  { value: 'hotel', label: 'Hospitality & Hotel' },
  { value: 'journal', label: 'Publikasi Jurnal' },
  { value: 'pos', label: 'Retail & PoS Kasir' },
];

const TAB_TITLES: Record<AdminTab, string> = {
  ringkasan: 'Ringkasan & Sinkronisasi Cloud',
  profil: 'Profil, Riwayat & Metrik',
  aktivitas: 'Aktivitas Mengajar',
  portofolio: 'Portofolio Proyek',
  kurikulum: 'Kurikulum & Testimoni',
  lms: 'Kuliah & Materi LMS',
  kampus: 'Konfigurasi Kampus & Tugas',
  review_tugas: 'Review Tugas Kampus',
  peserta_kelas: 'Kelas & Peserta Portal',
  kontak: 'Kotak Masuk Kontak',
  pengaturan: 'Akses Admin & Deploy Vercel',
};

function formatDateTime(ms: number): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(ms));
  } catch {
    return '-';
  }
}

export function AdminPanelView({
  siteData,
  onRefreshSiteData,
  onBackToPublic,
}: AdminPanelViewProps) {
  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthorizedAdmin, setIsAuthorizedAdmin] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('ringkasan');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [bannerNotice, setBannerNotice] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Inquiries & Whitelist (Admin-only)
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);
  const [inquiriesLoading, setInquiriesLoading] = useState(false);
  const [inquiryFilter, setInquiryFilter] = useState<'semua' | InquiryStatus>('semua');
  const [selectedInquiryId, setSelectedInquiryId] = useState<string | null>(null);
  const [inquiryNoteDraft, setInquiryNoteDraft] = useState('');
  const [inquiryStatusDraft, setInquiryStatusDraft] = useState<InquiryStatus>('baru');

  const [whitelist, setWhitelist] = useState<AdminWhitelistEntry[]>([]);
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminLabel, setNewAdminLabel] = useState('');

  // Portal Tugas & Peserta state
  const [portalData, setPortalData] = useState<PortalDataset>({
    campuses: DEFAULT_PORTAL_CAMPUSES,
    classes: [],
    participants: [],
    submissions: [],
  });
  const [portalLoading, setPortalLoading] = useState(false);

  // Seeding & Vercel env generator state
  const bootstrapAttemptedRef = useRef(false);
  const [bootstrapProgress, setBootstrapProgress] =
    useState<BootstrapProgress | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [confirmOverwriteSeed, setConfirmOverwriteSeed] = useState(false);
  const [copiedEnv, setCopiedEnv] = useState(false);
  const [copiedDomain, setCopiedDomain] = useState(false);

  // Profile & Metrics draft
  const [profileDraft, setProfileDraft] = useState<SiteProfile>(siteData.profile);
  const [metricsDraft, setMetricsDraft] = useState<TeachingMetric[]>(siteData.metrics);
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingPortrait, setUploadingPortrait] = useState(false);

  // Activities state
  const [activitySearch, setActivitySearch] = useState('');
  const [editingActivity, setEditingActivity] = useState<TeachingActivity | null>(null);
  const [savingActivity, setSavingActivity] = useState(false);
  const [confirmDeleteActivityId, setConfirmDeleteActivityId] = useState<string | null>(null);

  // Projects state
  const [projectSearch, setProjectSearch] = useState('');
  const [editingProject, setEditingProject] = useState<PortfolioProject | null>(null);
  const [savingProject, setSavingProject] = useState(false);
  const [confirmDeleteProjectId, setConfirmDeleteProjectId] = useState<string | null>(null);

  // Curriculum & Testimonials state
  const [editingPillar, setEditingPillar] = useState<CurriculumPillar | null>(null);
  const [savingPillar, setSavingPillar] = useState(false);
  const [confirmDeletePillarId, setConfirmDeletePillarId] = useState<string | null>(null);

  const [editingTestimonial, setEditingTestimonial] = useState<Testimonial | null>(null);
  const [savingTestimonial, setSavingTestimonial] = useState(false);
  const [confirmDeleteTestimonialId, setConfirmDeleteTestimonialId] = useState<string | null>(null);

  useEffect(() => {
    setProfileDraft(siteData.profile);
    setMetricsDraft(siteData.metrics);
  }, [siteData.profile, siteData.metrics]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        const ok = await verifyAdminAccess(user.email, user.emailVerified);
        setIsAuthorizedAdmin(ok);
      } else {
        setIsAuthorizedAdmin(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const loadAdminPrivateCollections = async () => {
    setInquiriesLoading(true);
    try {
      const [inqList, whiteListEntries] = await Promise.all([
        listContactInquiries(),
        listAdminWhitelist(),
      ]);
      setInquiries(inqList);
      setWhitelist(whiteListEntries);
      if (inqList.length > 0 && !selectedInquiryId) {
        setSelectedInquiryId(inqList[0].id);
        setInquiryStatusDraft(inqList[0].status);
        setInquiryNoteDraft(inqList[0].adminNote);
      }
    } catch (error) {
      setBannerNotice({
        type: 'error',
        text:
          error instanceof Error
            ? 'Gagal memuat kotak masuk atau daftar admin dari Firestore.'
            : 'Terjadi kesalahan saat memuat data admin.',
      });
    } finally {
      setInquiriesLoading(false);
    }
  };

  const loadPortalAdminData = async () => {
    setPortalLoading(true);
    try {
      const ds = await loadPortalDataset();
      setPortalData(ds);
    } catch (error) {
      console.warn('Gagal memuat data portal tugas di admin:', error);
    } finally {
      setPortalLoading(false);
    }
  };

  useEffect(() => {
    if (authReady && isAuthorizedAdmin) {
      void loadAdminPrivateCollections();
      void loadPortalAdminData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, isAuthorizedAdmin]);

  useEffect(() => {
    if (
      !authReady ||
      !isAuthorizedAdmin ||
      !currentUser ||
      bootstrapAttemptedRef.current
    ) {
      return;
    }
    bootstrapAttemptedRef.current = true;

    let cancelled = false;
    const runBackgroundBootstrap = async () => {
      try {
        const adminMail = currentUser.email || PRIMARY_ADMIN_EMAIL;
        const result = await autoBootstrapCloudDatabaseIfNeeded(
          adminMail,
          siteData.cloudSyncedSections,
          (prog) => {
            if (!cancelled) {
              setBootstrapProgress(prog);
            }
          },
        );

        const portalRes = await autoBootstrapPortalIfNeeded(adminMail, (prog) => {
          if (!cancelled) {
            setBootstrapProgress(prog);
          }
        });

        if (!cancelled) {
          setBootstrapProgress(null);
          if (!result.alreadyInitialized || !portalRes.alreadyInitialized) {
            await Promise.all([
              onRefreshSiteData(),
              loadAdminPrivateCollections(),
              loadPortalAdminData(),
            ]);
            const totalCreated = result.createdDocs + portalRes.createdDocs;
            if (totalCreated > 0) {
              setBannerNotice({
                type: 'success',
                text: !result.alreadyInitialized
                  ? `Database Firestore selesai diisi otomatis di latar (${totalCreated} dokumen termasuk kelas & contoh portal tugas).`
                  : `Kelas bawaan & contoh taruna Portal Tugas berhasil diisi otomatis di latar (${portalRes.createdDocs} dokumen).`,
              });
            }
          }
        }
      } catch (error) {
        if (!cancelled) {
          setBootstrapProgress(null);
          setBannerNotice({
            type: 'error',
            text:
              error instanceof Error
                ? `Gagal menginisialisasi database otomatis: ${error.message}`
                : 'Gagal menginisialisasi database otomatis di latar.',
          });
        }
      }
    };

    void runBackgroundBootstrap();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, isAuthorizedAdmin, currentUser]);

  const handleGoogleLogin = async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes('auth/unauthorized-domain')) {
        setAuthError(
          'Domain ini belum terdaftar di Authorized Domains pada Firebase Authentication console.',
        );
      } else if (msg.includes('auth/popup-closed-by-user')) {
        setAuthError('Jendela login Google ditutup sebelum selesai.');
      } else {
        setAuthError(`Gagal masuk dengan Google: ${msg}`);
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    bootstrapAttemptedRef.current = false;
    setBootstrapProgress(null);
    setIsAuthorizedAdmin(false);
    setInquiries([]);
    setWhitelist([]);
  };

  const handleSeedCloud = async (overwriteAll: boolean) => {
    setSeeding(true);
    setBannerNotice(null);
    try {
      const count = await seedAllDefaultContentToCloud(
        siteData.cloudSyncedSections,
        overwriteAll,
      );
      await onRefreshSiteData();
      setConfirmOverwriteSeed(false);
      setBannerNotice({
        type: 'success',
        text:
          count > 0
            ? `${count} entitas konten berhasil disinkronkan ke Firebase Firestore.`
            : 'Seluruh bagian konten sudah tersimpan di Firestore.',
      });
    } catch (error) {
      setBannerNotice({
        type: 'error',
        text:
          error instanceof Error
            ? error.message
            : 'Gagal menyinkronkan data bawaan ke Firestore.',
      });
    } finally {
      setSeeding(false);
    }
  };

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    setBannerNotice(null);
    try {
      await saveSiteProfileToCloud(profileDraft, metricsDraft);
      await onRefreshSiteData();
      setBannerNotice({
        type: 'success',
        text: 'Profil, riwayat mengajar, riwayat pendidikan, dan metrik berhasil disimpan ke cloud.',
      });
    } catch (error) {
      setBannerNotice({
        type: 'error',
        text: error instanceof Error ? error.message : 'Gagal menyimpan profil.',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUploadPortraitFile = async (file: File) => {
    setUploadingPortrait(true);
    setBannerNotice(null);
    try {
      const compressed = await compressPortraitFileToDataUrl(file);
      const nextProfile: SiteProfile = {
        ...profileDraft,
        portraitUrl: compressed.dataUrl,
      };
      setProfileDraft(nextProfile);

      if (isAuthorizedAdmin) {
        await saveSiteProfileToCloud(nextProfile, metricsDraft);
        await onRefreshSiteData();
        setBannerNotice({
          type: 'success',
          text: `Foto profil dikompresi (${Math.round(compressed.byteLength / 1024)} KB) dan otomatis disimpan ke Firestore serta diperbarui di halaman publik.`,
        });
      } else {
        setBannerNotice({
          type: 'success',
          text: `Foto profil berhasil dimuat (${Math.round(compressed.byteLength / 1024)} KB).`,
        });
      }
    } catch (error) {
      setBannerNotice({
        type: 'error',
        text:
          error instanceof Error
            ? error.message
            : 'Gagal mengunggah dan menyimpan foto profil.',
      });
    } finally {
      setUploadingPortrait(false);
    }
  };

  const handleSaveActivity = async () => {
    if (!editingActivity) return;
    if (!editingActivity.title.trim() || !editingActivity.partner.trim()) {
      setBannerNotice({
        type: 'error',
        text: 'Judul dan mitra aktivitas wajib diisi.',
      });
      return;
    }

    setSavingActivity(true);
    setBannerNotice(null);
    try {
      const existingIdx = siteData.activities.findIndex(
        (a) => a.id === editingActivity.id,
      );
      const sortOrder =
        existingIdx >= 0 ? existingIdx + 1 : siteData.activities.length + 1;
      await saveTeachingActivityToCloud(editingActivity, sortOrder);
      await onRefreshSiteData();
      setEditingActivity(null);
      setBannerNotice({
        type: 'success',
        text: 'Aktivitas mengajar berhasil disimpan ke Firestore.',
      });
    } catch (error) {
      setBannerNotice({
        type: 'error',
        text: error instanceof Error ? error.message : 'Gagal menyimpan aktivitas.',
      });
    } finally {
      setSavingActivity(false);
    }
  };

  const handleDeleteActivity = async (id: string) => {
    setSavingActivity(true);
    try {
      await deleteTeachingActivityFromCloud(id);
      await onRefreshSiteData();
      setConfirmDeleteActivityId(null);
      if (editingActivity?.id === id) setEditingActivity(null);
      setBannerNotice({
        type: 'success',
        text: 'Aktivitas berhasil dihapus dari Firestore.',
      });
    } catch (error) {
      setBannerNotice({
        type: 'error',
        text: error instanceof Error ? error.message : 'Gagal menghapus aktivitas.',
      });
    } finally {
      setSavingActivity(false);
    }
  };

  const handleSaveProject = async () => {
    if (!editingProject) return;
    if (!editingProject.title.trim() || !editingProject.client.trim()) {
      setBannerNotice({
        type: 'error',
        text: 'Judul proyek dan nama klien wajib diisi.',
      });
      return;
    }

    setSavingProject(true);
    setBannerNotice(null);
    try {
      const existingIdx = siteData.projects.findIndex(
        (p) => p.id === editingProject.id,
      );
      const sortOrder =
        existingIdx >= 0 ? existingIdx + 1 : siteData.projects.length + 1;
      await savePortfolioProjectToCloud(editingProject, sortOrder);
      await onRefreshSiteData();
      setEditingProject(null);
      setBannerNotice({
        type: 'success',
        text: 'Portofolio proyek berhasil disimpan ke Firestore.',
      });
    } catch (error) {
      setBannerNotice({
        type: 'error',
        text: error instanceof Error ? error.message : 'Gagal menyimpan proyek.',
      });
    } finally {
      setSavingProject(false);
    }
  };

  const handleDeleteProject = async (id: string) => {
    setSavingProject(true);
    try {
      await deletePortfolioProjectFromCloud(id);
      await onRefreshSiteData();
      setConfirmDeleteProjectId(null);
      if (editingProject?.id === id) setEditingProject(null);
      setBannerNotice({
        type: 'success',
        text: 'Portofolio proyek berhasil dihapus dari Firestore.',
      });
    } catch (error) {
      setBannerNotice({
        type: 'error',
        text: error instanceof Error ? error.message : 'Gagal menghapus proyek.',
      });
    } finally {
      setSavingProject(false);
    }
  };

  const handleSavePillar = async () => {
    if (!editingPillar) return;
    setSavingPillar(true);
    setBannerNotice(null);
    try {
      const idx = siteData.pillars.findIndex((p) => p.id === editingPillar.id);
      await saveCurriculumPillarToCloud(
        editingPillar,
        idx >= 0 ? idx + 1 : siteData.pillars.length + 1,
      );
      await onRefreshSiteData();
      setEditingPillar(null);
      setBannerNotice({
        type: 'success',
        text: 'Pilar kurikulum berhasil disimpan ke Firestore.',
      });
    } catch (error) {
      setBannerNotice({
        type: 'error',
        text: error instanceof Error ? error.message : 'Gagal menyimpan pilar.',
      });
    } finally {
      setSavingPillar(false);
    }
  };

  const handleDeletePillar = async (id: string) => {
    setSavingPillar(true);
    try {
      await deleteCurriculumPillarFromCloud(id);
      await onRefreshSiteData();
      setConfirmDeletePillarId(null);
      setBannerNotice({
        type: 'success',
        text: 'Pilar kurikulum berhasil dihapus.',
      });
    } catch (error) {
      setBannerNotice({
        type: 'error',
        text: error instanceof Error ? error.message : 'Gagal menghapus pilar.',
      });
    } finally {
      setSavingPillar(false);
    }
  };

  const handleSaveTestimonial = async () => {
    if (!editingTestimonial) return;
    setSavingTestimonial(true);
    setBannerNotice(null);
    try {
      const idx = siteData.testimonials.findIndex(
        (t) => t.id === editingTestimonial.id,
      );
      await saveTestimonialToCloud(
        editingTestimonial,
        idx >= 0 ? idx + 1 : siteData.testimonials.length + 1,
      );
      await onRefreshSiteData();
      setEditingTestimonial(null);
      setBannerNotice({
        type: 'success',
        text: 'Testimoni berhasil disimpan ke Firestore.',
      });
    } catch (error) {
      setBannerNotice({
        type: 'error',
        text: error instanceof Error ? error.message : 'Gagal menyimpan testimoni.',
      });
    } finally {
      setSavingTestimonial(false);
    }
  };

  const handleDeleteTestimonial = async (id: string) => {
    setSavingTestimonial(true);
    try {
      await deleteTestimonialFromCloud(id);
      await onRefreshSiteData();
      setConfirmDeleteTestimonialId(null);
      setBannerNotice({
        type: 'success',
        text: 'Testimoni berhasil dihapus.',
      });
    } catch (error) {
      setBannerNotice({
        type: 'error',
        text: error instanceof Error ? error.message : 'Gagal menghapus testimoni.',
      });
    } finally {
      setSavingTestimonial(false);
    }
  };

  const handleSelectInquiry = (inq: ContactInquiry) => {
    setSelectedInquiryId(inq.id);
    setInquiryStatusDraft(inq.status);
    setInquiryNoteDraft(inq.adminNote);
  };

  const handleUpdateInquiry = async () => {
    if (!selectedInquiryId) return;
    try {
      await updateContactInquiryInCloud(
        selectedInquiryId,
        inquiryStatusDraft,
        inquiryNoteDraft,
      );
      await loadAdminPrivateCollections();
      setBannerNotice({
        type: 'success',
        text: 'Status dan catatan pesan kontak berhasil diperbarui.',
      });
    } catch (error) {
      setBannerNotice({
        type: 'error',
        text: error instanceof Error ? error.message : 'Gagal memperbarui pesan.',
      });
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    try {
      await deleteContactInquiryFromCloud(id);
      setSelectedInquiryId(null);
      await loadAdminPrivateCollections();
      setBannerNotice({
        type: 'success',
        text: 'Pesan kontak berhasil dihapus dari kotak masuk.',
      });
    } catch (error) {
      setBannerNotice({
        type: 'error',
        text: error instanceof Error ? error.message : 'Gagal menghapus pesan.',
      });
    }
  };

  const handleAddWhitelist = async () => {
    const email = newAdminEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setBannerNotice({
        type: 'error',
        text: 'Masukkan alamat email Google yang valid.',
      });
      return;
    }
    try {
      await addAdminWhitelistEntry(
        email,
        newAdminLabel.trim() || 'Admin Kolaborator',
        currentUser?.email || PRIMARY_ADMIN_EMAIL,
      );
      setNewAdminEmail('');
      setNewAdminLabel('');
      await loadAdminPrivateCollections();
      setBannerNotice({
        type: 'success',
        text: `Email ${email} ditambahkan ke daftar whitelist admin.`,
      });
    } catch (error) {
      setBannerNotice({
        type: 'error',
        text: error instanceof Error ? error.message : 'Gagal menambahkan whitelist.',
      });
    }
  };

  const handleRemoveWhitelist = async (email: string) => {
    try {
      await removeAdminWhitelistEntry(email);
      await loadAdminPrivateCollections();
      setBannerNotice({
        type: 'success',
        text: `Email ${email} dihapus dari daftar whitelist.`,
      });
    } catch (error) {
      setBannerNotice({
        type: 'error',
        text: error instanceof Error ? error.message : 'Gagal menghapus whitelist.',
      });
    }
  };

  // Loading auth state
  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] px-6 text-[#111827]">
        <div className="w-full max-w-md border border-neutral-200 bg-white p-8 text-center">
          <p className="font-mono text-xs text-neutral-500">
            Memeriksa sesi autentikasi...
          </p>
        </div>
      </div>
    );
  }

  // Not signed in -> Google Login Gate
  if (!currentUser) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] px-6 py-12 text-[#111827]">
        <div className="w-full max-w-md border border-neutral-200 bg-white p-8">
          <div className="mb-6 flex items-center justify-between border-b border-neutral-200 pb-4">
            <span className="text-sm font-semibold text-neutral-900">
              Admin Panel CMS
            </span>
            <button
              type="button"
              onClick={onBackToPublic}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600 hover:text-neutral-900"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Beranda</span>
            </button>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-neutral-900">
            Masuk sebagai Administrator
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-neutral-600">
            Gunakan akun Google yang terdaftar dalam daftar whitelist admin untuk
            mengelola seluruh konten halaman publik, materi LMS, dan kotak masuk
            undangan mengajar.
          </p>

          {authError && (
            <div
              role="alert"
              className="mt-4 border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
            >
              {authError}
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={signingIn}
            className="mt-6 flex w-full items-center justify-center gap-2.5 bg-[#1D4ED8] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1E40AF] disabled:opacity-60"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>{signingIn ? 'Membuka Login Google...' : 'Masuk dengan Google'}</span>
          </button>

          <p className="mt-4 text-xs text-neutral-500">
            Akses dilindungi verifikasi email Google dan aturan keamanan Firebase
            Firestore.
          </p>
        </div>
      </div>
    );
  }

  // Signed in, but email not whitelisted
  if (!isAuthorizedAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] px-6 py-12 text-[#111827]">
        <div className="w-full max-w-md border border-neutral-200 bg-white p-8">
          <p className="font-mono text-xs font-medium text-red-700">
            Akses Dibatasi
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-neutral-900">
            Akun Belum Terdaftar sebagai Admin
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-neutral-700">
            Anda saat ini masuk sebagai{' '}
            <span className="font-mono text-xs font-semibold text-neutral-900">
              {currentUser.email}
            </span>
            . Akun ini tidak tercantum dalam whitelist administrator.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleLogout}
              className="bg-[#111827] px-4 py-2.5 text-sm font-medium text-white hover:bg-neutral-800"
            >
              Keluar &amp; Ganti Akun
            </button>
            <button
              type="button"
              onClick={onBackToPublic}
              className="border border-neutral-300 bg-white px-4 py-2.5 text-sm font-medium text-neutral-900 hover:border-neutral-900"
            >
              Kembali ke Halaman Publik
            </button>
          </div>
        </div>
      </div>
    );
  }

  const unreadCount = inquiries.filter((i) => i.status === 'baru').length;
  const filteredInquiries =
    inquiryFilter === 'semua'
      ? inquiries
      : inquiries.filter((i) => i.status === inquiryFilter);
  const selectedInquiry =
    filteredInquiries.find((i) => i.id === selectedInquiryId) ||
    filteredInquiries[0] ||
    null;

  const filteredActivities = siteData.activities.filter(
    (a) =>
      a.title.toLowerCase().includes(activitySearch.toLowerCase()) ||
      a.partner.toLowerCase().includes(activitySearch.toLowerCase()) ||
      a.category.toLowerCase().includes(activitySearch.toLowerCase()),
  );

  const filteredProjects = siteData.projects.filter(
    (p) =>
      p.title.toLowerCase().includes(projectSearch.toLowerCase()) ||
      p.client.toLowerCase().includes(projectSearch.toLowerCase()) ||
      p.sector.toLowerCase().includes(projectSearch.toLowerCase()),
  );

  const allCloudSynced = Object.values(siteData.cloudSyncedSections).every(Boolean);

  const pendingReviewCount = portalData.submissions.reduce((acc, sub) => {
    const campus =
      portalData.campuses.find((c) => c.id === sub.campusId) ||
      DEFAULT_PORTAL_CAMPUSES[0];
    const pendingForStudent = campus.taskItems.filter((t) => {
      const cell = getTaskCellForSubmission(sub, t.key);
      return Boolean(cell.url) && cell.status === 'menunggu';
    }).length;
    return acc + pendingForStudent;
  }, 0);

  const navItems: {
    id: AdminTab;
    label: string;
    icon: typeof Database;
    count?: number;
  }[] = [
    { id: 'ringkasan', label: 'Ringkasan Cloud', icon: Database },
    { id: 'profil', label: 'Profil & Riwayat', icon: UserCheck },
    {
      id: 'aktivitas',
      label: 'Aktivitas Mengajar',
      icon: BookOpen,
      count: siteData.activities.length,
    },
    {
      id: 'portofolio',
      label: 'Portofolio Proyek',
      icon: Briefcase,
      count: siteData.projects.length,
    },
    { id: 'kurikulum', label: 'Kurikulum & Testimoni', icon: Layers },
    {
      id: 'lms',
      label: 'Kuliah & Materi LMS',
      icon: Cloud,
      count: siteData.courses.length,
    },
    {
      id: 'kampus',
      label: 'Kampus & Tugas',
      icon: Building2,
      count: portalData.campuses.length,
    },
    {
      id: 'review_tugas',
      label: 'Review Tugas',
      icon: ClipboardCheck,
      count: pendingReviewCount > 0 ? pendingReviewCount : undefined,
    },
    {
      id: 'peserta_kelas',
      label: 'Kelas & Peserta',
      icon: Users,
      count: portalData.participants.length,
    },
    {
      id: 'kontak',
      label: 'Kotak Masuk Kontak',
      icon: Inbox,
      count: unreadCount > 0 ? unreadCount : undefined,
    },
    { id: 'pengaturan', label: 'Admin & Vercel', icon: Globe },
  ];

  const renderSidebarNav = () => (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="border-b border-neutral-200 px-5 py-4">
          <p className="text-sm font-bold tracking-tight text-neutral-900">
            Admin Panel CMS
          </p>
          <p className="mt-0.5 truncate font-mono text-[11px] text-neutral-500">
            {currentUser.email}
          </p>
        </div>

        <nav aria-label="Menu Admin" className="space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                  setBannerNotice(null);
                }}
                className={`flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#1D4ED8] text-white'
                    : 'text-neutral-700 hover:bg-[#F1F0EC] hover:text-neutral-900'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.count === 'number' && (
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      active ? 'text-blue-100' : 'text-neutral-500'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-neutral-200 p-4 text-xs text-neutral-500">
        <p className="font-medium text-neutral-700">Database Cloud</p>
        <p className="mt-0.5 font-mono text-[11px] truncate">
          {resolvedFirebaseConfig.projectId}
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#111827]">
      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-neutral-200 bg-white lg:block">
          {renderSidebarNav()}
        </aside>

        {/* Mobile Drawer */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-black/40"
              onClick={() => setSidebarOpen(false)}
            />
            <aside className="relative z-10 w-64 border-r border-neutral-200 bg-white">
              <div className="flex justify-end border-b border-neutral-200 p-2">
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  aria-label="Tutup menu admin"
                  className="p-2 text-neutral-600"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              {renderSidebarNav()}
            </aside>
          </div>
        )}

        {/* Main Workspace */}
        <div className="flex flex-1 flex-col min-w-0">
          {/* Top Breadcrumb Bar */}
          <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-neutral-200 bg-white px-5 py-3.5 sm:px-8">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Buka menu admin"
                className="flex h-9 w-9 items-center justify-center border border-neutral-200 text-neutral-700 lg:hidden shrink-0"
              >
                <Menu className="h-4 w-4" aria-hidden="true" />
              </button>
              <div className="flex items-center gap-2 text-sm truncate">
                <span className="text-neutral-500 hidden sm:inline">
                  Admin Panel
                </span>
                <span className="text-neutral-400 hidden sm:inline">/</span>
                <span className="font-semibold text-neutral-900 truncate">
                  {TAB_TITLES[activeTab]}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={onBackToPublic}
                className="inline-flex items-center gap-1.5 border border-neutral-300 bg-white px-3.5 py-2 text-xs font-medium text-neutral-900 hover:border-neutral-900 whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Lihat Halaman Publik</span>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 bg-[#111827] px-3.5 py-2 text-xs font-medium text-white hover:bg-neutral-800 whitespace-nowrap shrink-0"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Keluar</span>
              </button>
            </div>
          </header>

          <main className="flex-1 p-5 sm:p-8">
            <div className="mx-auto max-w-5xl space-y-6">
              {bootstrapProgress && (
                <div
                  role="status"
                  className="border border-[#1D4ED8]/30 bg-white px-4 py-3 text-xs text-neutral-800"
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-medium text-[#1D4ED8]">
                      Menyiapkan database Firebase Firestore di latar:{' '}
                      {bootstrapProgress.label}
                    </span>
                    <span className="font-mono text-[11px] tabular-nums text-neutral-600">
                      {bootstrapProgress.done}/{bootstrapProgress.total}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden bg-neutral-100">
                    <div
                      className="h-full bg-[#1D4ED8] transition-transform duration-150"
                      style={{
                        width: `${
                          bootstrapProgress.total > 0
                            ? Math.round(
                                (bootstrapProgress.done / bootstrapProgress.total) *
                                  100,
                              )
                            : 100
                        }%`,
                      }}
                    />
                  </div>
                </div>
              )}
              {bannerNotice && (
                <div
                  role="status"
                  className={`flex items-center justify-between gap-4 border px-4 py-3 text-xs font-medium ${
                    bannerNotice.type === 'success'
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                      : 'border-red-300 bg-red-50 text-red-700'
                  }`}
                >
                  <span>{bannerNotice.text}</span>
                  <button
                    type="button"
                    onClick={() => setBannerNotice(null)}
                    aria-label="Tutup pemberitahuan"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}

              {/* TAB 1: RINGKASAN & CLOUD */}
              {activeTab === 'ringkasan' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 border border-neutral-200 bg-white sm:grid-cols-4">
                    <div className="border-b border-r border-neutral-200 p-5 sm:border-b-0">
                      <p className="text-xs text-neutral-500">Aktivitas</p>
                      <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-neutral-900">
                        {siteData.activities.length}
                      </p>
                    </div>
                    <div className="border-b border-neutral-200 p-5 sm:border-b-0 sm:border-r">
                      <p className="text-xs text-neutral-500">Portofolio</p>
                      <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-neutral-900">
                        {siteData.projects.length}
                      </p>
                    </div>
                    <div className="border-r border-neutral-200 p-5">
                      <p className="text-xs text-neutral-500">Kuliah LMS</p>
                      <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-neutral-900">
                        {siteData.courses.length}
                      </p>
                    </div>
                    <div className="p-5">
                      <p className="text-xs text-neutral-500">Pesan Baru</p>
                      <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#1D4ED8]">
                        {unreadCount}
                      </p>
                    </div>
                  </div>

                  {/* Cloud Sync Panel */}
                  <div className="border border-neutral-200 bg-white p-6">
                    <div className="flex flex-col justify-between gap-4 border-b border-neutral-200 pb-4 sm:flex-row sm:items-center">
                      <div>
                        <h2 className="text-base font-semibold text-neutral-900">
                          Status Sinkronisasi Firebase Firestore
                        </h2>
                        <p className="mt-1 text-xs text-neutral-600">
                          Database berjalan tanpa cold-start. Bagian yang belum ada di
                          Firestore otomatis memakai data bawaan sampai disinkronkan.
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2 shrink-0">
                        {!allCloudSynced && (
                          <button
                            type="button"
                            onClick={() => handleSeedCloud(false)}
                            disabled={seeding}
                            className="inline-flex items-center gap-1.5 bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] disabled:opacity-60"
                          >
                            <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              {seeding
                                ? 'Menyinkronkan...'
                                : 'Impor Data Bawaan ke Cloud'}
                            </span>
                          </button>
                        )}
                        {confirmOverwriteSeed ? (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleSeedCloud(true)}
                              disabled={seeding}
                              className="bg-amber-600 px-3 py-2 text-xs font-semibold text-white hover:bg-amber-700"
                            >
                              Ya, Reset ke Bawaan
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmOverwriteSeed(false)}
                              className="border border-neutral-300 px-3 py-2 text-xs font-medium text-neutral-700"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmOverwriteSeed(true)}
                            disabled={seeding}
                            className="inline-flex items-center gap-1.5 border border-neutral-300 bg-white px-3.5 py-2 text-xs font-medium text-neutral-700 hover:border-neutral-900"
                          >
                            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Reset Data Bawaan</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 grid gap-3 sm:grid-cols-3">
                      {[
                        {
                          label: 'Profil & Riwayat',
                          synced: siteData.cloudSyncedSections.profile,
                        },
                        {
                          label: 'Aktivitas Mengajar',
                          synced: siteData.cloudSyncedSections.activities,
                        },
                        {
                          label: 'Portofolio Proyek',
                          synced: siteData.cloudSyncedSections.projects,
                        },
                        {
                          label: 'Pilar Kurikulum',
                          synced: siteData.cloudSyncedSections.pillars,
                        },
                        {
                          label: 'Testimoni',
                          synced: siteData.cloudSyncedSections.testimonials,
                        },
                        {
                          label: 'Kuliah & Materi LMS',
                          synced: siteData.cloudSyncedSections.courses,
                        },
                      ].map((row) => (
                        <div
                          key={row.label}
                          className="flex items-center justify-between border border-neutral-200 px-3.5 py-2.5 text-xs"
                        >
                          <span className="font-medium text-neutral-800">
                            {row.label}
                          </span>
                          <span
                            className={`font-mono font-medium ${
                              row.synced ? 'text-emerald-700' : 'text-amber-700'
                            }`}
                          >
                            {row.synced ? 'Tersimpan di Cloud' : 'Fallback Lokal'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Latest Contact Inquiries Summary */}
                  <div className="border border-neutral-200 bg-white p-6">
                    <div className="mb-4 flex items-center justify-between">
                      <h2 className="text-base font-semibold text-neutral-900">
                        Pesan Undangan Mengajar Terbaru
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab('kontak')}
                        className="text-xs font-semibold text-[#1D4ED8] hover:underline"
                      >
                        Buka Kotak Masuk ({inquiries.length})
                      </button>
                    </div>

                    {inquiriesLoading ? (
                      <p className="text-xs text-neutral-500">Memuat pesan...</p>
                    ) : inquiries.length === 0 ? (
                      <p className="text-xs text-neutral-600">
                        Belum ada pesan masuk dari formulir kontak halaman publik.
                      </p>
                    ) : (
                      <div className="divide-y divide-neutral-200 border-t border-neutral-200">
                        {inquiries.slice(0, 4).map((inq) => (
                          <div
                            key={inq.id}
                            className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs"
                          >
                            <div>
                              <span className="font-semibold text-neutral-900">
                                {inq.name}
                              </span>{' '}
                              <span className="text-neutral-500">
                                ({inq.organization || inq.email})
                              </span>
                              <p className="mt-0.5 text-neutral-600 line-clamp-1">
                                {inq.collaborationType} — {inq.message}
                              </p>
                            </div>
                            <span className="font-mono text-[11px] uppercase text-neutral-600">
                              {inq.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: PROFIL, RIWAYAT & METRIK */}
              {activeTab === 'profil' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b border-neutral-200 pb-4">
                    <div>
                      <h2 className="text-lg font-semibold text-neutral-900">
                        Profil Pendidik, Riwayat &amp; Metrik
                      </h2>
                      <p className="text-xs text-neutral-600">
                        Perubahan di sini langsung tampil di bagian atas dan Tentang pada halaman publik.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleSaveProfile}
                      disabled={savingProfile}
                      className="inline-flex items-center gap-1.5 bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] disabled:opacity-60"
                    >
                      <Save className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{savingProfile ? 'Menyimpan...' : 'Simpan Profil'}</span>
                    </button>
                  </div>

                  <div className="grid gap-4 border border-neutral-200 bg-white p-6 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-neutral-800">
                        Nama Lengkap &amp; Gelar
                      </label>
                      <input
                        type="text"
                        value={profileDraft.name}
                        onChange={(e) =>
                          setProfileDraft((p) => ({ ...p, name: e.target.value }))
                        }
                        className="w-full border border-neutral-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-neutral-800">
                        Kota / Basis
                      </label>
                      <input
                        type="text"
                        value={profileDraft.city}
                        onChange={(e) =>
                          setProfileDraft((p) => ({ ...p, city: e.target.value }))
                        }
                        className="w-full border border-neutral-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-semibold text-neutral-800">
                        Baris Kicker Hero
                      </label>
                      <input
                        type="text"
                        value={profileDraft.heroKicker}
                        onChange={(e) =>
                          setProfileDraft((p) => ({
                            ...p,
                            heroKicker: e.target.value,
                          }))
                        }
                        className="w-full border border-neutral-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-semibold text-neutral-800">
                        Judul Utama Hero
                      </label>
                      <input
                        type="text"
                        value={profileDraft.heroTitle}
                        onChange={(e) =>
                          setProfileDraft((p) => ({
                            ...p,
                            heroTitle: e.target.value,
                          }))
                        }
                        className="w-full border border-neutral-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-semibold text-neutral-800">
                        Deskripsi Hero
                      </label>
                      <RichTextEditor
                        value={profileDraft.heroDescription}
                        onChange={(html) =>
                          setProfileDraft((p) => ({
                            ...p,
                            heroDescription: html,
                          }))
                        }
                        minHeightClass="min-h-[96px]"
                        placeholder="Ringkasan kiprah dan fokus keahlian pada bagian Hero..."
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-neutral-800">
                        Foto Potret (URL atau Unggah Berkas)
                      </label>
                      {(() => {
                        const isUploadedDataUrl =
                          profileDraft.portraitUrl.startsWith('data:image/');
                        const isCorruptedTruncatedDataUrl =
                          isUploadedDataUrl && profileDraft.portraitUrl.length <= 500;
                        return (
                          <>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={isUploadedDataUrl ? '' : profileDraft.portraitUrl}
                                onChange={(e) =>
                                  setProfileDraft((p) => ({
                                    ...p,
                                    portraitUrl: e.target.value,
                                  }))
                                }
                                placeholder={
                                  isUploadedDataUrl
                                    ? 'Foto tersimpan dari unggahan perangkat (tempel https://... untuk mengganti)'
                                    : 'https://... atau unggah berkas'
                                }
                                className="flex-1 border border-neutral-300 px-3 py-2 font-mono text-xs"
                              />
                              <label
                                className={`inline-flex items-center gap-1.5 border border-neutral-300 bg-white px-3 py-2 text-xs font-semibold text-neutral-900 whitespace-nowrap ${
                                  uploadingPortrait
                                    ? 'cursor-wait opacity-60'
                                    : 'cursor-pointer hover:border-neutral-900'
                                }`}
                              >
                                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>
                                  {uploadingPortrait ? 'Memproses...' : 'Unggah Foto'}
                                </span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  disabled={uploadingPortrait}
                                  className="hidden"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    e.target.value = '';
                                    if (!file) return;
                                    void handleUploadPortraitFile(file);
                                  }}
                                />
                              </label>
                            </div>
                            <div className="mt-2.5 flex items-center justify-between gap-3 border border-neutral-200 bg-neutral-50/70 p-2.5">
                              <div className="flex items-center gap-3 min-w-0">
                                <ResilientImage
                                  src={profileDraft.portraitUrl}
                                  alt={profileDraft.portraitAlt || 'Pratinjau Foto'}
                                  compactFallback
                                  containerClassName="h-14 w-14 rounded-full border border-neutral-300 shrink-0"
                                  className="h-full w-full rounded-full object-cover object-top"
                                />
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-neutral-900">
                                    Pratinjau foto profil aktif
                                  </p>
                                  {isCorruptedTruncatedDataUrl ? (
                                    <p className="text-[11px] font-medium text-amber-700">
                                      Data foto sebelumnya terpotong. Silakan unggah ulang foto baru.
                                    </p>
                                  ) : isUploadedDataUrl ? (
                                    <p className="text-[11px] text-[#334155]">
                                      Foto perangkat terkompresi (
                                      {Math.max(
                                        1,
                                        Math.round(profileDraft.portraitUrl.length / 1024),
                                      )}{' '}
                                      KB)
                                    </p>
                                  ) : (
                                    <p className="truncate font-mono text-[11px] text-[#334155]">
                                      {profileDraft.portraitUrl || 'Belum ada URL foto'}
                                    </p>
                                  )}
                                </div>
                              </div>
                              {profileDraft.portraitUrl !== EDUCATOR_PROFILE.portraitUrl && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setProfileDraft((p) => ({
                                      ...p,
                                      portraitUrl: EDUCATOR_PROFILE.portraitUrl,
                                    }))
                                  }
                                  className="shrink-0 border border-neutral-300 bg-white px-2.5 py-1 text-[11px] font-medium text-[#334155] hover:border-neutral-900 hover:text-neutral-900"
                                >
                                  Reset Default
                                </button>
                              )}
                            </div>
                          </>
                        );
                      })()}
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-neutral-800">
                        Teks Alternatif Foto (Alt)
                      </label>
                      <input
                        type="text"
                        value={profileDraft.portraitAlt}
                        onChange={(e) =>
                          setProfileDraft((p) => ({
                            ...p,
                            portraitAlt: e.target.value,
                          }))
                        }
                        className="w-full border border-neutral-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-semibold text-neutral-800">
                        Narasi Bagian Tentang
                      </label>
                      <RichTextEditor
                        value={paragraphsToEditorHtml(profileDraft.aboutParagraphs)}
                        onChange={(html) =>
                          setProfileDraft((p) => ({
                            ...p,
                            aboutParagraphs: editorHtmlToParagraphs(html),
                          }))
                        }
                        minHeightClass="min-h-[150px]"
                        placeholder="Tulis narasi latar belakang mengajar, fokus riset, dan pelatihan..."
                      />
                    </div>
                  </div>

                  {/* Teaching History Editor */}
                  <div className="border border-neutral-200 bg-white p-6">
                    <div className="mb-4 flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-neutral-900">
                        Riwayat Mengajar
                      </h3>
                      <button
                        type="button"
                        onClick={() =>
                          setProfileDraft((p) => ({
                            ...p,
                            teachingHistory: [
                              ...p.teachingHistory,
                              {
                                number: String(p.teachingHistory.length + 1).padStart(
                                  2,
                                  '0',
                                ),
                                role: 'Dosen / Trainer',
                                institution: 'Nama Institusi',
                                period: '2026',
                              },
                            ],
                          }))
                        }
                        className="inline-flex items-center gap-1 border border-neutral-300 px-3 py-1.5 text-xs font-medium"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Tambah Baris</span>
                      </button>
                    </div>
                    <div className="space-y-3">
                      {profileDraft.teachingHistory.map((item, idx) => (
                        <div
                          key={idx}
                          className="grid gap-3 border border-neutral-200 p-3 sm:grid-cols-12"
                        >
                          <input
                            type="text"
                            value={item.number}
                            onChange={(e) =>
                              setProfileDraft((p) => ({
                                ...p,
                                teachingHistory: p.teachingHistory.map((row, i) =>
                                  i === idx ? { ...row, number: e.target.value } : row,
                                ),
                              }))
                            }
                            placeholder="01"
                            className="border border-neutral-300 px-2.5 py-1.5 font-mono text-xs sm:col-span-1"
                          />
                          <input
                            type="text"
                            value={item.role}
                            onChange={(e) =>
                              setProfileDraft((p) => ({
                                ...p,
                                teachingHistory: p.teachingHistory.map((row, i) =>
                                  i === idx ? { ...row, role: e.target.value } : row,
                                ),
                              }))
                            }
                            placeholder="Peran"
                            className="border border-neutral-300 px-2.5 py-1.5 text-xs sm:col-span-4"
                          />
                          <input
                            type="text"
                            value={item.institution}
                            onChange={(e) =>
                              setProfileDraft((p) => ({
                                ...p,
                                teachingHistory: p.teachingHistory.map((row, i) =>
                                  i === idx
                                    ? { ...row, institution: e.target.value }
                                    : row,
                                ),
                              }))
                            }
                            placeholder="Institusi"
                            className="border border-neutral-300 px-2.5 py-1.5 text-xs sm:col-span-4"
                          />
                          <input
                            type="text"
                            value={item.period}
                            onChange={(e) =>
                              setProfileDraft((p) => ({
                                ...p,
                                teachingHistory: p.teachingHistory.map((row, i) =>
                                  i === idx ? { ...row, period: e.target.value } : row,
                                ),
                              }))
                            }
                            placeholder="Periode"
                            className="border border-neutral-300 px-2.5 py-1.5 font-mono text-xs sm:col-span-2"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setProfileDraft((p) => ({
                                ...p,
                                teachingHistory: p.teachingHistory.filter(
                                  (_, i) => i !== idx,
                                ),
                              }))
                            }
                            aria-label="Hapus riwayat mengajar"
                            className="flex items-center justify-center text-red-600 hover:bg-red-50 sm:col-span-1"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Education History Editor */}
                  <div className="border border-neutral-200 bg-white p-6">
                    <div className="mb-4 flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-neutral-900">
                        Riwayat Pendidikan
                      </h3>
                      <button
                        type="button"
                        onClick={() =>
                          setProfileDraft((p) => ({
                            ...p,
                            educationHistory: [
                              ...p.educationHistory,
                              {
                                number: String(p.educationHistory.length + 1).padStart(
                                  2,
                                  '0',
                                ),
                                degree: 'S.Kom',
                                major: 'Program Studi',
                                institution: 'Nama Universitas',
                              },
                            ],
                          }))
                        }
                        className="inline-flex items-center gap-1 border border-neutral-300 px-3 py-1.5 text-xs font-medium"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Tambah Jenjang</span>
                      </button>
                    </div>
                    <div className="space-y-3">
                      {profileDraft.educationHistory.map((edu, idx) => (
                        <div
                          key={idx}
                          className="grid gap-3 border border-neutral-200 p-3 sm:grid-cols-12"
                        >
                          <input
                            type="text"
                            value={edu.number}
                            onChange={(e) =>
                              setProfileDraft((p) => ({
                                ...p,
                                educationHistory: p.educationHistory.map((row, i) =>
                                  i === idx ? { ...row, number: e.target.value } : row,
                                ),
                              }))
                            }
                            placeholder="01"
                            className="border border-neutral-300 px-2.5 py-1.5 font-mono text-xs sm:col-span-1"
                          />
                          <input
                            type="text"
                            value={edu.degree}
                            onChange={(e) =>
                              setProfileDraft((p) => ({
                                ...p,
                                educationHistory: p.educationHistory.map((row, i) =>
                                  i === idx ? { ...row, degree: e.target.value } : row,
                                ),
                              }))
                            }
                            placeholder="Gelar"
                            className="border border-neutral-300 px-2.5 py-1.5 font-mono text-xs sm:col-span-2"
                          />
                          <input
                            type="text"
                            value={edu.major}
                            onChange={(e) =>
                              setProfileDraft((p) => ({
                                ...p,
                                educationHistory: p.educationHistory.map((row, i) =>
                                  i === idx ? { ...row, major: e.target.value } : row,
                                ),
                              }))
                            }
                            placeholder="Jurusan"
                            className="border border-neutral-300 px-2.5 py-1.5 text-xs sm:col-span-4"
                          />
                          <input
                            type="text"
                            value={edu.institution}
                            onChange={(e) =>
                              setProfileDraft((p) => ({
                                ...p,
                                educationHistory: p.educationHistory.map((row, i) =>
                                  i === idx
                                    ? { ...row, institution: e.target.value }
                                    : row,
                                ),
                              }))
                            }
                            placeholder="Universitas"
                            className="border border-neutral-300 px-2.5 py-1.5 text-xs sm:col-span-4"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setProfileDraft((p) => ({
                                ...p,
                                educationHistory: p.educationHistory.filter(
                                  (_, i) => i !== idx,
                                ),
                              }))
                            }
                            aria-label="Hapus riwayat pendidikan"
                            className="flex items-center justify-center text-red-600 hover:bg-red-50 sm:col-span-1"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 4 Metrics Editor */}
                  <div className="border border-neutral-200 bg-white p-6">
                    <h3 className="mb-4 text-sm font-semibold text-neutral-900">
                      Metrik Sorotan Halaman Depan
                    </h3>
                    <div className="grid gap-4 sm:grid-cols-2">
                      {metricsDraft.map((metric, idx) => (
                        <div key={idx} className="space-y-2 border border-neutral-200 p-4">
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={metric.value}
                              onChange={(e) =>
                                setMetricsDraft((prev) =>
                                  prev.map((m, i) =>
                                    i === idx ? { ...m, value: e.target.value } : m,
                                  ),
                                )
                              }
                              placeholder="Nilai (20+ Tahun)"
                              className="border border-neutral-300 px-2.5 py-1.5 font-mono text-xs"
                            />
                            <input
                              type="text"
                              value={metric.label}
                              onChange={(e) =>
                                setMetricsDraft((prev) =>
                                  prev.map((m, i) =>
                                    i === idx ? { ...m, label: e.target.value } : m,
                                  ),
                                )
                              }
                              placeholder="Label"
                              className="border border-neutral-300 px-2.5 py-1.5 text-xs"
                            />
                          </div>
                          <input
                            type="text"
                            value={metric.context}
                            onChange={(e) =>
                              setMetricsDraft((prev) =>
                                prev.map((m, i) =>
                                  i === idx ? { ...m, context: e.target.value } : m,
                                ),
                              )
                            }
                            placeholder="Konteks singkat"
                            className="w-full border border-neutral-300 px-2.5 py-1.5 text-xs"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: AKTIVITAS MENGAJAR */}
              {activeTab === 'aktivitas' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-4">
                    <input
                      type="search"
                      value={activitySearch}
                      onChange={(e) => setActivitySearch(e.target.value)}
                      placeholder="Cari aktivitas, mitra, atau kategori..."
                      className="w-full border border-neutral-300 bg-white px-3.5 py-2 text-sm sm:w-80"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setEditingActivity({
                          id: `act-${Date.now().toString(36)}`,
                          title: '',
                          category: 'Pelatihan Khusus',
                          partner: '',
                          date: '2026',
                          location: 'Semarang',
                          participants: '30 Peserta',
                          summary: '',
                          outcomes: ['Peserta menyelesaikan modul praktik.'],
                          syllabusHighlights: ['Topik utama pelatihan'],
                          imageUrl:
                            '/src/assets/images/teaching_bootcamp_session_1796364925224.jpg',
                          imageAlt: 'Dokumentasi aktivitas mengajar',
                          featured: false,
                          linkedCourseId: siteData.courses[0]?.id || '',
                        })
                      }
                      className="inline-flex items-center gap-1.5 bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF]"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Tambah Aktivitas</span>
                    </button>
                  </div>

                  {editingActivity && (
                    <div className="space-y-4 border border-[#1D4ED8]/40 bg-white p-6">
                      <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
                        <h3 className="text-sm font-semibold text-neutral-900">
                          Form Aktivitas Mengajar
                        </h3>
                        <button
                          type="button"
                          onClick={() => setEditingActivity(null)}
                          className="text-xs text-neutral-500 hover:text-neutral-900"
                        >
                          Tutup
                        </button>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                          <label className="mb-1 block text-xs font-semibold">
                            Judul Aktivitas
                          </label>
                          <input
                            type="text"
                            value={editingActivity.title}
                            onChange={(e) =>
                              setEditingActivity((a) =>
                                a ? { ...a, title: e.target.value } : a,
                              )
                            }
                            className="w-full border border-neutral-300 px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-semibold">
                            Kategori
                          </label>
                          <select
                            value={editingActivity.category}
                            onChange={(e) =>
                              setEditingActivity((a) =>
                                a
                                  ? {
                                      ...a,
                                      category: e.target.value as ActivityCategory,
                                    }
                                  : a,
                              )
                            }
                            className="w-full border border-neutral-300 px-3 py-2 text-sm"
                          >
                            {ACTIVITY_CATEGORIES.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-semibold">
                            Mitra / Kampus
                          </label>
                          <input
                            type="text"
                            value={editingActivity.partner}
                            onChange={(e) =>
                              setEditingActivity((a) =>
                                a ? { ...a, partner: e.target.value } : a,
                              )
                            }
                            className="w-full border border-neutral-300 px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-semibold">
                            Tanggal / Periode
                          </label>
                          <input
                            type="text"
                            value={editingActivity.date}
                            onChange={(e) =>
                              setEditingActivity((a) =>
                                a ? { ...a, date: e.target.value } : a,
                              )
                            }
                            className="w-full border border-neutral-300 px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-semibold">
                            Lokasi
                          </label>
                          <input
                            type="text"
                            value={editingActivity.location}
                            onChange={(e) =>
                              setEditingActivity((a) =>
                                a ? { ...a, location: e.target.value } : a,
                              )
                            }
                            className="w-full border border-neutral-300 px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-semibold">
                            Peserta
                          </label>
                          <input
                            type="text"
                            value={editingActivity.participants}
                            onChange={(e) =>
                              setEditingActivity((a) =>
                                a ? { ...a, participants: e.target.value } : a,
                              )
                            }
                            className="w-full border border-neutral-300 px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-semibold">
                            Tautan Kuliah LMS
                          </label>
                          <select
                            value={editingActivity.linkedCourseId || ''}
                            onChange={(e) =>
                              setEditingActivity((a) =>
                                a ? { ...a, linkedCourseId: e.target.value } : a,
                              )
                            }
                            className="w-full border border-neutral-300 px-3 py-2 text-sm"
                          >
                            <option value="">Tidak ditautkan</option>
                            {siteData.courses.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.code} — {c.title}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="sm:col-span-2">
                          <label className="mb-1 block text-xs font-semibold">
                            Ringkasan Sesi
                          </label>
                          <RichTextEditor
                            value={editingActivity.summary}
                            onChange={(html) =>
                              setEditingActivity((a) =>
                                a ? { ...a, summary: html } : a,
                              )
                            }
                            minHeightClass="min-h-[110px]"
                            placeholder="Jelaskan konteks kegiatan, materi inti, dan pendekatan pengajaran..."
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-semibold">
                            Capaian (1 item per baris)
                          </label>
                          <textarea
                            rows={3}
                            value={editingActivity.outcomes.join('\n')}
                            onChange={(e) =>
                              setEditingActivity((a) =>
                                a
                                  ? {
                                      ...a,
                                      outcomes: e.target.value
                                        .split('\n')
                                        .map((x) => x.trim())
                                        .filter(Boolean),
                                    }
                                  : a,
                              )
                            }
                            className="w-full border border-neutral-300 px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-semibold">
                            Sorotan Silabus (1 item per baris)
                          </label>
                          <textarea
                            rows={3}
                            value={editingActivity.syllabusHighlights.join('\n')}
                            onChange={(e) =>
                              setEditingActivity((a) =>
                                a
                                  ? {
                                      ...a,
                                      syllabusHighlights: e.target.value
                                        .split('\n')
                                        .map((x) => x.trim())
                                        .filter(Boolean),
                                    }
                                  : a,
                              )
                            }
                            className="w-full border border-neutral-300 px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-semibold">
                            URL Gambar
                          </label>
                          <input
                            type="text"
                            value={editingActivity.imageUrl}
                            onChange={(e) =>
                              setEditingActivity((a) =>
                                a ? { ...a, imageUrl: e.target.value } : a,
                              )
                            }
                            className="w-full border border-neutral-300 px-3 py-2 font-mono text-xs"
                          />
                        </div>
                        <div className="flex items-center gap-2 pt-5">
                          <input
                            id="act-featured"
                            type="checkbox"
                            checked={Boolean(editingActivity.featured)}
                            onChange={(e) =>
                              setEditingActivity((a) =>
                                a ? { ...a, featured: e.target.checked } : a,
                              )
                            }
                          />
                          <label
                            htmlFor="act-featured"
                            className="text-xs font-medium text-neutral-800"
                          >
                            Tandai sebagai Aktivitas Unggulan
                          </label>
                        </div>
                      </div>

                      <div className="flex justify-end gap-3 border-t border-neutral-200 pt-4">
                        <button
                          type="button"
                          onClick={() => setEditingActivity(null)}
                          className="border border-neutral-300 px-4 py-2 text-xs font-medium"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          onClick={handleSaveActivity}
                          disabled={savingActivity}
                          className="bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] disabled:opacity-60"
                        >
                          {savingActivity ? 'Menyimpan...' : 'Simpan Aktivitas'}
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="divide-y divide-neutral-200 border border-neutral-200 bg-white">
                    {filteredActivities.length === 0 ? (
                      <div className="p-8 text-center text-sm text-neutral-600">
                        Tidak ada aktivitas yang cocok dengan pencarian.
                      </div>
                    ) : (
                      filteredActivities.map((act) => (
                        <div
                          key={act.id}
                          className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
                        >
                          <div className="min-w-0">
                            <p className="font-mono text-[11px] text-neutral-500">
                              {act.category} · {act.date} · {act.partner}
                            </p>
                            <p className="mt-0.5 text-sm font-semibold text-neutral-900">
                              {act.title}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => setEditingActivity(structuredClone(act))}
                              className="border border-neutral-300 px-3 py-1.5 text-xs font-medium text-neutral-800 hover:border-neutral-900"
                            >
                              Sunting
                            </button>
                            {confirmDeleteActivityId === act.id ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteActivity(act.id)}
                                  className="bg-red-600 px-3 py-1.5 text-xs font-semibold text-white"
                                >
                                  Hapus Permanen
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteActivityId(null)}
                                  className="border border-neutral-300 px-2.5 py-1.5 text-xs"
                                >
                                  Batal
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteActivityId(act.id)}
                                className="border border-neutral-200 px-2.5 py-1.5 text-xs text-red-600 hover:bg-red-50"
                              >
                                Hapus
                              </button>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* TAB 4: PORTOFOLIO PROYEK */}
              {activeTab === 'portofolio' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-4">
                    <input
                      type="search"
                      value={projectSearch}
                      onChange={(e) => setProjectSearch(e.target.value)}
                      placeholder="Cari judul proyek, klien, atau sektor..."
                      className="w-full border border-neutral-300 bg-white px-3.5 py-2 text-sm sm:w-80"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setEditingProject({
                          id: `proj-${Date.now().toString(36)}`,
                          title: '',
                          client: '',
                          sector: 'ERP, HRM & Pendidikan',
                          year: '2026',
                          role: 'Lead System Architect',
                          summary: '',
                          techStack: ['Laravel', 'Next.js', 'PostgreSQL'],
                          keyFeatures: ['Fitur utama sistem'],
                          impactMetrics: ['Dampak terukur implementasi'],
                          visualVariant: 'erp',
                          featured: false,
                        })
                      }
                      className="inline-flex items-center gap-1.5 bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF]"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Tambah Proyek</span>
                    </button>
                  </div>

                  {editingProject && (
                    <div className="space-y-4 border border-[#1D4ED8]/40 bg-white p-6">
                      <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
                        <h3 className="text-sm font-semibold text-neutral-900">
                          Form Portofolio Proyek
                        </h3>
                        <button
                          type="button"
                          onClick={() => setEditingProject(null)}
                          className="text-xs text-neutral-500 hover:text-neutral-900"
                        >
                          Tutup
                        </button>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                          <label className="mb-1 block text-xs font-semibold">
                            Judul Proyek / Sistem
                          </label>
                          <input
                            type="text"
                            value={editingProject.title}
                            onChange={(e) =>
                              setEditingProject((p) =>
                                p ? { ...p, title: e.target.value } : p,
                              )
                            }
                            className="w-full border border-neutral-300 px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-semibold">
                            Klien / Organisasi
                          </label>
                          <input
                            type="text"
                            value={editingProject.client}
                            onChange={(e) =>
                              setEditingProject((p) =>
                                p ? { ...p, client: e.target.value } : p,
                              )
                            }
                            className="w-full border border-neutral-300 px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-semibold">
                            Sektor Industri
                          </label>
                          <select
                            value={editingProject.sector}
                            onChange={(e) =>
                              setEditingProject((p) =>
                                p
                                  ? { ...p, sector: e.target.value as ProjectSector }
                                  : p,
                              )
                            }
                            className="w-full border border-neutral-300 px-3 py-2 text-sm"
                          >
                            {PROJECT_SECTORS.map((sec) => (
                              <option key={sec} value={sec}>
                                {sec}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-semibold">
                            Tahun
                          </label>
                          <input
                            type="text"
                            value={editingProject.year}
                            onChange={(e) =>
                              setEditingProject((p) =>
                                p ? { ...p, year: e.target.value } : p,
                              )
                            }
                            className="w-full border border-neutral-300 px-3 py-2 font-mono text-xs"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-semibold">
                            Peran Anda
                          </label>
                          <input
                            type="text"
                            value={editingProject.role}
                            onChange={(e) =>
                              setEditingProject((p) =>
                                p ? { ...p, role: e.target.value } : p,
                              )
                            }
                            className="w-full border border-neutral-300 px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-semibold">
                            Gaya Mockup Perangkat
                          </label>
                          <select
                            value={editingProject.visualVariant}
                            onChange={(e) =>
                              setEditingProject((p) =>
                                p
                                  ? {
                                      ...p,
                                      visualVariant: e.target
                                        .value as ProjectVisualVariant,
                                    }
                                  : p,
                              )
                            }
                            className="w-full border border-neutral-300 px-3 py-2 text-sm"
                          >
                            {VISUAL_VARIANTS.map((v) => (
                              <option key={v.value} value={v.value}>
                                {v.label}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="flex items-center gap-2 pt-5">
                          <input
                            id="proj-featured"
                            type="checkbox"
                            checked={Boolean(editingProject.featured)}
                            onChange={(e) =>
                              setEditingProject((p) =>
                                p ? { ...p, featured: e.target.checked } : p,
                              )
                            }
                          />
                          <label
                            htmlFor="proj-featured"
                            className="text-xs font-medium text-neutral-800"
                          >
                            Jadikan Proyek Unggulan (kartu lebar pertama)
                          </label>
                        </div>
                        <div className="sm:col-span-2">
                          <label className="mb-1 block text-xs font-semibold">
                            Ringkasan Proyek
                          </label>
                          <RichTextEditor
                            value={editingProject.summary}
                            onChange={(html) =>
                              setEditingProject((p) =>
                                p ? { ...p, summary: html } : p,
                              )
                            }
                            minHeightClass="min-h-[110px]"
                            placeholder="Jelaskan solusi arsitektur, alur bisnis utama, dan hasil implementasi..."
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="mb-1 block text-xs font-semibold">
                            Tech Stack (pisahkan dengan koma)
                          </label>
                          <input
                            type="text"
                            value={editingProject.techStack.join(', ')}
                            onChange={(e) =>
                              setEditingProject((p) =>
                                p
                                  ? {
                                      ...p,
                                      techStack: e.target.value
                                        .split(',')
                                        .map((x) => x.trim())
                                        .filter(Boolean),
                                    }
                                  : p,
                              )
                            }
                            className="w-full border border-neutral-300 px-3 py-2 font-mono text-xs"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-semibold">
                            Fitur Utama (1 per baris)
                          </label>
                          <textarea
                            rows={3}
                            value={editingProject.keyFeatures.join('\n')}
                            onChange={(e) =>
                              setEditingProject((p) =>
                                p
                                  ? {
                                      ...p,
                                      keyFeatures: e.target.value
                                        .split('\n')
                                        .map((x) => x.trim())
                                        .filter(Boolean),
                                    }
                                  : p,
                              )
                            }
                            className="w-full border border-neutral-300 px-3 py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-semibold">
                            Metrik Dampak (1 per baris)
                          </label>
                          <textarea
                            rows={3}
                            value={editingProject.impactMetrics.join('\n')}
                            onChange={(e) =>
                              setEditingProject((p) =>
                                p
                                  ? {
                                      ...p,
                                      impactMetrics: e.target.value
                                        .split('\n')
                                        .map((x) => x.trim())
                                        .filter(Boolean),
                                    }
                                  : p,
                              )
                            }
                            className="w-full border border-neutral-300 px-3 py-2 text-xs"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end gap-3 border-t border-neutral-200 pt-4">
                        <button
                          type="button"
                          onClick={() => setEditingProject(null)}
                          className="border border-neutral-300 px-4 py-2 text-xs font-medium"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          onClick={handleSaveProject}
                          disabled={savingProject}
                          className="bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] disabled:opacity-60"
                        >
                          {savingProject ? 'Menyimpan...' : 'Simpan Proyek'}
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="divide-y divide-neutral-200 border border-neutral-200 bg-white">
                    {filteredProjects.map((proj) => (
                      <div
                        key={proj.id}
                        className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0">
                          <p className="font-mono text-[11px] text-neutral-500">
                            {proj.sector} · {proj.year} · {proj.client}
                          </p>
                          <p className="mt-0.5 text-sm font-semibold text-neutral-900">
                            {proj.title}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setEditingProject(structuredClone(proj))}
                            className="border border-neutral-300 px-3 py-1.5 text-xs font-medium text-neutral-800 hover:border-neutral-900"
                          >
                            Sunting
                          </button>
                          {confirmDeleteProjectId === proj.id ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleDeleteProject(proj.id)}
                                className="bg-red-600 px-3 py-1.5 text-xs font-semibold text-white"
                              >
                                Hapus Permanen
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteProjectId(null)}
                                className="border border-neutral-300 px-2.5 py-1.5 text-xs"
                              >
                                Batal
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteProjectId(proj.id)}
                              className="border border-neutral-200 px-2.5 py-1.5 text-xs text-red-600 hover:bg-red-50"
                            >
                              Hapus
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 5: KURIKULUM & TESTIMONI */}
              {activeTab === 'kurikulum' && (
                <div className="space-y-8">
                  {/* Pillars */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
                      <h2 className="text-base font-semibold text-neutral-900">
                        Pilar Kurikulum ({siteData.pillars.length})
                      </h2>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingPillar({
                            id: `pillar-${Date.now().toString(36)}`,
                            number: String(siteData.pillars.length + 1).padStart(
                              2,
                              '0',
                            ),
                            title: '',
                            subtitle: '',
                            description: '',
                            topics: ['Topik 1', 'Topik 2'],
                            linkedCourseId: siteData.courses[0]?.id || '',
                          })
                        }
                        className="inline-flex items-center gap-1 bg-[#1D4ED8] px-3.5 py-2 text-xs font-semibold text-white"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Tambah Pilar</span>
                      </button>
                    </div>

                    {editingPillar && (
                      <div className="space-y-3 border border-[#1D4ED8]/40 bg-white p-5">
                        <div className="grid gap-3 sm:grid-cols-4">
                          <input
                            type="text"
                            value={editingPillar.number}
                            onChange={(e) =>
                              setEditingPillar((p) =>
                                p ? { ...p, number: e.target.value } : p,
                              )
                            }
                            placeholder="01"
                            className="border border-neutral-300 px-3 py-2 font-mono text-xs"
                          />
                          <input
                            type="text"
                            value={editingPillar.title}
                            onChange={(e) =>
                              setEditingPillar((p) =>
                                p ? { ...p, title: e.target.value } : p,
                              )
                            }
                            placeholder="Judul Pilar"
                            className="border border-neutral-300 px-3 py-2 text-sm sm:col-span-2"
                          />
                          <select
                            value={editingPillar.linkedCourseId}
                            onChange={(e) =>
                              setEditingPillar((p) =>
                                p ? { ...p, linkedCourseId: e.target.value } : p,
                              )
                            }
                            className="border border-neutral-300 px-3 py-2 text-xs"
                          >
                            {siteData.courses.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.code}
                              </option>
                            ))}
                          </select>
                        </div>
                        <input
                          type="text"
                          value={editingPillar.subtitle}
                          onChange={(e) =>
                            setEditingPillar((p) =>
                              p ? { ...p, subtitle: e.target.value } : p,
                            )
                          }
                          placeholder="Subjudul singkat"
                          className="w-full border border-neutral-300 px-3 py-2 text-sm"
                        />
                        <RichTextEditor
                          value={editingPillar.description}
                          onChange={(html) =>
                            setEditingPillar((p) =>
                              p ? { ...p, description: html } : p,
                            )
                          }
                          minHeightClass="min-h-[96px]"
                          placeholder="Deskripsi lengkap pilar kurikulum..."
                        />
                        <input
                          type="text"
                          value={editingPillar.topics.join(', ')}
                          onChange={(e) =>
                            setEditingPillar((p) =>
                              p
                                ? {
                                    ...p,
                                    topics: e.target.value
                                      .split(',')
                                      .map((t) => t.trim())
                                      .filter(Boolean),
                                  }
                                : p,
                            )
                          }
                          placeholder="Topik (pisahkan dengan koma)"
                          className="w-full border border-neutral-300 px-3 py-2 text-xs"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingPillar(null)}
                            className="border border-neutral-300 px-3 py-1.5 text-xs"
                          >
                            Batal
                          </button>
                          <button
                            type="button"
                            onClick={handleSavePillar}
                            disabled={savingPillar}
                            className="bg-[#1D4ED8] px-4 py-1.5 text-xs font-semibold text-white"
                          >
                            {savingPillar ? 'Menyimpan...' : 'Simpan Pilar'}
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="divide-y divide-neutral-200 border border-neutral-200 bg-white">
                      {siteData.pillars.map((pillar) => (
                        <div
                          key={pillar.id}
                          className="flex items-center justify-between gap-4 p-4"
                        >
                          <div>
                            <p className="font-mono text-xs text-[#1D4ED8]">
                              {pillar.number}.
                            </p>
                            <p className="text-sm font-semibold text-neutral-900">
                              {pillar.title}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                setEditingPillar(structuredClone(pillar))
                              }
                              className="border border-neutral-300 px-3 py-1.5 text-xs font-medium"
                            >
                              Sunting
                            </button>
                            {confirmDeletePillarId === pillar.id ? (
                              <button
                                type="button"
                                onClick={() => handleDeletePillar(pillar.id)}
                                className="bg-red-600 px-3 py-1.5 text-xs font-semibold text-white"
                              >
                                Konfirmasi Hapus
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeletePillarId(pillar.id)}
                                className="border border-neutral-200 px-2.5 py-1.5 text-xs text-red-600"
                              >
                                Hapus
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Testimonials */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
                      <h2 className="text-base font-semibold text-neutral-900">
                        Testimoni Alumni &amp; Mitra ({siteData.testimonials.length})
                      </h2>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingTestimonial({
                            id: `testi-${Date.now().toString(36)}`,
                            authorName: '',
                            authorRole: '',
                            organization: '',
                            outcomeMetric: '',
                            quote: '',
                          })
                        }
                        className="inline-flex items-center gap-1 bg-[#1D4ED8] px-3.5 py-2 text-xs font-semibold text-white"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Tambah Testimoni</span>
                      </button>
                    </div>

                    {editingTestimonial && (
                      <div className="space-y-3 border border-[#1D4ED8]/40 bg-white p-5">
                        <div className="grid gap-3 sm:grid-cols-2">
                          <input
                            type="text"
                            value={editingTestimonial.authorName}
                            onChange={(e) =>
                              setEditingTestimonial((t) =>
                                t ? { ...t, authorName: e.target.value } : t,
                              )
                            }
                            placeholder="Nama Pemberi Testimoni"
                            className="border border-neutral-300 px-3 py-2 text-sm"
                          />
                          <input
                            type="text"
                            value={editingTestimonial.authorRole}
                            onChange={(e) =>
                              setEditingTestimonial((t) =>
                                t ? { ...t, authorRole: e.target.value } : t,
                              )
                            }
                            placeholder="Peran / Jabatan"
                            className="border border-neutral-300 px-3 py-2 text-sm"
                          />
                          <input
                            type="text"
                            value={editingTestimonial.organization}
                            onChange={(e) =>
                              setEditingTestimonial((t) =>
                                t ? { ...t, organization: e.target.value } : t,
                              )
                            }
                            placeholder="Instansi / Perusahaan"
                            className="border border-neutral-300 px-3 py-2 text-sm"
                          />
                          <input
                            type="text"
                            value={editingTestimonial.outcomeMetric}
                            onChange={(e) =>
                              setEditingTestimonial((t) =>
                                t ? { ...t, outcomeMetric: e.target.value } : t,
                              )
                            }
                            placeholder="Metrik Capaian"
                            className="border border-neutral-300 px-3 py-2 text-sm"
                          />
                        </div>
                        <RichTextEditor
                          value={editingTestimonial.quote}
                          onChange={(html) =>
                            setEditingTestimonial((t) =>
                              t ? { ...t, quote: html } : t,
                            )
                          }
                          minHeightClass="min-h-[100px]"
                          placeholder="Kutipan testimoni..."
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingTestimonial(null)}
                            className="border border-neutral-300 px-3 py-1.5 text-xs"
                          >
                            Batal
                          </button>
                          <button
                            type="button"
                            onClick={handleSaveTestimonial}
                            disabled={savingTestimonial}
                            className="bg-[#1D4ED8] px-4 py-1.5 text-xs font-semibold text-white"
                          >
                            {savingTestimonial ? 'Menyimpan...' : 'Simpan Testimoni'}
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="divide-y divide-neutral-200 border border-neutral-200 bg-white">
                      {siteData.testimonials.map((t) => (
                        <div
                          key={t.id}
                          className="flex items-center justify-between gap-4 p-4"
                        >
                          <div>
                            <p className="text-sm font-semibold text-neutral-900">
                              {t.authorName} ·{' '}
                              <span className="font-normal text-neutral-600">
                                {t.organization}
                              </span>
                            </p>
                            <p className="mt-0.5 text-xs text-neutral-600 line-clamp-1">
                              “{t.quote}”
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                setEditingTestimonial(structuredClone(t))
                              }
                              className="border border-neutral-300 px-3 py-1.5 text-xs font-medium"
                            >
                              Sunting
                            </button>
                            {confirmDeleteTestimonialId === t.id ? (
                              <button
                                type="button"
                                onClick={() => handleDeleteTestimonial(t.id)}
                                className="bg-red-600 px-3 py-1.5 text-xs font-semibold text-white"
                              >
                                Konfirmasi Hapus
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteTestimonialId(t.id)}
                                className="border border-neutral-200 px-2.5 py-1.5 text-xs text-red-600"
                              >
                                Hapus
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 6: MATERI LMS */}
              {activeTab === 'lms' && (
                <AdminLMSEditor
                  courses={siteData.courses}
                  onSaveCourse={async (course, sortOrder) => {
                    await saveLMSCourseToCloud(course, sortOrder);
                    await onRefreshSiteData();
                  }}
                  onDeleteCourse={async (courseId) => {
                    await deleteLMSCourseFromCloud(courseId);
                    await onRefreshSiteData();
                  }}
                  onSeedPipKalk3={async () => {
                    const seeded = await seedPipKalk3CourseToCloud();
                    await onRefreshSiteData();
                    return seeded;
                  }}
                />
              )}

              {/* TAB 6B: KONFIGURASI KAMPUS & DAFTAR TUGAS */}
              {activeTab === 'kampus' && (
                <AdminCampusManager
                  campuses={portalData.campuses}
                  courses={siteData.courses}
                  portalData={portalData}
                  onRefresh={async () => {
                    await Promise.all([loadPortalAdminData(), onRefreshSiteData()]);
                  }}
                  onNotice={setBannerNotice}
                />
              )}

              {/* TAB 6C: REVIEW TUGAS PER KAMPUS */}
              {activeTab === 'review_tugas' && (
                <AdminPortalReviewPanel
                  mode="review_tugas"
                  portalData={portalData}
                  loading={portalLoading}
                  onRefresh={async () => {
                    await Promise.all([loadPortalAdminData(), onRefreshSiteData()]);
                  }}
                  onNotice={setBannerNotice}
                />
              )}

              {/* TAB 6D: KELAS & PESERTA PORTAL */}
              {activeTab === 'peserta_kelas' && (
                <AdminPortalReviewPanel
                  mode="peserta_kelas"
                  portalData={portalData}
                  loading={portalLoading}
                  onRefresh={async () => {
                    await Promise.all([loadPortalAdminData(), onRefreshSiteData()]);
                  }}
                  onNotice={setBannerNotice}
                />
              )}

              {/* TAB 7: KOTAK MASUK KONTAK */}
              {activeTab === 'kontak' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-4">
                    <div className="flex flex-wrap items-center gap-1 border border-neutral-200 bg-[#F1F0EC] p-1">
                      {(
                        [
                          { id: 'semua', label: 'Semua' },
                          { id: 'baru', label: 'Baru' },
                          { id: 'dibalas', label: 'Dibalas' },
                          { id: 'selesai', label: 'Selesai' },
                        ] as const
                      ).map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setInquiryFilter(tab.id)}
                          className={`px-3 py-1.5 text-xs font-medium ${
                            inquiryFilter === tab.id
                              ? 'bg-white text-neutral-900 shadow-xs'
                              : 'text-neutral-600 hover:text-neutral-900'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={loadAdminPrivateCollections}
                      className="inline-flex items-center gap-1.5 border border-neutral-300 bg-white px-3.5 py-2 text-xs font-medium text-neutral-800 hover:border-neutral-900"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Muat Ulang Kotak Masuk</span>
                    </button>
                  </div>

                  {inquiriesLoading ? (
                    <div className="border border-neutral-200 bg-white p-8 text-center text-sm text-neutral-600">
                      Memuat pesan undangan mengajar dari Firestore...
                    </div>
                  ) : filteredInquiries.length === 0 ? (
                    <div className="border border-neutral-200 bg-white p-10 text-center text-sm text-neutral-600">
                      Belum ada pesan undangan mengajar pada filter ini.
                    </div>
                  ) : (
                    <div className="grid gap-6 lg:grid-cols-12">
                      <div className="divide-y divide-neutral-200 border border-neutral-200 bg-white lg:col-span-5">
                        {filteredInquiries.map((inq) => {
                          const active = selectedInquiry?.id === inq.id;
                          return (
                            <button
                              key={inq.id}
                              type="button"
                              onClick={() => handleSelectInquiry(inq)}
                              className={`block w-full p-4 text-left transition-colors ${
                                active ? 'bg-[#F1F0EC]' : 'hover:bg-neutral-50'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-semibold text-neutral-900 truncate">
                                  {inq.name}
                                </span>
                                <span
                                  className={`font-mono text-[11px] font-semibold uppercase ${
                                    inq.status === 'baru'
                                      ? 'text-amber-700'
                                      : inq.status === 'selesai'
                                        ? 'text-emerald-700'
                                        : 'text-[#1D4ED8]'
                                  }`}
                                >
                                  {inq.status}
                                </span>
                              </div>
                              <p className="mt-0.5 text-xs text-neutral-600 truncate">
                                {inq.collaborationType}
                              </p>
                              <p className="mt-1 font-mono text-[11px] text-neutral-500 tabular-nums">
                                {formatDateTime(inq.createdAtMs)}
                              </p>
                            </button>
                          );
                        })}
                      </div>

                      {selectedInquiry && (
                        <div className="space-y-5 border border-neutral-200 bg-white p-6 lg:col-span-7">
                          <div className="border-b border-neutral-200 pb-4">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div>
                                <p className="font-mono text-xs text-[#1D4ED8]">
                                  {selectedInquiry.collaborationType}
                                </p>
                                <h3 className="mt-1 text-xl font-semibold text-neutral-900">
                                  {selectedInquiry.name}
                                </h3>
                                <p className="mt-1 text-xs text-neutral-600">
                                  {selectedInquiry.email}
                                  {selectedInquiry.organization
                                    ? ` · ${selectedInquiry.organization}`
                                    : ''}
                                </p>
                              </div>
                              <a
                                href={`mailto:${selectedInquiry.email}?subject=${encodeURIComponent(
                                  `Balasan Undangan: ${selectedInquiry.collaborationType}`,
                                )}`}
                                className="border border-neutral-300 px-3.5 py-2 text-xs font-semibold text-neutral-900 hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
                              >
                                Balas via Email
                              </a>
                            </div>
                          </div>

                          <div>
                            <p className="mb-1.5 text-xs font-semibold text-neutral-700">
                              Pesan Pengirim
                            </p>
                            <p className="whitespace-pre-line border border-neutral-200 bg-[#FAF9F6] p-4 text-sm leading-relaxed text-neutral-800">
                              {selectedInquiry.message}
                            </p>
                          </div>

                          <div className="grid gap-4 border-t border-neutral-200 pt-4 sm:grid-cols-2">
                            <div>
                              <label className="mb-1 block text-xs font-semibold">
                                Status Tindak Lanjut
                              </label>
                              <select
                                value={inquiryStatusDraft}
                                onChange={(e) =>
                                  setInquiryStatusDraft(
                                    e.target.value as InquiryStatus,
                                  )
                                }
                                className="w-full border border-neutral-300 px-3 py-2 text-sm"
                              >
                                <option value="baru">Baru</option>
                                <option value="dibalas">Dibalas</option>
                                <option value="selesai">Selesai</option>
                              </select>
                            </div>
                            <div className="sm:col-span-2">
                              <label className="mb-1 block text-xs font-semibold">
                                Catatan Internal Admin
                              </label>
                              <RichTextEditor
                                value={inquiryNoteDraft}
                                onChange={setInquiryNoteDraft}
                                compact
                                minHeightClass="min-h-[88px]"
                                placeholder="Catat jadwal tindak lanjut atau tautan silabus yang dikirim..."
                              />
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-2">
                            <button
                              type="button"
                              onClick={() => handleDeleteInquiry(selectedInquiry.id)}
                              className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Hapus Pesan</span>
                            </button>
                            <button
                              type="button"
                              onClick={handleUpdateInquiry}
                              className="inline-flex items-center gap-1.5 bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF]"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Simpan Status Pesan</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 8: PENGATURAN ADMIN & VERCEL */}
              {activeTab === 'pengaturan' && (
                <div className="space-y-6">
                  <div className="border border-neutral-200 bg-white p-6">
                    <h2 className="text-base font-semibold text-neutral-900">
                      Daftar Email Admin Terverifikasi (Whitelist)
                    </h2>
                    <p className="mt-1 text-xs text-neutral-600">
                      Hanya akun Google dengan email terverifikasi di daftar ini yang
                      diizinkan oleh aturan keamanan Firestore untuk menulis konten
                      dan membaca kotak masuk kontak.
                    </p>

                    <div className="mt-4 divide-y divide-neutral-200 border border-neutral-200">
                      <div className="flex items-center justify-between bg-[#FAF9F6] px-4 py-3 text-xs">
                        <div>
                          <span className="font-mono font-semibold text-neutral-900">
                            {PRIMARY_ADMIN_EMAIL}
                          </span>
                          <span className="ml-2 text-neutral-600">
                            — Pemilik Utama (Permanen)
                          </span>
                        </div>
                        <span className="font-mono text-[11px] text-emerald-700">
                          Aktif
                        </span>
                      </div>
                      {whitelist.map((entry) => (
                        <div
                          key={entry.email}
                          className="flex items-center justify-between px-4 py-3 text-xs"
                        >
                          <div>
                            <span className="font-mono font-semibold text-neutral-900">
                              {entry.email}
                            </span>
                            <span className="ml-2 text-neutral-600">
                              — {entry.label}
                            </span>
                          </div>
                          {entry.email !== PRIMARY_ADMIN_EMAIL && (
                            <button
                              type="button"
                              onClick={() => handleRemoveWhitelist(entry.email)}
                              className="text-red-600 hover:underline"
                            >
                              Cabut Akses
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 grid gap-3 sm:grid-cols-12">
                      <input
                        type="email"
                        value={newAdminEmail}
                        onChange={(e) => setNewAdminEmail(e.target.value)}
                        placeholder="email-admin-baru@gmail.com"
                        className="border border-neutral-300 px-3 py-2 text-xs sm:col-span-5"
                      />
                      <input
                        type="text"
                        value={newAdminLabel}
                        onChange={(e) => setNewAdminLabel(e.target.value)}
                        placeholder="Keterangan (misal: Asisten Kurikulum)"
                        className="border border-neutral-300 px-3 py-2 text-xs sm:col-span-4"
                      />
                      <button
                        type="button"
                        onClick={handleAddWhitelist}
                        className="bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] sm:col-span-3"
                      >
                        Tambah Email Admin
                      </button>
                    </div>
                  </div>

                  {/* Vercel Env Generator & Readiness Guide */}
                  {(() => {
                    const vercelEnvBlock = [
                      `VITE_FIREBASE_API_KEY=${resolvedFirebaseConfig.apiKey}`,
                      `VITE_FIREBASE_AUTH_DOMAIN=${resolvedFirebaseConfig.authDomain}`,
                      `VITE_FIREBASE_PROJECT_ID=${resolvedFirebaseConfig.projectId}`,
                      `VITE_FIREBASE_STORAGE_BUCKET=${resolvedFirebaseConfig.storageBucket || ''}`,
                      `VITE_FIREBASE_MESSAGING_SENDER_ID=${resolvedFirebaseConfig.messagingSenderId || ''}`,
                      `VITE_FIREBASE_APP_ID=${resolvedFirebaseConfig.appId}`,
                      `VITE_FIREBASE_DATABASE_ID=${resolvedFirebaseConfig.firestoreDatabaseId}`,
                    ].join('\n');

                    const activeHostname =
                      typeof window !== 'undefined'
                        ? window.location.hostname
                        : '';

                    const handleCopyEnv = async () => {
                      try {
                        await navigator.clipboard.writeText(vercelEnvBlock);
                        setCopiedEnv(true);
                        window.setTimeout(() => setCopiedEnv(false), 2000);
                      } catch {
                        // Ignore clipboard fallback
                      }
                    };

                    const handleDownloadEnv = () => {
                      const blob = new Blob([`${vercelEnvBlock}\n`], {
                        type: 'text/plain;charset=utf-8',
                      });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = '.env.vercel';
                      document.body.appendChild(a);
                      a.click();
                      document.body.removeChild(a);
                      URL.revokeObjectURL(url);
                    };

                    const handleCopyDomain = async () => {
                      if (!activeHostname) return;
                      try {
                        await navigator.clipboard.writeText(activeHostname);
                        setCopiedDomain(true);
                        window.setTimeout(() => setCopiedDomain(false), 2000);
                      } catch {
                        // Ignore clipboard fallback
                      }
                    };

                    return (
                      <div className="space-y-6">
                        <div className="border border-neutral-200 bg-white p-6">
                          <div className="flex flex-col justify-between gap-4 border-b border-neutral-200 pb-4 sm:flex-row sm:items-center">
                            <div>
                              <h2 className="text-base font-semibold text-neutral-900">
                                Generator Nilai Environment Vercel (Terisi Otomatis)
                              </h2>
                              <p className="mt-1 text-xs text-neutral-600">
                                Nilai konfigurasi Firebase aktif sudah terisi dan juga
                                tersimpan di <code className="font-mono">.env.local</code>.
                                Anda dapat langsung menyalin atau mengunduhnya untuk
                                ditempel ke{' '}
                                <span className="font-medium">
                                  Vercel → Project Settings → Environment Variables
                                </span>
                                .
                              </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={handleCopyEnv}
                                className="inline-flex items-center gap-1.5 bg-[#1D4ED8] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1E40AF] whitespace-nowrap"
                              >
                                {copiedEnv ? (
                                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                ) : (
                                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                )}
                                <span>
                                  {copiedEnv ? 'Tersalin!' : 'Salin Semua Variabel'}
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={handleDownloadEnv}
                                className="inline-flex items-center gap-1.5 border border-neutral-300 bg-white px-3.5 py-2 text-xs font-semibold text-neutral-900 hover:border-neutral-900 whitespace-nowrap"
                              >
                                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Unduh .env.vercel</span>
                              </button>
                            </div>
                          </div>

                          <pre className="mt-4 overflow-x-auto border border-neutral-200 bg-[#FAF9F6] p-4 font-mono text-xs leading-relaxed text-neutral-800">
                            {vercelEnvBlock}
                          </pre>
                        </div>

                        <div className="border border-neutral-200 bg-white p-6">
                          <h2 className="text-base font-semibold text-neutral-900">
                            Checklist Siap Deploy ke Vercel (Static SPA, Zero Cold-Start)
                          </h2>
                          <ol className="mt-4 space-y-3 text-xs leading-relaxed text-neutral-700">
                            <li>
                              <span className="font-semibold text-neutral-900">
                                1. Konfigurasi Build &amp; Routing SPA:
                              </span>{' '}
                              Berkas <code className="font-mono">vercel.json</code>{' '}
                              sudah terpasang agar rute langsung seperti{' '}
                              <code className="font-mono">/admin</code> dan{' '}
                              <code className="font-mono">/lms</code> diarahkan ke{' '}
                              <code className="font-mono">index.html</code> tanpa error
                              404.
                            </li>
                            <li>
                              <span className="font-semibold text-neutral-900">
                                2. Tambahkan Domain Vercel ke Firebase Auth:
                              </span>{' '}
                              Setelah deploy di Vercel (misal{' '}
                              <code className="font-mono">
                                nama-proyek.vercel.app
                              </code>{' '}
                              atau domain kustom Anda), buka{' '}
                              <span className="font-medium">
                                Firebase Console → Authentication → Settings →
                                Authorized domains
                              </span>{' '}
                              lalu tambahkan domain tersebut agar Login Google berfungsi
                              di produksi.
                              {activeHostname && (
                                <button
                                  type="button"
                                  onClick={handleCopyDomain}
                                  className="ml-2 inline-flex items-center gap-1 border border-neutral-300 bg-[#FAF9F6] px-2 py-0.5 font-mono text-[11px] text-neutral-800 hover:border-neutral-900"
                                >
                                  {copiedDomain ? (
                                    <Check
                                      className="h-3 w-3 text-emerald-700"
                                      aria-hidden="true"
                                    />
                                  ) : (
                                    <Copy className="h-3 w-3" aria-hidden="true" />
                                  )}
                                  <span>
                                    {copiedDomain
                                      ? 'Domain Tersalin'
                                      : `Salin (${activeHostname})`}
                                  </span>
                                </button>
                              )}
                            </li>
                            <li>
                              <span className="font-semibold text-neutral-900">
                                3. Variabel Lingkungan Siap Pakai:
                              </span>{' '}
                              Jika Anda mengosongkan Environment Variables di Vercel,
                              aplikasi tetap otomatis memakai konfigurasi proyek{' '}
                              <code className="font-mono">
                                {resolvedFirebaseConfig.projectId}
                              </code>
                              ; atau tempelkan blok variabel di atas bila ingin
                              mengaturnya eksplisit di dashboard Vercel.
                            </li>
                          </ol>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
