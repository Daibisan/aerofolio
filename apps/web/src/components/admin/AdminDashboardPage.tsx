import { useEffect, useState } from "react";
import { useApp } from "../../context/AppContext";
import { tr, formatCategoryLabel } from "../../i18n/dictionary";
import { fstProdiList } from "../../data/seedData";
import { adminApi } from "../../services/api";

interface AdminDashboardMetrics {
    totalStudents: number;
    totalAch: number;
    verifiedCount: number;
    pendingCount: number;
    rejectedCount: number;
    academicCount: number;
    nonAcademicCount: number;
    yearlyTrend: { year: string; count: number }[];
    topMajors: { prodi: string; count: number }[];
}

export function AdminDashboardPage() {
    const { currentLang, portfolios, achievements, setCurrentAdminPage } =
        useApp();

    const [remoteStats, setRemoteStats] =
        useState<AdminDashboardMetrics | null>(null);

    useEffect(() => {
        let active = true;
        adminApi
            .getDashboard()
            .then((res) => {
                if (!active) return;
                const {
                    summary_metrics,
                    category_distribution,
                    annual_trend,
                    top_majors,
                } = res.data;

                setRemoteStats({
                    totalStudents: summary_metrics.total_students,
                    totalAch: summary_metrics.total_achievements,
                    verifiedCount: summary_metrics.verified_achievements,
                    pendingCount: summary_metrics.pending_achievements,
                    rejectedCount: summary_metrics.rejected_achievements,
                    academicCount: category_distribution.academic,
                    nonAcademicCount: category_distribution.non_academic,
                    yearlyTrend: annual_trend.map((item) => ({
                        year: String(item.year),
                        count: item.total,
                    })),
                    topMajors: top_majors.slice(0, 3).map((item) => ({
                        prodi: item.major,
                        count: item.total_achievements,
                    })),
                });
            })
            .catch(() => {
                if (active) setRemoteStats(null);
            });

        return () => {
            active = false;
        };
    }, [achievements]);

    const verifiedAchievements = achievements.filter(
        (a) => a.status === "terverifikasi",
    );

    const baseYears = remoteStats?.yearlyTrend.length
        ? remoteStats.yearlyTrend.map((item) => item.year)
        : ["2022", "2023", "2024", "2025", "2026"];

    const verifiedYearly = baseYears.map((yr) => ({
        year: yr,
        count: verifiedAchievements.filter((a) => String(a.year) === yr).length,
    }));

    const verifiedTopProdi = fstProdiList
        .map((prodi) => ({
            prodi,
            count: verifiedAchievements.filter((a) => a.prodi === prodi).length,
        }))
        .filter((item) => item.count > 0)
        .sort((a, b) => b.count - a.count)
        .slice(0, 3);

    const stats: AdminDashboardMetrics = {
        totalStudents: remoteStats?.totalStudents ?? portfolios.length,
        totalAch: remoteStats?.totalAch ?? achievements.length,
        verifiedCount:
            remoteStats?.verifiedCount ?? verifiedAchievements.length,
        pendingCount:
            remoteStats?.pendingCount ??
            achievements.filter((a) => a.status === "menunggu").length,
        rejectedCount:
            remoteStats?.rejectedCount ??
            achievements.filter((a) => a.status === "ditolak").length,
        academicCount:
            remoteStats?.academicCount ??
            achievements.filter((a) => a.category === "Akademik").length,
        nonAcademicCount:
            remoteStats?.nonAcademicCount ??
            achievements.filter((a) => a.category === "Non-akademik").length,
        yearlyTrend:
            achievements.length > 0
                ? verifiedYearly
                : (remoteStats?.yearlyTrend ?? verifiedYearly),
        topMajors:
            achievements.length > 0
                ? verifiedTopProdi
                : (remoteStats?.topMajors ?? verifiedTopProdi),
    };

    const maxCat = Math.max(1, stats.academicCount, stats.nonAcademicCount);
    const displayTrend = stats.yearlyTrend;
    const maxYear = Math.max(1, ...displayTrend.map((y) => y.count));

    const currentYear = String(new Date().getFullYear());
    const prevYear = String(new Date().getFullYear() - 1);
    const currentYearCount =
        displayTrend.find((item) => item.year === currentYear)?.count ?? 0;
    const prevYearCount =
        displayTrend.find((item) => item.year === prevYear)?.count ?? 0;

    const growthPct =
        prevYearCount === 0
            ? currentYearCount > 0
                ? 100
                : 0
            : Math.round(
                  ((currentYearCount - prevYearCount) / prevYearCount) * 100,
              );

    const growthLabel = `${growthPct >= 0 ? `+${growthPct}%` : `${growthPct}%`} ${
        currentLang === "id" ? "Tahun Ini" : "This Year"
    }`;

    return (
        <div className="space-y-6 window-glide">
            {/* Main Card Dashboard */}
            <section className="card-aero-main p-6 md:p-7">
                <span className="badge-verified inline-flex items-center gap-1.5 text-xs mb-2">
                    🛡️ {tr(currentLang, "admFacultyBadge")}
                </span>
                <h1 className="text-2xl sm:text-3xl font-semibold text-[#0B253A]">
                    {tr(currentLang, "admDashTitle")}
                </h1>
                <p className="text-sm text-[#24435C] mt-0.5">
                    {tr(currentLang, "admDashSub")}
                </p>
            </section>

            {/* 5 Sub-Card Statistik */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="card-aero-sub card-aero-hover p-5 space-y-1.5">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#3E5C76]">
                            {tr(currentLang, "admStatStudents")}
                        </span>
                        <span className="aero-orb-icon w-7 h-7 bg-gradient-to-b from-[#38BDF8] to-[#005EA8] text-white text-xs">
                            🎓
                        </span>
                    </div>
                    <p className="text-3xl font-semibold text-[#0B253A]">
                        {stats.totalStudents}
                    </p>
                    <p className="text-xs text-[#3E5C76]">
                        {tr(currentLang, "admStatStudentsSub")}
                    </p>
                </div>

                <div
                    onClick={() => setCurrentAdminPage("verifications")}
                    className="card-aero-sub card-aero-hover p-5 cursor-pointer space-y-1.5"
                >
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#3E5C76]">
                            {tr(currentLang, "admStatTotalAch")}
                        </span>
                        <span className="aero-orb-icon w-7 h-7 bg-gradient-to-b from-[#22D3EE] to-[#007791] text-white text-xs">
                            🏆
                        </span>
                    </div>
                    <p className="text-3xl font-semibold text-[#005EA8]">
                        {stats.totalAch}
                    </p>
                    <p className="text-xs text-[#3E5C76]">
                        {tr(currentLang, "admStatTotalAchSub")}
                    </p>
                </div>

                <div
                    onClick={() => setCurrentAdminPage("verifications")}
                    className="card-aero-sub card-aero-hover p-5 cursor-pointer space-y-1.5"
                >
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#3E5C76]">
                            {tr(currentLang, "admStatVerified")}
                        </span>
                        <span className="aero-orb-icon w-7 h-7 bg-gradient-to-b from-[#34D399] to-[#1B7A2F] text-white text-xs">
                            ✓
                        </span>
                    </div>
                    <p className="text-3xl font-semibold text-[#1B7A2F]">
                        {stats.verifiedCount}
                    </p>
                    <p className="text-xs text-[#3E5C76]">
                        {tr(currentLang, "admStatVerifiedSub")}
                    </p>
                </div>

                <div
                    onClick={() => setCurrentAdminPage("verifications")}
                    className="card-aero-sub card-aero-hover p-5 cursor-pointer space-y-1.5"
                >
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#3E5C76]">
                            {tr(currentLang, "admStatPending")}
                        </span>
                        <span className="aero-orb-icon w-7 h-7 bg-gradient-to-b from-[#FDE047] to-[#D97706] text-white text-xs">
                            ⏳
                        </span>
                    </div>
                    <p className="text-3xl font-semibold text-[#B45309]">
                        {stats.pendingCount}
                    </p>
                    <p className="text-xs text-[#3E5C76]">
                        {tr(currentLang, "admStatPendingSub")}
                    </p>
                </div>

                <div
                    onClick={() => setCurrentAdminPage("verifications")}
                    className="card-aero-sub card-aero-hover p-5 cursor-pointer space-y-1.5"
                >
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#3E5C76]">
                            {tr(currentLang, "admStatRejected")}
                        </span>
                        <span className="aero-orb-icon w-7 h-7 bg-gradient-to-b from-[#FB7185] to-[#BE123C] text-white text-xs">
                            ✕
                        </span>
                    </div>
                    <p className="text-3xl font-semibold text-[#BE123C]">
                        {stats.rejectedCount}
                    </p>
                    <p className="text-xs text-[#3E5C76]">
                        {tr(currentLang, "admStatRejectedSub")}
                    </p>
                </div>
            </section>

            {/* Tren Tahunan (Kiri) & Sebaran Kategori (Kanan) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <section className="lg:col-span-7 card-aero-sub p-6 flex flex-col justify-between space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-[#B8DFF2]">
                        <div>
                            <h2 className="text-lg font-semibold text-[#0B253A]">
                                {tr(currentLang, "admChartYearTitle")}
                            </h2>
                            <p className="text-xs text-[#3E5C76]">
                                {tr(currentLang, "admChartYearSub")}
                            </p>
                        </div>
                        <span
                            className={`${
                                growthPct < 0
                                    ? "badge-rejected"
                                    : "badge-verified"
                            } text-xs`}
                        >
                            {growthLabel}
                        </span>
                    </div>

                    <div
                        className="grid gap-3 items-end h-52 pt-4 px-2"
                        style={{
                            gridTemplateColumns: `repeat(${Math.max(1, displayTrend.length)}, minmax(0, 1fr))`,
                        }}
                    >
                        {displayTrend.map((item) => {
                            const heightPct = Math.round(
                                (item.count / Math.max(1, maxYear * 1.08)) *
                                    100,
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
                        <strong>{tr(currentLang, "admTopProdiLabel")}</strong>{" "}
                        {stats.topMajors.length
                            ? stats.topMajors
                                  .map(
                                      (item) => `${item.prodi} (${item.count})`,
                                  )
                                  .join(", ")
                            : "-"}
                        .
                    </div>
                </section>

                <section className="lg:col-span-5 card-aero-sub p-6 space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-[#B8DFF2]">
                        <div>
                            <h2 className="text-lg font-semibold text-[#0B253A]">
                                {tr(currentLang, "admChartCatTitle")}
                            </h2>
                            <p className="text-xs text-[#3E5C76]">
                                {tr(currentLang, "admChartCatSub")}
                            </p>
                        </div>
                        <span className="badge-aqua text-xs">
                            {tr(currentLang, "admChartCatBadge", 2)}
                        </span>
                    </div>

                    <div className="space-y-3 pt-1">
                        {[
                            {
                                label: formatCategoryLabel(
                                    "Akademik",
                                    currentLang,
                                ),
                                count: stats.academicCount,
                            },
                            {
                                label: formatCategoryLabel(
                                    "Non-akademik",
                                    currentLang,
                                ),
                                count: stats.nonAcademicCount,
                            },
                        ].map((bar) => (
                            <div key={bar.label} className="space-y-1">
                                <div className="flex items-center justify-between text-xs font-semibold">
                                    <span className="text-[#0B253A]">
                                        {bar.label}
                                    </span>
                                    <span className="text-[#005EA8]">
                                        {bar.count}{" "}
                                        {tr(currentLang, "achCountUnit")}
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
            </div>
        </div>
    );
}
