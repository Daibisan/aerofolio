import type { StudentPortfolio } from '../../types/aerofolio';
import { useApp } from '../../context/AppContext';
import { translations } from '../../i18n/dictionary';
import { prodiTopAccent } from '../../data/seedData';
import { AvatarOrb } from '../common/AvatarOrb';

export function PortfolioCard({ student }: { student: StudentPortfolio }) {
  const { currentLang, openPortfolioPage } = useApp();
  const t = translations[currentLang];
  const topBar =
    prodiTopAccent[student.prodi] ||
    'linear-gradient(90deg, #005EA8, #38BDF8)';

  return (
    <article className="student-acrylic-card h-full p-6 flex flex-col justify-between space-y-4">
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '2.5px',
          background: topBar,
          opacity: 0.78,
        }}
      />

      <div className="space-y-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <AvatarOrb
            name={student.name}
            hasPhoto={student.hasPhoto}
            photoUrl={student.photoUrl}
            avatarSvg={student.avatarSvg}
            orbGradient={student.orbGradient}
          />
          <div className="min-w-0">
            <h3 className="font-semibold text-base text-[#0B253A] truncate">
              {student.name}
            </h3>
            <p className="text-xs font-semibold text-[#004D8C] truncate">
              {student.prodi} - {student.nim}
            </p>
          </div>
        </div>
        <p className="text-sm text-[#23415A] leading-relaxed line-clamp-3">
          {student.bio}
        </p>
      </div>

      <div className="pt-3 border-t border-[#B8DFF2]/80 flex items-center justify-between gap-2">
        <span className="badge-verified">
          ✓ {student.verifiedCount} {t.verifiedLabel}
        </span>
        <button
          type="button"
          onClick={() => openPortfolioPage(student.nim)}
          className="button-glass-tactile text-xs px-3.5 h-8"
        >
          {t.viewPortfolioBtn} →
        </button>
      </div>
    </article>
  );
}