import { useApp } from '../../context/AppContext';

export function ToastNotification() {
  const { toastMessage } = useApp();
  if (!toastMessage) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[80] card-aero-glass px-4 py-3 flex items-center gap-2.5 shadow-xl window-glide no-print">
      <span className="aero-orb-icon w-6 h-6 bg-gradient-to-b from-[#34D399] to-[#1B7A2F] text-white text-xs">
        ✓
      </span>
      <span className="text-sm font-medium text-[#0B253A]">{toastMessage}</span>
    </div>
  );
}