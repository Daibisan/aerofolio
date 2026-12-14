import { useApp } from '../../context/AppContext';
import { tr, formatCategoryLabel } from '../../i18n/dictionary';
import { fstProdiList } from '../../data/seedData';

const YEARLY_TREND = [
  { year: '2022', count: 64 },
  { year: '2023', count: 88 },
  { year: '2024', count: 112 },
  { year: '2025', count: 145 },
  { year: '2026', count: 183 },
];

export function AdminDashboardPage() {
  const { currentLang, portfolios, achievements, setCurrentAdminPage } =
    useApp();

  const totalStudents = portfolios.length + 142;
  const totalAch = achievements.length;
  const pendingCount = achievements.filter(
    (a) => a.status === 'menunggu'
  ).length;
  const verifiedCount = achievements.filter(
    (a) => a.status === 'terverifikasi'
  ).length;
  const rejectedCount = achievements.filter(
    (a) => a.status === 'ditolak'
  ).length;

  const academicCount = achievements.filter(
    (a) => a.category === 'Akademik'
  ).length;
  const nonAcademicCount = achievements.filter(
    (a) => a.category === 'Non-akademik'
  ).length;
  const maxCat = Math.max(1, academicCount, nonAcademicCount);
  const maxYear = Math.max(...YEARLY_TREND.map((y) => y.count));

  const prodiCounts = fstProdiList
    .map((prodi) => ({
      prodi,
      count:
        achievements.filter((a) => a.prodi === prodi).length +
        (prodi === 'Sistem Informasi'
          ? 24
          : prodi === 'Teknik Informatika'
            ? 28
            : 12),
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);

  return (
    <div className="space-y-6 window-glide">
      <section className="card-aero-glass p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="badge-verified">
            🏛️ {tr(currentLang, 'admFacultyBadge')}
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0B253A] pt-1">
            {tr(currentLang, 'admDashTitle')}
          </h1>
          <p className="text-xs sm:text-sm text-[#3E5C76]">
            {tr(currentLang, 'admDashSub')}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCurrentAdminPage('verifications')}
          className="button-primary text-xs sm:text-sm shrink-0"
        >
          {tr(currentLang, 'admReviewQueueBtn', pendingCount)}
        </button>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="stat-aero-card p-5 space-y-1">
          <p className="text-xs font-semibold text-[#3E5C76]">
            {tr(currentLang, 'admStatStudents')}
          </p>
          <p className="text-2xl sm:text-3xl font-bold text-[#0B253A]">
            {totalStudents}
          </p>
          <p className="text-xs text-[#3E5C76]">
            {tr(currentLang, 'admStatStudentsSub')}
          </p>
        </div>

        <div className="stat-aero-card p-5 space-y-1">
          <p className="text-xs font-semibold text-[#3E5C76]">
            {tr(currentLang, 'admStatTotalAch')}
          </p>
          <p className="text-2xl sm:text-3xl font-bold text-[#005EA8]">
            {totalAch}
          </p>
          <p className="text-xs text-[#3E5C76]">
            {tr(currentLang, 'admStatTotalAchSub')}
          </p>
        </div>

        <div className="stat-aero-card p-5 space-y-1">
          <p className="text-xs font-semibold text-[#3E5C76]">
            {tr(currentLang, 'admStatPending')}
          </p>
          <p className="text-2xl sm:text-3xl font-bold text-[#007791]">
            {pendingCount}
          </p>
          <p className="text-xs text-[#3E5C76]">
            {tr(currentLang, 'admStatPendingSub')}
          </p>
        </div>

        <div className="stat-aero-card p-5 space-y-1">
          <p className="text-xs font-semibold text-[#3E5C76]">
            {tr(currentLang, 'admStatVerified')}
          </p>
          <p className="text-2xl sm:text-3xl font-bold text-[#1B7A2F]">
            {verifiedCount}
          </p>
          <p className="text-xs text-[#3E5C76]">
            {tr(currentLang, 'admStatVerifiedSub')}
          </p>
        </div>

        <div className="stat-aero-card p-5 space-y-1">
          <p className="text-xs font-semibold text-[#3E5C76]">
            {tr(currentLang, 'admStatRejected')}
          </p>
          <p className="text-2xl sm:text-3xl font-bold text-[#9F1239]">
            {rejectedCount}
          </p>
          <p className="text-xs text-[#3E5C76]">
            {tr(currentLang, 'admStatRejectedSub')}
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 card-aero-glass p-6 flex flex-col justify-between space-y-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#0B253A]">
                {tr(currentLang, 'admChartCatTitle')}
              </h2>
              <p className="text-xs text-[#3E5C76]">
                {tr(currentLang, 'admChartCatSub')}
              </p>
            </div>
            <span className="badge-verified">
              {tr(currentLang, 'admChartCatBadge', 2)}
            </span>
          </div>

          <div className="space-y-4">
            {[
              {
                label: formatCategoryLabel('Akademik', currentLang),
                count: academicCount,
                gradient: 'from-[#38BDF8] to-[#005EA8]',
              },
              {
                label: formatCategoryLabel('Non-akademik', currentLang),
                count: nonAcademicCount,
                gradient: 'from-[#34D399] to-[#1B7A2F]',
              },
            ].map((bar) => (
              <div key={bar.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold text-[#0B253A]">
                  <span>{bar.label}</span>
                  <span>
                    {bar.count} {tr(currentLang, 'achCountUnit')}
                  </span>
                </div>
                <div className="h-3.5 rounded-full bg-[#D8F3FF] border border-[#96D4F2] overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${bar.gradient} transition-all duration-500`}
                    style={{
                      width: `${Math.round((bar.count / maxCat) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-[#B8DFF2] space-y-2">
            <p className="text-xs font-semibold text-[#0B253A]">
              {tr(currentLang, 'admTopProdiLabel')}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {prodiCounts.map((item) => (
                <span
                  key={item.prodi}
                  className="text-xs px-2.5 py-1 rounded-full bg-white/85 border border-[#96D4F2] text-[#005EA8] font-medium"
                >
                  {item.prodi}: <strong>{item.count}</strong>
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="lg:col-span-7 card-aero-glass p-6 flex flex-col justify-between space-y-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#0B253A]">
                {tr(currentLang, 'admChartYearTitle')}
              </h2>
              <p className="text-xs text-[#3E5C76]">
                {tr(currentLang, 'admChartYearSub')}
              </p>
            </div>
            <span className="badge-verified">
              📈 {tr(currentLang, 'admChartYearBadge')}
            </span>
          </div>

          <div className="grid grid-cols-5 gap-3 items-end h-48 pt-4 px-2">
            {YEARLY_TREND.map((item) => {
              const heightPct = Math.round((item.count / maxYear) * 100);
              return (
                <div
                  key={item.year}
                  className="flex flex-col items-center justify-end h-full gap-1.5"
                >
                  <span className="text-xs font-bold text-[#005EA8]">
                    {item.count}
                  </span>
                  <div className="w-full max-w-[44px] h-32 rounded-t-xl bg-[#D8F3FF]/70 border border-[#96D4F2] flex items-end p-0.5">
                    <div
                      className="w-full rounded-t-lg bg-gradient-to-t from-[#005EA8] via-[#2795E8] to-[#38BDF8] transition-all duration-500"
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-xs font-semibold text-[#0B253A]">
                    {item.year}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}