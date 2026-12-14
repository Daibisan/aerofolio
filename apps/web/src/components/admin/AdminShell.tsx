import type { AdminPage } from '../../types/aerofolio';
import { useApp } from '../../context/AppContext';
import { translations } from '../../i18n/dictionary';
import { AppHeader } from '../common/AppHeader';
import { AppFooter } from '../common/AppFooter';
import { AdminDashboardPage } from './AdminDashboardPage';
import { AdminVerificationsPage } from './AdminVerificationsPage';

export function AdminShell() {
  const {
    currentLang,
    currentAdminPage,
    setCurrentAdminPage,
    returnToLandingPage,
    logoutSession,
  } = useApp();

  const t = translations[currentLang];

  const navItems: { id: AdminPage; label: string }[] = [
    { id: 'dashboard', label: t.navAdmDashboard },
    { id: 'verifications', label: t.navAdmVerifications },
  ];

  return (
    <div id="admin-shell" className="min-h-screen flex flex-col">
      <AppHeader
        subtitle={t.adminPortalLabel}
        variant="admin"
        onLogoClick={returnToLandingPage}
        centerNav={
          <nav className="hidden lg:flex items-center gap-1.5">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setCurrentAdminPage(item.id)}
                className={`nav-workspace-pill ${
                  currentAdminPage === item.id ? 'nav-workspace-pill-active' : ''
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        }
        rightExtra={
          <button
            type="button"
            onClick={logoutSession}
            className="button-glass-tactile text-xs h-8 px-3.5 text-[#881337]"
          >
            {t.logoutBtn}
          </button>
        }
      />

      <div className="lg:hidden sticky top-16 z-30 bg-white/85 backdrop-blur-md border-b border-[#B8DFF2] px-4 py-2 overflow-x-auto">
        <div className="flex items-center gap-1.5 min-w-max">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setCurrentAdminPage(item.id)}
              className={`nav-workspace-pill text-xs ${
                currentAdminPage === item.id ? 'nav-workspace-pill-active' : ''
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-22 lg:pt-24 pb-12">
        {currentAdminPage === 'verifications' ? (
          <AdminVerificationsPage />
        ) : (
          <AdminDashboardPage />
        )}
      </main>

      <AppFooter />
    </div>
  );
}