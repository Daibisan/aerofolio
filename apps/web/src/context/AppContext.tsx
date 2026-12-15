import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
  type ReactNode,
} from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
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
import {
  getAuthToken,
  getStoredUser,
  setAuthSession,
  clearAuthSession,
  authApi,
  portfolioApi,
  studentApi,
  adminApi,
  mapPublicCardFromApi,
  mapStudentProfileFromApi,
  mapAchievementFromApi,
  mapOrganizationFromApi,
  mapTrainingFromApi,
  mapCommunityFromApi,
} from '../services/api';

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

interface AppContextValue {
  currentLang: Language;
  setLanguage: (lang: Language) => void;
  currentRole: UserRole;
  activeShell: ActiveShell;
  setCurrentStudentPage: (page: StudentPage) => void;
  setCurrentAdminPage: (page: AdminPage) => void;
  authModalOpen: boolean;
  authModalMode: 'login' | 'register';
  openAuthModal: (mode?: 'login' | 'register') => void;
  closeAuthModal: () => void;
  loginUser: (email: string, password: string) => Promise<void>;
  registerUser: (payload: {
    email: string;
    password: string;
    full_name: string;
    nim: string;
    major: string;
  }) => Promise<void>;
  enterRoleWorkspace: (role: Exclude<UserRole, null>) => void;
  logoutSession: () => void;
  returnToLandingPage: () => void;
  resumeRoleWorkspace: () => void;
  previousShellBeforePortfolio: Exclude<ActiveShell, 'portfolio'>;
  openPortfolioPage: (nim: string) => void;
  closePortfolioPage: () => void;
  portfolios: StudentPortfolio[];
  refreshPortfolios: () => Promise<void>;
  refreshStudentData: () => Promise<void>;
  refreshAdminData: () => Promise<void>;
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
  const navigate = useNavigate();
  const location = useLocation();

  const [currentLang, setCurrentLang] = useState<Language>('id');
  const [currentRole, setCurrentRole] = useState<UserRole>(() => {
    const token = getAuthToken();
    const user = getStoredUser();
    return token && user ? user.role : null;
  });

  const activeShell: ActiveShell = location.pathname.startsWith('/student')
    ? 'student'
    : location.pathname.startsWith('/admin')
      ? 'admin'
      : location.pathname.startsWith('/portfolio')
        ? 'portfolio'
        : 'public';

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>(
    'login'
  );

