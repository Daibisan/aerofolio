import { AppProvider, useApp } from './context/AppContext';
import { AmbientBackground } from './components/common/AmbientBackground';
import { PublicShell } from './components/landing/PublicShell';
import { StudentShell } from './components/student/StudentShell';
import { AdminShell } from './components/admin/AdminShell';
import { PortfolioShell } from './components/portfolio/PortfolioShell';
import { AuthModal } from './components/auth/AuthModal';
import { QrCodeModal } from './components/common/QrCodeModal';
import { DocumentPreviewModal } from './components/common/DocumentPreviewModal';
import { ToastNotification } from './components/common/ToastNotification';

function AeroFolioRouter() {
  const { activeShell } = useApp();

  return (
    <>
      <AmbientBackground />
      {activeShell === 'public' && <PublicShell />}
      {activeShell === 'student' && <StudentShell />}
      {activeShell === 'admin' && <AdminShell />}
      {activeShell === 'portfolio' && <PortfolioShell />}
      <AuthModal />
      <QrCodeModal />
      <DocumentPreviewModal />
      <ToastNotification />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AeroFolioRouter />
    </AppProvider>
  );
}