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
    .slice(0, 3);

  return (
    <div className="space-y-6 window-glide">
      {/* Main Card Dashboard */}
      <section className="card-aero-main p-6 md:p-7">
        <span className="badge-verified inline-flex items-center gap-1.5 text-xs mb-2">
          🛡️ {tr(currentLang, 'admFacultyBadge')}
        </span>
        <h1 className="text-2xl sm:text-3xl font-semibold text-[#0B253A]">
          {tr(currentLang, 'admDashTitle')}
        </h1>
        <p className="text-sm text-[#24435C] mt-0.5">
          {tr(currentLang, 'admDashSub')}
        </p>
      </section>

      {/* 5 Sub-Card Statistik */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="card-aero-sub card-aero-hover p-5 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#3E5C76]">
              {tr(currentLang, 'admStatStudents')}
            </span>
            <span className="aero-orb-icon w-7 h-7 bg-gradient-to-b from-[#38BDF8] to-[#005EA8] text-white text-xs">
              🎓
            </span>
          </div>
          <p className="text-3xl font-semibold text-[#0B253A]">
            {totalStudents}
          </p>
          <p className="text-xs text-[#3E5C76]">
            {tr(currentLang, 'admStatStudentsSub')}
          </p>
        </div>

        <div
          onClick={() => setCurrentAdminPage('verifications')}
          className="card-aero-sub card-aero-hover p-5 cursor-pointer space-y-1.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#3E5C76]">
              {tr(currentLang, 'admStatTotalAch')}
            </span>
            <span className="aero-orb-icon w-7 h-7 bg-gradient-to-b from-[#22D3EE] to-[#007791] text-white text-xs">
              🏆
            </span>
          </div>
          <p className="text-3xl font-semibold text-[#005EA8]">{totalAch}</p>
          <p className="text-xs text-[#3E5C76]">
            {tr(currentLang, 'admStatTotalAchSub')}
          </p>
        </div>

        <div
          onClick={() => setCurrentAdminPage('verifications')}
          className="card-aero-sub card-aero-hover p-5 cursor-pointer space-y-1.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#3E5C76]">
              {tr(currentLang, 'admStatVerified')}
            </span>
            <span className="aero-orb-icon w-7 h-7 bg-gradient-to-b from-[#34D399] to-[#1B7A2F] text-white text-xs">
              ✓
            </span>
          </div>
          <p className="text-3xl font-semibold text-[#1B7A2F]">
            {verifiedCount}
          </p>
          <p className="text-xs text-[#3E5C76]">
            {tr(currentLang, 'admStatVerifiedSub')}
          </p>
        </div>

        <div
          onClick={() => setCurrentAdminPage('verifications')}
          className="card-aero-sub card-aero-hover p-5 cursor-pointer space-y-1.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#3E5C76]">
              {tr(currentLang, 'admStatPending')}
            </span>
            <span className="aero-orb-icon w-7 h-7 bg-gradient-to-b from-[#FDE047] to-[#D97706] text-white text-xs">
              ⏳
            </span>
          </div>
          <p className="text-3xl font-semibold text-[#B45309]">
            {pendingCount}
          </p>
          <p className="text-xs text-[#3E5C76]">
            {tr(currentLang, 'admStatPendingSub')}
          </p>
        </div>

        <div
          onClick={() => setCurrentAdminPage('verifications')}
          className="card-aero-sub card-aero-hover p-5 cursor-pointer space-y-1.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#3E5C76]">
              {tr(currentLang, 'admStatRejected')}
            </span>
            <span className="aero-orb-icon w-7 h-7 bg-gradient-to-b from-[#FB7185] to-[#BE123C] text-white text-xs">
              ✕
            </span>
          </div>
          <p className="text-3xl font-semibold text-[#BE123C]">
            {rejectedCount}
          </p>
          <p className="text-xs text-[#3E5C76]">
            {tr(currentLang, 'admStatRejectedSub')}
          </p>
        </div>
      </section>

      {/* Grafik Kategori & Tren Tahunan */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 card-aero-sub p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#B8DFF2]">
            <div>
              <h2 className="text-lg font-semibold text-[#0B253A]">
                {tr(currentLang, 'admChartCatTitle')}
              </h2>
              <p className="text-xs text-[#3E5C76]">
                {tr(currentLang, 'admChartCatSub')}
              </p>
            </div>
            <span className="badge-aqua text-xs">
              {tr(currentLang, 'admChartCatBadge', 2)}
            </span>
          </div>

          <div className="space-y-3 pt-1">
            {[
              {
                label: formatCategoryLabel('Akademik', currentLang),
                count: academicCount,
              },
              {
                label: formatCategoryLabel('Non-akademik', currentLang),
                count: nonAcademicCount,
              },
            ].map((bar) => (
              <div key={bar.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-[#0B253A]">{bar.label}</span>
                  <span className="text-[#005EA8]">
                    {bar.count} {tr(currentLang, 'achCountUnit')}
                  </span>
                </div>
                <div className="h-3 w-full rounded-full bg-[#D8F3FF]/90 border border-[#B8DFF2] overflow-hidden p-0.5">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#2795E8] via-[#0098B8] to-[#32B34D] transition-all duration-500"
                    style={{
                      width: `${Math.round((bar.count / maxCat) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-7 card-aero-sub p-6 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#B8DFF2]">
            <div>
              <h2 className="text-lg font-semibold text-[#0B253A]">
                {tr(currentLang, 'admChartYearTitle')}
              </h2>
              <p className="text-xs text-[#3E5C76]">
                {tr(currentLang, 'admChartYearSub')}
              </p>
            </div>
            <span className="badge-verified text-xs">
              {tr(currentLang, 'admChartYearBadge')}
            </span>
          </div>

          <div className="grid grid-cols-5 gap-3 items-end h-52 pt-4 px-2">
            {YEARLY_TREND.map((item) => {
              const heightPct = Math.round(
                (item.count / Math.max(1, maxYear * 1.08)) * 100
              );
              return (
                <div
                  key={item.year}
                  className="flex flex-col items-center justify-end h-full space-y-2"
                >
                  <span className="text-xs font-bold text-[#005EA8]">
                    {item.count}
                  </span>
                  <div
                    className="w-full max-w-[44px] rounded-t-2xl bg-gradient-to-b from-[#38BDF8] via-[#005EA8] to-[#004A85] border border-white/80 shadow-md transition-all duration-500"
                    style={{ height: `${heightPct}%` }}
                  />
                  <span className="text-xs font-semibold text-[#0B253A]">
                    {item.year}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="p-3.5 rounded-2xl bg-white/80 border border-[#B8DFF2] text-xs text-[#24435C]">
            <strong>{tr(currentLang, 'admTopProdiLabel')}</strong>{' '}
            {prodiCounts.map((item) => `${item.prodi} (${item.count})`).join(', ')}
            .
          </div>
        </section>
      </div>
    </div>
  );
}