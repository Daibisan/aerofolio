import { useApp } from '../../context/AppContext';
import {
  tr,
  formatCategoryLabel,
  formatLevelLabel,
} from '../../i18n/dictionary';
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

  const verifiedCount = achievements.filter(
    (a) => a.status === 'terverifikasi'
  ).length;
  const pendingCount = achievements.filter(
    (a) => a.status === 'menunggu'
  ).length;
  const rejectedCount = achievements.filter(
    (a) => a.status === 'ditolak'
  ).length;

  const portfolioUrl = `${window.location.origin}/portfolio/${studentProfile.nim}`;

  return (
    <div className="space-y-6">
      <section className="card-aero-main p-6 md:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5 window-glide">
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
            <span className="badge-aqua text-xs mb-1">
              {studentProfile.prodi} • {studentProfile.nim}
            </span>
            <h1 className="text-2xl sm:text-3xl font-semibold text-[#0B253A]">
              {tr(currentLang, 'stuWelcome', studentProfile.name)}
            </h1>
            <p className="text-sm text-[#24435C] mt-0.5">
              {tr(currentLang, 'stuDashSubtitle')}
            </p>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          onClick={() => setCurrentStudentPage('achievements')}
          className="card-aero-sub card-aero-hover p-4 cursor-pointer space-y-1.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#3E5C76]">
              {tr(currentLang, 'statTotalAch')}
            </span>
            <span className="aero-orb-icon w-7 h-7 bg-gradient-to-b from-[#34D399] to-[#1B7A2F] text-white text-xs">
              🏆
            </span>
          </div>
          <p className="text-2xl sm:text-3xl font-semibold text-[#0B253A]">
            {achievements.length}
          </p>
          <p className="text-[11px] font-medium text-[#3E5C76] leading-snug">
            {tr(
              currentLang,
              'statAchBreakdown',
              verifiedCount,
              pendingCount,
              rejectedCount
            )}
          </p>
        </div>

        <div
          onClick={() => setCurrentStudentPage('organizations')}
          className="card-aero-sub card-aero-hover p-4 cursor-pointer space-y-1.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#3E5C76]">
              {tr(currentLang, 'statOrg')}
            </span>
            <span className="aero-orb-icon w-7 h-7 bg-gradient-to-b from-[#38BDF8] to-[#005EA8] text-white text-xs">
              🏛️
            </span>
          </div>
          <p className="text-2xl sm:text-3xl font-semibold text-[#005EA8]">
            {organizations.length}
          </p>
          <p className="text-[11px] text-[#3E5C76]">
            {tr(currentLang, 'statOrgSub')}
          </p>
        </div>

        <div
          onClick={() => setCurrentStudentPage('trainings')}
          className="card-aero-sub card-aero-hover p-4 cursor-pointer space-y-1.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#3E5C76]">
              {tr(currentLang, 'statTrn')}
            </span>
            <span className="aero-orb-icon w-7 h-7 bg-gradient-to-b from-[#22D3EE] to-[#007791] text-white text-xs">
              📚
            </span>
          </div>
          <p className="text-2xl sm:text-3xl font-semibold text-[#007791]">
            {trainings.length}
          </p>
          <p className="text-[11px] text-[#3E5C76]">
            {tr(currentLang, 'statTrnSub')}
          </p>
        </div>

        <div
          onClick={() => setCurrentStudentPage('community')}
          className="card-aero-sub card-aero-hover p-4 cursor-pointer space-y-1.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#3E5C76]">
              {tr(currentLang, 'statComm')}
            </span>
            <span className="aero-orb-icon w-7 h-7 bg-gradient-to-b from-[#4ADE80] to-[#15803D] text-white text-xs">
              🌱
            </span>
          </div>
          <p className="text-2xl sm:text-3xl font-semibold text-[#15803D]">
            {communityServices.length}
          </p>
          <p className="text-[11px] text-[#3E5C76]">
            {tr(currentLang, 'statCommSub')}
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 card-aero-sub p-6 flex flex-col justify-between space-y-4 h-full">
          <div className="space-y-4 flex-1 flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-[#B8DFF2]">
              <div>
                <h2 className="text-lg font-semibold text-[#0B253A]">
                  {tr(currentLang, 'recentAchTitle')}
                </h2>
                <p className="text-xs text-[#3E5C76]">
                  {tr(currentLang, 'recentAchSub')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCurrentStudentPage('achievements')}
                className="button-glass-tactile text-xs h-8 px-3.5"
              >
                {tr(currentLang, 'viewAllBtn')}
              </button>
            </div>

            {achievements.length === 0 ? (
              <div className="flex-1 flex items-center justify-center p-5 rounded-2xl bg-white/70 border border-[#B8DFF2] text-center">
                <p className="text-sm text-[#3E5C76]">
                  {currentLang === 'id'
                    ? 'Belum ada prestasi yang diajukan saat ini.'
                    : 'No achievements submitted yet.'}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {achievements.slice(0, 4).map((ach) => (
                  <div
                    key={ach.id}
                    className="p-3.5 rounded-2xl bg-white/80 border border-[#B8DFF2] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <p className="text-sm font-semibold text-[#0B253A] truncate">
                        {ach.title}
                      </p>
                      <p className="text-xs text-[#3E5C76]">
                        {formatCategoryLabel(ach.category, currentLang)} •{' '}
                        {tr(currentLang, 'achLevelPrefix')}{' '}
                        {formatLevelLabel(ach.level, currentLang)} • {ach.year}
                      </p>
                      {ach.status === 'ditolak' && ach.rejectionReason && (
                        <p className="text-[11px] text-[#881337] font-medium mt-1">
                          {tr(currentLang, 'rejectReasonPrefix')}:{' '}
                          {ach.rejectionReason}
                        </p>
                      )}
                    </div>
                    <div className="shrink-0 flex items-center gap-2">
                      <StatusBadge status={ach.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 card-aero-sub p-6 flex flex-col justify-between space-y-4 h-full">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xl font-semibold text-[#0B253A]">
                {tr(currentLang, 'portfolioCardTitle')}
              </h2>
              <span
                className={`${
                  studentProfile.isPublic ? 'badge-verified' : 'badge-pending'
                } shrink-0`}
              >
                {studentProfile.isPublic
                  ? tr(currentLang, 'publicActive')
                  : tr(currentLang, 'privateMode')}
              </span>
            </div>
            <p className="text-sm text-[#3E5C76] leading-relaxed">
              {tr(currentLang, 'portfolioCardDesc')}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-3 border-t border-[#B8DFF2]">
            <button
              type="button"
              onClick={() => openPortfolioPage(studentProfile.nim)}
              className="button-primary text-xs h-10 px-4 w-full"
            >
              👁️ {tr(currentLang, 'previewPortfolioBtn')}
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
              className="button-secondary text-xs h-10 px-4 w-full"
            >
              📱 {tr(currentLang, 'showQrBtn')}
            </button>
            <button
              type="button"
              onClick={() => copyPortfolioLink(portfolioUrl)}
              className="button-glass-tactile text-xs h-10 w-full"
            >
              🔗 {tr(currentLang, 'copyUrlBtn')}
            </button>
            <button
              type="button"
              onClick={() => {
                openPortfolioPage(studentProfile.nim);
                setTimeout(() => window.print(), 450);
              }}
              className="button-glass-tactile text-xs h-10 w-full"
            >
              📄 {tr(currentLang, 'downloadPdfBtn')}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}