  const [previousShellBeforePortfolio, setPreviousShellBeforePortfolio] =
    useState<Exclude<ActiveShell, 'portfolio'>>('public');
  const hasInAppPortfolioHistoryRef = useRef(false);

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
    }, 3400);
  }, []);

  const refreshPortfolios = useCallback(async () => {
    try {
      const res = await portfolioApi.listPublic({ page: 1, limit: 50 });
      setPortfolios(res.data.map(mapPublicCardFromApi));
    } catch {
      // Tetap pertahankan state saat ini jika server belum aktif
    }
  }, []);

  const refreshStudentData = useCallback(async () => {
    if (!getAuthToken()) return;
    try {
      const [profRes, achRes, orgRes, trnRes, comRes] = await Promise.all([
        studentApi.getProfile(),
        studentApi.listAchievements(),
        studentApi.listOrganizations(),
        studentApi.listTrainings(),
        studentApi.listCommunityServices(),
      ]);

      const mappedProfile = mapStudentProfileFromApi(profRes.data);
      setStudentProfile(mappedProfile);

      const ownerMeta = {
        name: mappedProfile.name,
        nim: mappedProfile.nim,
        prodi: mappedProfile.prodi,
      };
      setAchievements(
        achRes.data.map((a) => mapAchievementFromApi(a, ownerMeta))
      );
      setOrganizations(orgRes.data.map(mapOrganizationFromApi));
      setTrainings(trnRes.data.map(mapTrainingFromApi));
      setCommunityServices(comRes.data.map(mapCommunityFromApi));
    } catch (err) {
      if (
        err &&
        typeof err === 'object' &&
        'status' in err &&
        (err as { status: number }).status === 401
      ) {
        clearAuthSession();
        setCurrentRole(null);
      }
    }
  }, []);

  const refreshAdminData = useCallback(async () => {
    if (!getAuthToken()) return;
    try {
      const [pendingRes, verifiedRes, rejectedRes] = await Promise.all([
        adminApi.listAchievementsByStatus('pending'),
        adminApi.listAchievementsByStatus('verified'),
        adminApi.listAchievementsByStatus('rejected'),
      ]);

      const combined = [
        ...pendingRes.data,
        ...verifiedRes.data,
        ...rejectedRes.data,
      ].map((item) => mapAchievementFromApi(item));

      setAchievements(combined);
    } catch (err) {
      if (
        err &&
        typeof err === 'object' &&
        'status' in err &&
        (err as { status: number }).status === 401
      ) {
        clearAuthSession();
        setCurrentRole(null);
      }
    }
  }, []);

  useEffect(() => {
    refreshPortfolios();
    const token = getAuthToken();
    const user = getStoredUser();
    if (token && user) {
      if (user.role === 'student') {
        refreshStudentData();
      } else if (user.role === 'admin') {
        refreshAdminData();
      }
    }
  }, [refreshPortfolios, refreshStudentData, refreshAdminData]);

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

  const setCurrentStudentPage = (page: StudentPage) => {
    navigate(`/student/${page}`);
    window.scrollTo(0, 0);
  };

  const setCurrentAdminPage = (page: AdminPage) => {
    navigate(`/admin/${page}`);
    window.scrollTo(0, 0);
  };

  const openAuthModal = (mode: 'login' | 'register' = 'login') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const closeAuthModal = () => setAuthModalOpen(false);

  const loginUser = async (email: string, password: string) => {
    const res = await authApi.login({ email, password });
    const { token, user } = res.data;
    setAuthSession(token, user);
    setCurrentRole(user.role);
    closeAuthModal();

    if (user.role === 'student') {
      await refreshStudentData();
      navigate('/student/dashboard');
    } else {
      await refreshAdminData();
      navigate('/admin/dashboard');
    }
    window.scrollTo(0, 0);
  };

  const registerUser = async (payload: {
    email: string;
    password: string;
    full_name: string;
    nim: string;
    major: string;
  }) => {
    const res = await authApi.register(payload);
    const { token, user } = res.data;
    setAuthSession(token, user);
    setCurrentRole(user.role);
    closeAuthModal();
    await refreshStudentData();
    navigate('/student/dashboard');
    window.scrollTo(0, 0);
  };

  const enterRoleWorkspace = (role: Exclude<UserRole, null>) => {
    setCurrentRole(role);
    navigate(role === 'student' ? '/student/dashboard' : '/admin/dashboard');
    window.scrollTo(0, 0);
  };

  const logoutSession = () => {
    clearAuthSession();
    setCurrentRole(null);
    navigate('/');
    window.scrollTo(0, 0);
    showToast(
      currentLang === 'id'
        ? 'Anda telah keluar dari sesi.'
        : 'You have logged out.'
    );
  };

  const returnToLandingPage = () => {
    navigate('/');
    window.scrollTo(0, 0);
  };

  const resumeRoleWorkspace = () => {
    if (!currentRole) {
      openAuthModal('login');
      return;
    }
    navigate(
      currentRole === 'student' ? '/student/dashboard' : '/admin/dashboard'
    );
    window.scrollTo(0, 0);
  };

  const openPortfolioPage = (nim: string) => {
    if (activeShell !== 'portfolio') {
      setPreviousShellBeforePortfolio(activeShell);
    }
    hasInAppPortfolioHistoryRef.current = true;
    navigate(`/portfolio/${encodeURIComponent(nim)}`);
    window.scrollTo(0, 0);
  };

  const closePortfolioPage = () => {
    if (hasInAppPortfolioHistoryRef.current) {
      hasInAppPortfolioHistoryRef.current = false;
      navigate(-1);
      return;
    }
    navigate(
      previousShellBeforePortfolio === 'student'
        ? '/student/dashboard'
        : previousShellBeforePortfolio === 'admin'
          ? '/admin/dashboard'
          : '/'
    );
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
        setCurrentStudentPage,
        setCurrentAdminPage,
        authModalOpen,
        authModalMode,
        openAuthModal,
        closeAuthModal,
        loginUser,
        registerUser,
        enterRoleWorkspace,
        logoutSession,
        returnToLandingPage,
        resumeRoleWorkspace,
        previousShellBeforePortfolio,
        openPortfolioPage,
        closePortfolioPage,
        portfolios,
        refreshPortfolios,
        refreshStudentData,
        refreshAdminData,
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