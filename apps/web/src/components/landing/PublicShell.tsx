import type { MouseEvent } from 'react';
import { useApp } from '../../context/AppContext';
import { translations } from '../../i18n/dictionary';
import { useSmoothWheelScroll } from '../../hooks/useSmoothWheelScroll';
import { AppHeader } from '../common/AppHeader';
import { AppFooter } from '../common/AppFooter';
import { HeroSection } from './HeroSection';
import { DirectorySection } from './DirectorySection';

export function PublicShell() {
  const {
    currentLang,
    currentRole,
    activeShell,
    authModalOpen,
    openAuthModal,
    resumeRoleWorkspace,
  } = useApp();

  const isWheelEnabled = activeShell === 'public' && !authModalOpen;
  const { smoothScrollTo } = useSmoothWheelScroll(isWheelEnabled);

  const t = translations[currentLang];
  const authButtonLabel =
    currentRole === 'student'
      ? t.navBackToDashboardStu
      : currentRole === 'admin'
        ? t.navBackToDashboardAdm
        : t.navLogin;

  const handleHeaderAuthAction = () => {
    if (currentRole === 'student' || currentRole === 'admin') {
      resumeRoleWorkspace();
    } else {
      openAuthModal('login');
    }
  };

  const handleExploreClick = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const target = document.getElementById('explore-portfolios');
    if (target) smoothScrollTo(target.offsetTop, 1050);
  };

  return (
    <div id="public-shell">
      <AppHeader
        subtitle={t.navSubtitle}
        variant="public"
        onLogoClick={() => smoothScrollTo(0, 1050)}
        rightExtra={
          <button
            type="button"
            onClick={handleHeaderAuthAction}
            className="button-header-login"
          >
            <span>{authButtonLabel}</span>
          </button>
        }
      />

      <main className="relative z-10">
        <HeroSection
          onStartAction={handleHeaderAuthAction}
          onExploreClick={handleExploreClick}
        />
        <DirectorySection />
      </main>

      <AppFooter />
    </div>
  );
}