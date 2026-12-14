import { useApp } from '../../context/AppContext';
import { tr } from '../../i18n/dictionary';
import { AvatarOrb } from '../common/AvatarOrb';
import { StatusBadge } from '../common/StatusBadge';

export function StudentDashboardPage() {
  const {
    currentLang,
    studentProfile,
    achievements,
    organizations,
    trainings,
    communityServices,
    setCurrentStudentPage,
    openPortfolioPage,
    openQrModal,
    copyPortfolioLink,
  } = useApp();

  const myAchievements = achievements.filter(
    (a) => a.nim === studentProfile.nim || a.nim === '11220930000014'
  );
  const verifiedCount = myAchievements.filter(
    (a) => a.status === 'terverifikasi'
  ).length;
  const pendingCount = myAchievements.filter(
    (a) => a.status === 'menunggu'
  ).length;
  const rejectedCount = myAchievements.filter(
    (a) => a.status === 'ditolak'
  ).length;

  const portfolioUrl = `https://aerofolio.kampus.ac.id/p/${studentProfile.nim}`;

  return (
    <div className="space-y-6 window-glide">
      <section className="card-aero-glass p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <AvatarOrb
            name={studentProfile.name}
            hasPhoto={studentProfile.hasPhoto}
            photoUrl={studentProfile.photoUrl}
            avatarSvg={studentProfile.avatarSvg}
            sizeClass="w-14 h-14"
            textSizeClass="text-lg"
          />
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#0B253A]">
              {tr(currentLang, 'stuWelcome', studentProfile.name)}
            </h1>
            <p className="text-xs sm:text-sm text-[#3E5C76] mt-0.5">
              {tr(currentLang, 'stuDashSubtitle')}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => openPortfolioPage(studentProfile.nim)}
          className="button-primary text-xs sm:text-sm shrink-0"
        >
          ✨ {tr(currentLang, 'previewPortfolioBtn')}
        </button>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="stat-aero-card p-5 space-y-1">
          <p className="text-xs font-semibold text-[#3E5C76]">
            {tr(currentLang, 'statTotalAch')}
          </p>
          <p className="text-3xl font-bold text-[#005EA8]">
            {myAchievements.length}
          </p>
          <p className="text-[11px] font-medium text-[#23415A]">
            {tr(
              currentLang,
              'statAchBreakdown',
              verifiedCount,
              pendingCount,
              rejectedCount
            )}
          </p>
        </div>

        <div className="stat-aero-card p-5 space-y-1">
          <p className="text-xs font-semibold text-[#3E5C76]">
            {tr(currentLang, 'statVerified')}
          </p>
          <p className="text-3xl font-bold text-[#1B7A2F]">{verifiedCount}</p>
          <p className="text-xs text-[#3E5C76]">
            {tr(currentLang, 'statVerifiedSub')}
          </p>
        </div>

        <div className="stat-aero-card p-5 space-y-1">
          <p className="text-xs font-semibold text-[#3E5C76]">
            {tr(currentLang, 'statPending')}
          </p>
          <p className="text-3xl font-bold text-[#007791]">{pendingCount}</p>
          <p className="text-xs text-[#3E5C76]">
            {tr(currentLang, 'statPendingSub')}
          </p>
        </div>

        <div className="stat-aero-card p-5 space-y-1">
          <p className="text-xs font-semibold text-[#3E5C76]">
            {tr(currentLang, 'statRejected')}
          </p>
          <p className="text-3xl font-bold text-[#9F1239]">{rejectedCount}</p>
          <p className="text-xs text-[#3E5C76]">
            {tr(currentLang, 'statRejectedSub')}
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => setCurrentStudentPage('organizations')}
          className="stat-aero-card p-4 text-left flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-semibold text-[#3E5C76]">
              {tr(currentLang, 'statOrg')}
            </p>
            <p className="text-2xl font-bold text-[#0B253A]">
              {organizations.length}
            </p>
            <p className="text-xs text-[#3E5C76]">
              {tr(currentLang, 'statOrgSub')}
            </p>
          </div>
          <span className="text-2xl">🏛️</span>
        </button>

        <button
          type="button"
          onClick={() => setCurrentStudentPage('trainings')}
          className="stat-aero-card p-4 text-left flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-semibold text-[#3E5C76]">
              {tr(currentLang, 'statTrn')}
            </p>
            <p className="text-2xl font-bold text-[#0B253A]">
              {trainings.length}
            </p>
            <p className="text-xs text-[#3E5C76]">
              {tr(currentLang, 'statTrnSub')}
            </p>
          </div>
          <span className="text-2xl">🎓</span>
        </button>

        <button
          type="button"
          onClick={() => setCurrentStudentPage('community')}
          className="stat-aero-card p-4 text-left flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-semibold text-[#3E5C76]">
              {tr(currentLang, 'statComm')}
            </p>
            <p className="text-2xl font-bold text-[#0B253A]">
              {communityServices.length}
            </p>
            <p className="text-xs text-[#3E5C76]">
              {tr(currentLang, 'statCommSub')}
            </p>
          </div>
          <span className="text-2xl">🤝</span>
        </button>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 card-aero-glass p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#0B253A]">
                {tr(currentLang, 'recentAchTitle')}
              </h2>
              <p className="text-xs text-[#3E5C76]">
                {tr(currentLang, 'recentAchSub')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCurrentStudentPage('achievements')}
              className="button-glass-tactile text-xs h-8 px-3 shrink-0"
            >
              {tr(currentLang, 'viewAllBtn')}
            </button>
          </div>

          <div className="space-y-3">
            {myAchievements.slice(0, 4).map((ach) => (
              <div
                key={ach.id}
                className="p-3.5 rounded-2xl bg-white/80 border border-[#B8DFF2] space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-sm text-[#0B253A]">
                    {ach.title}
                  </p>
                  <StatusBadge status={ach.status} />
                </div>
                <p className="text-xs text-[#3E5C76]">
                  {ach.organizer} • {ach.year}
                </p>
                {ach.status === 'ditolak' && ach.rejectionReason && (
                  <p className="text-xs text-[#881337] bg-[#FFE4E6] px-2.5 py-1.5 rounded-lg border border-[#FDA4AF]">
                    <strong>{tr(currentLang, 'rejectReasonPrefix')}:</strong>{' '}
                    {ach.rejectionReason}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 card-aero-glass p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base sm:text-lg font-bold text-[#0B253A]">
                {tr(currentLang, 'portfolioCardTitle')}
              </h2>
              <span
                className={
                  studentProfile.isPublic ? 'badge-verified' : 'badge-pending'
                }
              >
                {studentProfile.isPublic
                  ? tr(currentLang, 'publicActive')
                  : tr(currentLang, 'privateMode')}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#23415A] leading-relaxed">
              {tr(currentLang, 'portfolioCardDesc')}
            </p>
            <div className="p-2.5 rounded-xl bg-white/90 border border-[#96D4F2] flex items-center justify-between gap-2">
              <span className="text-xs font-mono text-[#005EA8] truncate">
                {portfolioUrl}
              </span>
              <button
                type="button"
                onClick={() => copyPortfolioLink(portfolioUrl)}
                className="button-glass-tactile text-xs h-7 px-2.5 shrink-0"
              >
                {tr(currentLang, 'copyLinkShort')}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              onClick={() => openPortfolioPage(studentProfile.nim)}
              className="button-primary text-xs h-9 px-4"
            >
              {tr(currentLang, 'previewPortfolioBtn')}
            </button>
            <button
              type="button"
              onClick={() =>
                openQrModal(
                  portfolioUrl,
                  studentProfile.name,
                  studentProfile.nim
                )
              }
              className="button-glass-tactile text-xs h-9 px-3.5"
            >
              📱 {tr(currentLang, 'showQrBtn')}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}