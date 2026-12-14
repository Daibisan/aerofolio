import { useApp } from '../../context/AppContext';
import {
  translations,
  tr,
  formatCategoryLabel,
  formatLevelLabel,
} from '../../i18n/dictionary';
import { AvatarOrb } from '../common/AvatarOrb';
import { QrCodeSvg } from '../common/QrCodeSvg';

export function PortfolioShell() {
  const {
    currentLang,
    setLanguage,
    activePreviewNim,
    previousShellBeforePortfolio,
    closePortfolioPage,
    portfolios,
    studentProfile,
    achievements,
    organizations,
    trainings,
    communityServices,
    openDocPreview,
    openQrModal,
    copyPortfolioLink,
  } = useApp();

  const t = translations[currentLang];
  const targetNim = activePreviewNim || studentProfile.nim;
  const student =
    portfolios.find((p) => p.nim === targetNim) || portfolios[0];

  const isOwnAccount =
    student.nim === studentProfile.nim || student.nim === '11220930000014';

  const displayName = isOwnAccount ? studentProfile.name : student.name;
  const displayProdi = isOwnAccount ? studentProfile.prodi : student.prodi;
  const displayBio = isOwnAccount ? studentProfile.bio : student.bio;
  const displayHasPhoto = isOwnAccount
    ? studentProfile.hasPhoto
    : student.hasPhoto;
  const displayPhotoUrl = isOwnAccount
    ? studentProfile.photoUrl
    : student.photoUrl;

  const studentAchievements = achievements.filter(
    (a) =>
      (a.nim === student.nim || (isOwnAccount && a.nim === '11220930000014')) &&
      a.status === 'terverifikasi'
  );

  const portfolioUrl = `https://aerofolio.kampus.ac.id/p/${student.nim}`;
  const backLabel =
    previousShellBeforePortfolio === 'student'
      ? t.backToDashboard
      : previousShellBeforePortfolio === 'admin'
        ? t.backToAdmin
        : t.backToDirectory;

  return (
    <div id="portfolio-shell" className="min-h-screen relative z-10 pb-16">
      <header className="navbar-light-aero sticky top-0 z-40 w-full no-print">
        <div className="max-w-5xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={closePortfolioPage}
            className="button-glass-tactile text-xs sm:text-sm h-9 px-3.5"
          >
            ← {backLabel}
          </button>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex items-center p-1 rounded-full bg-[#D8F3FF]/90 border border-[#96D4F2]">
              <button
                type="button"
                onClick={() => setLanguage('id')}
                className={
                  currentLang === 'id'
                    ? 'px-2.5 py-1 rounded-full text-xs font-semibold bg-gradient-to-b from-[#0098B8] to-[#007791] text-white'
                    : 'px-2.5 py-1 rounded-full text-xs font-semibold text-[#0B253A]'
                }
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={
                  currentLang === 'en'
                    ? 'px-2.5 py-1 rounded-full text-xs font-semibold bg-gradient-to-b from-[#0098B8] to-[#007791] text-white'
                    : 'px-2.5 py-1 rounded-full text-xs font-semibold text-[#0B253A]'
                }
              >
                EN
              </button>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="button-primary text-xs h-9 px-4"
            >
              🖨️ {tr(currentLang, 'portPrintPdfBtn')}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        <section className="card-aero-glass p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
              <AvatarOrb
                name={displayName}
                hasPhoto={displayHasPhoto}
                photoUrl={displayPhotoUrl}
                avatarSvg={student.avatarSvg}
                orbGradient={student.orbGradient}
                sizeClass="w-20 h-20"
                textSizeClass="text-2xl"
              />
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-bold text-[#0B253A]">
                    {displayName}
                  </h1>
                  <span className="badge-verified">
                    ✓ {student.verifiedCount} {t.verifiedLabel}
                  </span>
                </div>
                <p className="text-sm font-semibold text-[#005EA8]">
                  {displayProdi} • NIM {student.nim}
                </p>
                <p className="text-sm text-[#23415A] max-w-2xl leading-relaxed">
                  {displayBio}
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1 no-print">
                  <button
                    type="button"
                    onClick={() => copyPortfolioLink(portfolioUrl)}
                    className="button-glass-tactile text-xs h-8 px-3"
                  >
                    🔗 {tr(currentLang, 'copyUrlBtn')}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      openQrModal(portfolioUrl, displayName, student.nim)
                    }
                    className="button-glass-tactile text-xs h-8 px-3"
                  >
                    📱 {tr(currentLang, 'showQrBtn')}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center p-3 rounded-2xl bg-white/90 border border-[#96D4F2] shrink-0 self-start md:self-center">
              <QrCodeSvg sizeClass="w-24 h-24" />
              <span className="text-[10px] font-semibold text-[#3E5C76] mt-1">
                {tr(currentLang, 'portQrLabel')}
              </span>
            </div>
          </div>
        </section>

        <section className="card-aero-glass p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#0B253A] border-b border-[#B8DFF2] pb-2.5">
            🏆 {tr(currentLang, 'portSecAchievements')} ({studentAchievements.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {studentAchievements.map((ach) => (
              <div
                key={ach.id}
                className="p-4 rounded-2xl bg-white/80 border border-[#B8DFF2] flex flex-col justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="badge-verified">
                      ✓ {tr(currentLang, 'statusVerified')}
                    </span>
                    <span className="text-xs font-semibold text-[#005EA8]">
                      {formatCategoryLabel(ach.category, currentLang)} •{' '}
                      {formatLevelLabel(ach.level, currentLang)}
                    </span>
                  </div>
                  <h3 className="font-semibold text-sm sm:text-base text-[#0B253A]">
                    {ach.title}
                  </h3>
                  <p className="text-xs text-[#3E5C76]">
                    {ach.organizer} • {ach.year} • <strong>{ach.rank}</strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openDocPreview(ach.title, ach.files)}
                  className="button-glass-tactile text-xs h-8 px-3 self-start no-print"
                >
                  📎 {tr(currentLang, 'viewEvidence', ach.files.length)}
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="card-aero-glass p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#0B253A] border-b border-[#B8DFF2] pb-2.5">
            🏛️ {tr(currentLang, 'portSecOrganizations')} ({organizations.length})
          </h2>
          <div className="space-y-3">
            {organizations.map((org, idx) => (
              <div
                key={org.id || idx}
                className="p-4 rounded-2xl bg-white/80 border border-[#B8DFF2] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <h3 className="font-semibold text-sm sm:text-base text-[#0B253A]">
                    {org.role} — {org.name}
                  </h3>
                  <p className="text-xs font-semibold text-[#005EA8]">
                    {tr(currentLang, 'portPeriodPrefix')}: {org.period}
                  </p>
                  <p className="text-xs sm:text-sm text-[#23415A]">{org.desc}</p>
                </div>
                {org.hasCert && org.certFile && (
                  <button
                    type="button"
                    onClick={() => openDocPreview(org.name, [org.certFile])}
                    className="button-glass-tactile text-xs h-8 px-3 shrink-0 no-print"
                  >
                    📜 {tr(currentLang, 'viewCert')}
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="card-aero-glass p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#0B253A] border-b border-[#B8DFF2] pb-2.5">
              🎓 {tr(currentLang, 'portSecTrainings')} ({trainings.length})
            </h2>
            <div className="space-y-3">
              {trainings.map((trn, idx) => (
                <div
                  key={trn.id || idx}
                  className="p-4 rounded-2xl bg-white/80 border border-[#B8DFF2] space-y-2"
                >
                  <h3 className="font-semibold text-sm text-[#0B253A]">
                    {trn.title}
                  </h3>
                  <p className="text-xs text-[#3E5C76]">
                    {trn.organizer} • {trn.date}
                  </p>
                  <button
                    type="button"
                    onClick={() => openDocPreview(trn.title, [trn.certFile])}
                    className="button-glass-tactile text-xs h-7 px-3 no-print"
                  >
                    📜 {tr(currentLang, 'viewCert')}
                  </button>
                </div>
              ))}
            </div>
          </section>

          <section className="card-aero-glass p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#0B253A] border-b border-[#B8DFF2] pb-2.5">
              🤝 {tr(currentLang, 'portSecCommunity')} ({communityServices.length})
            </h2>
            <div className="space-y-3">
              {communityServices.map((com, idx) => (
                <div
                  key={com.id || idx}
                  className="p-4 rounded-2xl bg-white/80 border border-[#B8DFF2] space-y-2"
                >
                  <h3 className="font-semibold text-sm text-[#0B253A]">
                    {com.title}
                  </h3>
                  <p className="text-xs text-[#3E5C76]">{com.date}</p>
                  <button
                    type="button"
                    onClick={() => openDocPreview(com.title, com.files)}
                    className="button-glass-tactile text-xs h-7 px-3 no-print"
                  >
                    📷 {tr(currentLang, 'viewDoc', com.files.length)}
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}