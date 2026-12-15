import { AppProvider } from './context/AppContext';
import { AmbientBackground } from './components/common/AmbientBackground';
import { AppRoutes } from './router/AppRoutes';
import { AuthModal } from './components/auth/AuthModal';
import { QrCodeModal } from './components/common/QrCodeModal';
import { DocumentPreviewModal } from './components/common/DocumentPreviewModal';
import { ToastNotification } from './components/common/ToastNotification';

export default function App() {
  return (
    <AppProvider>
      <AmbientBackground />
      <AppRoutes />
      <AuthModal />
      <QrCodeModal />
      <DocumentPreviewModal />
      <ToastNotification />
    </AppProvider>
  );
}