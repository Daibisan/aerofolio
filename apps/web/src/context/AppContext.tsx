import {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
  type ReactNode,
} from 'react';
import type {
  Language,
  UserRole,
  ActiveShell,
  StudentPage,
  AdminPage,
  StudentPortfolio,
  StudentProfileState,
  Achievement,
  OrganizationItem,
  TrainingItem,
  CommunityServiceItem,
  AdminActivityLog,
} from '../types/aerofolio';
import {
  initialStudentProfile,
  allStudentPortfolios as seedPortfolios,
  allAchievementsData as seedAchievements,
  studentOrganizations as seedOrgs,
  studentTrainings as seedTrainings,
  studentCommunityServices as seedCommunity,
  adminActivityLogs as seedLogs,
} from '../data/seedData';
import { syncProfileWithPortfolios } from '../utils/portfolioHelpers';

export interface QrModalData {
  url: string;
  ownerName: string;
  ownerNim: string;
}

export interface DocPreviewData {
  title: string;
  files: string[];
  activeIdx: number;
}

export interface VerificationResumeState {
  achievementId: string;
  activeFileIdx: number;
  rejectNote: string;
}

interface AppContextValue {
  currentLang: Language;
  setLanguage: (lang: Language) => void;
  currentRole: UserRole;
  activeShell: ActiveShell;
  setActiveShell: (shell: ActiveShell) => void;
  currentStudentPage: StudentPage;
  setCurrentStudentPage: (page: StudentPage) => void;
  currentAdminPage: AdminPage;
  setCurrentAdminPage: (page: AdminPage) => void;
  authModalOpen: boolean;
  authModalMode: 'login' | 'register';
  openAuthModal: (mode?: 'login' | 'register') => void;
  closeAuthModal: () => void;
  enterRoleWorkspace: (role: Exclude<UserRole, null>) => void;
  logoutSession: () => void;
  returnToLandingPage: () => void;
  resumeRoleWorkspace: () => void;
  activePreviewNim: string | null;
  previousShellBeforePortfolio: Exclude<ActiveShell, 'portfolio'>;
  openPortfolioPage: (nim: string) => void;
  closePortfolioPage: () => void;
  verificationResumeState: VerificationResumeState | null;
  setVerificationResumeState: React.Dispatch<
    React.SetStateAction<VerificationResumeState | null>
  >;
  portfolios: StudentPortfolio[];
  studentProfile: StudentProfileState;
  updateStudentProfile: (
    updater: (prev: StudentProfileState) => StudentProfileState,
    previousNim?: string
  ) => void;
  achievements: Achievement[];
  setAchievements: React.Dispatch<React.SetStateAction<Achievement[]>>;
  organizations: OrganizationItem[];
  setOrganizations: React.Dispatch<React.SetStateAction<OrganizationItem[]>>;
  trainings: TrainingItem[];
  setTrainings: React.Dispatch<React.SetStateAction<TrainingItem[]>>;
  communityServices: CommunityServiceItem[];
  setCommunityServices: React.Dispatch<
    React.SetStateAction<CommunityServiceItem[]>
  >;
  activityLogs: AdminActivityLog[];
  setActivityLogs: React.Dispatch<React.SetStateAction<AdminActivityLog[]>>;
  qrModal: QrModalData | null;
  openQrModal: (url: string, ownerName?: string, ownerNim?: string) => void;
  closeQrModal: () => void;
  docPreview: DocPreviewData | null;
  openDocPreview: (title: string, files: string[], activeIdx?: number) => void;
  closeDocPreview: () => void;
  toastMessage: string | null;
  showToast: (message: string) => void;
  copyPortfolioLink: (url: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [currentLang, setCurrentLang] = useState<Language>('id');
  const [currentRole, setCurrentRole] = useState<UserRole>(null);
  const [activeShell, setActiveShell] = useState<ActiveShell>('public');
  const [currentStudentPage, setCurrentStudentPage] =
    useState<StudentPage>('dashboard');
  const [currentAdminPage, setCurrentAdminPage] =
    useState<AdminPage>('dashboard');

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>(
    'login'
  );

  const [activePreviewNim, setActivePreviewNim] = useState<string | null>(null);
  const [previousShellBeforePortfolio, setPreviousShellBeforePortfolio] =
    useState<Exclude<ActiveShell, 'portfolio'>>('public');
  const [verificationResumeState, setVerificationResumeState] =
    useState<VerificationResumeState | null>(null);
  const previousScrollYRef = useRef<number>(0);

  const [studentProfile, setStudentProfile] = useState<StudentProfileState>(
    initialStudentProfile
  );
  const [portfolios, setPortfolios] =
    useState<StudentPortfolio[]>(seedPortfolios);
  const [achievements, setAchievements] =
    useState<Achievement[]>(seedAchievements);
  const [organizations, setOrganizations] =
    useState<OrganizationItem[]>(seedOrgs);
  const [trainings, setTrainings] = useState<TrainingItem[]>(seedTrainings);
  const [communityServices, setCommunityServices] =
    useState<CommunityServiceItem[]>(seedCommunity);
  const [activityLogs, setActivityLogs] =
    useState<AdminActivityLog[]>(seedLogs);

  const [qrModal, setQrModal] = useState<QrModalData | null>(null);
  const [docPreview, setDocPreview] = useState<DocPreviewData | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | undefined>(undefined);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  }, []);

  const copyPortfolioLink = useCallback(
    (url: string) => {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(url).catch(() => {});
      }
      showToast(
        currentLang === 'id'
          ? `Tautan portofolio disalin: ${url}`
          : `Portfolio link copied: ${url}`
      );
    },
    [currentLang, showToast]
  );

  const updateStudentProfile = useCallback(
    (
      updater: (prev: StudentProfileState) => StudentProfileState,
      previousNim?: string
    ) => {
      setStudentProfile((prev) => {
        const next = updater(prev);
        const synced = syncProfileWithPortfolios(
          portfolios,
          achievements,
          next,
          previousNim ?? prev.nim
        );
        setPortfolios(synced.updatedPortfolios);
        setAchievements(synced.updatedAchievements);
        return next;
      });
    },
    [portfolios, achievements]
  );

  const openAuthModal = (mode: 'login' | 'register' = 'login') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const closeAuthModal = () => setAuthModalOpen(false);

  const enterRoleWorkspace = (role: Exclude<UserRole, null>) => {
    setVerificationResumeState(null);
    setCurrentRole(role);
    setActiveShell(role);
    if (role === 'student') setCurrentStudentPage('dashboard');
    if (role === 'admin') setCurrentAdminPage('dashboard');
    window.scrollTo(0, 0);
  };

  const logoutSession = () => {
    setVerificationResumeState(null);
    setCurrentRole(null);
    setActiveShell('public');
    window.scrollTo(0, 0);
    showToast(
      currentLang === 'id'
        ? 'Anda telah keluar dari sesi.'
        : 'You have logged out.'
    );
  };

  const returnToLandingPage = () => {
    setVerificationResumeState(null);
    setActiveShell('public');
    window.scrollTo(0, 0);
  };

  const resumeRoleWorkspace = () => {
    if (!currentRole) {
      openAuthModal('login');
      return;
    }
    setActiveShell(currentRole);
    window.scrollTo(0, 0);
  };

  const openPortfolioPage = (nim: string) => {
    if (activeShell !== 'portfolio') {
      setPreviousShellBeforePortfolio(activeShell);
    }
    previousScrollYRef.current = window.scrollY || window.pageYOffset || 0;
    setActivePreviewNim(nim);
    setActiveShell('portfolio');
    window.scrollTo(0, 0);
  };

  const closePortfolioPage = () => {
    setActivePreviewNim(null);
    setActiveShell(previousShellBeforePortfolio);
    window.requestAnimationFrame(() => {
      window.scrollTo(0, previousScrollYRef.current);
    });
  };

  const openQrModal = (url: string, ownerName?: string, ownerNim?: string) => {
    setQrModal({
      url,
      ownerName: ownerName || studentProfile.name,
      ownerNim: ownerNim || studentProfile.nim,
    });
  };

  const closeQrModal = () => setQrModal(null);

  const openDocPreview = (title: string, files: string[], activeIdx = 0) => {
    setDocPreview({
      title,
      files: files.length ? files : ['Sertifikat_Bukti.pdf'],
      activeIdx,
    });
  };

  const closeDocPreview = () => setDocPreview(null);

  return (
    <AppContext.Provider
      value={{
        currentLang,
        setLanguage: setCurrentLang,
        currentRole,
        activeShell,
        setActiveShell,
        currentStudentPage,
        setCurrentStudentPage,
        currentAdminPage,
        setCurrentAdminPage,
        authModalOpen,
        authModalMode,
        openAuthModal,
        closeAuthModal,
        enterRoleWorkspace,
        logoutSession,
        returnToLandingPage,
        resumeRoleWorkspace,
        activePreviewNim,
        previousShellBeforePortfolio,
        openPortfolioPage,
        closePortfolioPage,
        verificationResumeState,
        setVerificationResumeState,
        portfolios,
        studentProfile,
        updateStudentProfile,
        achievements,
        setAchievements,
        organizations,
        setOrganizations,
        trainings,
        setTrainings,
        communityServices,
        setCommunityServices,
        activityLogs,
        setActivityLogs,
        qrModal,
        openQrModal,
        closeQrModal,
        docPreview,
        openDocPreview,
        closeDocPreview,
        toastMessage,
        showToast,
        copyPortfolioLink,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}