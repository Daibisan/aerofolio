import type { AchievementStatus } from '../../types/aerofolio';
import { useApp } from '../../context/AppContext';
import { tr } from '../../i18n/dictionary';

export function StatusBadge({ status }: { status: AchievementStatus }) {
  const { currentLang } = useApp();

  if (status === 'terverifikasi') {
    return (
      <span className="badge-verified">
        ✓ {tr(currentLang, 'statusVerified')}
      </span>
    );
  }
  if (status === 'ditolak') {
    return (
      <span className="badge-rejected">
        ✕ {tr(currentLang, 'statusRejected')}
      </span>
    );
  }
  return (
    <span className="badge-pending">
      ⏳ {tr(currentLang, 'statusPending')}
    </span>
  );
}