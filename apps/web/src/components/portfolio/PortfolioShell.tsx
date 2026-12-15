import { useParams } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import {
    translations,
    tr,
    formatCategoryLabel,
    formatLevelLabel,
} from "../../i18n/dictionary";
import { AppHeader } from "../common/AppHeader";
import { AppFooter } from "../common/AppFooter";
import { AvatarOrb } from "../common/AvatarOrb";
import { QrCodeSvg } from "../common/QrCodeSvg";

export function PortfolioShell() {
    const { nim } = useParams<{ nim: string }>();
    const {
        currentLang,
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
    } = useApp();

    const t = translations[currentLang];
    const targetNim = nim || studentProfile.nim;
    const student =
        portfolios.find((p) => p.nim === targetNim) || portfolios[0];

    const isOwnAccount =
        student.nim === studentProfile.nim || student.nim === "11220930000014";

    const displayName = isOwnAccount ? studentProfile.name : student.name;
    const displayProdi = isOwnAccount ? studentProfile.prodi : student.prodi;
    const displayBio = isOwnAccount ? studentProfile.bio : student.bio;
    const displayTtl = isOwnAccount ? studentProfile.ttl : "";
    const displayEmail = isOwnAccount ? studentProfile.email : "";
    const displayHasPhoto = isOwnAccount
        ? studentProfile.hasPhoto
        : student.hasPhoto;
    const displayPhotoUrl = isOwnAccount
        ? studentProfile.photoUrl
        : student.photoUrl;

    const formatPeriod = (period: string) =>
        currentLang === "en" ? period.replace(/Sekarang/gi, "Present") : period;

    // 1. Prestasi Terverifikasi
    const liveVerified = achievements.filter(
        (a) =>
            (a.nim === student.nim ||
                (isOwnAccount && a.nim === "11220930000014")) &&
            a.status === "terverifikasi",
    );

    const displayedAchievements = isOwnAccount
        ? liveVerified
        : [
              ...(liveVerified.some((a) => a.title === student.highlight)
                  ? liveVerified
                  : [
                        {
                            id: `HL-${student.nim}`,
                            studentName: student.name,
                            nim: student.nim,
                            prodi: student.prodi,
                            title: student.highlight,
                            category: "Non-akademik" as const,
                            level: "Nasional",
                            organizer: "Kemendikbudristek",
                            year: "2026",
                            rank: "Juara 1",
                            status: "terverifikasi" as const,
                            rejectionReason: "",
                            files: [
                                "Sertifikat_Juara.pdf",
                                "Dokumentasi_Panggung.jpg",
                            ],
                        },
                        ...liveVerified,
                    ]),
          ];

    // 2. Pengalaman Organisasi
    const displayedOrgs = isOwnAccount
        ? organizations
        : [
              {
                  id: `ORG-${student.nim}`,
                  name: `Himpunan Mahasiswa ${student.prodi}`,
                  role: "Koordinator Divisi Riset & Pengembangan",
                  period: "2025 - 2026",
                  desc: "Menginisiasi program mentoring akademik dan lokakarya pengembangan proyek mahasiswa.",
                  hasCert: true,
                  certFile: "SK_Kepengurusan_Himpunan.pdf",
              },
          ];

    // 3. Pelatihan & Sertifikasi
    const displayedTrainings = isOwnAccount
        ? trainings
        : [
              {
                  id: `TRN-${student.nim}`,
                  title: "Pelatihan Metodologi Riset & Penulisan Ilmiah Nasional",
                  organizer: "Fakultas Sains dan Teknologi",
                  startDate: "2025-10-18",
                  endDate: "2025-10-18",
                  date:
                      currentLang === "en"
                          ? "October 18, 2025"
                          : "18 Oktober 2025",
                  certFile: "Sertifikat_Pelatihan_Riset.pdf",
              },
          ];

    // 4. Pengabdian kepada Masyarakat
    const displayedCommunity = isOwnAccount
        ? communityServices
        : [
              {
                  id: `COM-${student.nim}`,
                  title: "Program Edukasi Sains & Teknologi Terapan Desa Binaan",
                  startDate: "2025-08-14",
                  endDate: "2025-08-14",
                  date:
                      currentLang === "en"
                          ? "August 14, 2025"
                          : "14 Agustus 2025",
                  files: ["Dokumentasi_Pengabdian.jpg", "Surat_Tugas_LP2M.pdf"],
              },
          ];

    const portfolioUrl = `${window.location.origin}/portfolio/${student.nim}`;
    const backLabel =
        previousShellBeforePortfolio === "student"
            ? t.backToDashboard
            : previousShellBeforePortfolio === "admin"
              ? t.backToAdmin
              : t.backToDirectory;

    const isPortfolioPublic = isOwnAccount
        ? Boolean(studentProfile.isPublic)
        : Boolean(student.isPublic);

    return (
        <div
            id="portfolio-shell"
            className="min-h-screen relative z-10 flex flex-col"
        >
            <AppHeader
                subtitle={t.modalPortfolioHeader}
                maxWidthClass="max-w-3xl"
                variant="public"
                onLogoClick={closePortfolioPage}
                rightExtra={
                    <button
                        type="button"
                        onClick={closePortfolioPage}
                        className="button-glass-tactile h-9 px-3.5 text-xs shrink-0"
                    >
                        ← {backLabel}
                    </button>
                }
            />

            <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 pt-[88px] pb-16">
                <article
                    id="portfolio-page-card"
                    className="card-aero-glass w-full p-6 sm:p-8 window-glide space-y-4"
                >
                    {/* Header Identitas + QR Code */}
                    <div className="flex items-start sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3.5 min-w-0 flex-1">
                            <AvatarOrb
                                name={displayName}
                                hasPhoto={displayHasPhoto}
                                photoUrl={displayPhotoUrl}
                                avatarSvg={student.avatarSvg}
                                orbGradient={student.orbGradient}
                                sizeClass="w-16 h-16"
                                textSizeClass="text-xl"
                            />
                            <div className="min-w-0">
                                <h1 className="text-lg sm:text-xl font-semibold text-[#0B253A] truncate flex items-center gap-2">
                                    {displayName}{" "}
                                    {!isPortfolioPublic && (
                                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#B45309] border border-[#FCD34D] shrink-0">
                                            🔒{" "}
                                            {currentLang === "id"
                                                ? "Mode Privat"
                                                : "Private Mode"}
                                        </span>
                                    )}
                                </h1>
                                <p className="text-xs sm:text-sm font-medium text-[#005EA8] truncate">
                                    {displayProdi} - {student.nim}
                                </p>
                                {displayTtl && (
                                    <p className="text-[11px] sm:text-xs text-[#3E5C76] mt-0.5 truncate">
                                        {displayTtl} • {displayEmail}
                                    </p>
                                )}
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() =>
                                openQrModal(
                                    portfolioUrl,
                                    displayName,
                                    student.nim,
                                )
                            }
                            title={tr(currentLang, "showQrBtn")}
                            className="p-2 rounded-xl bg-white/95 hover:bg-white border border-[#B8DFF2] hover:border-[#005EA8] shadow-sm transition flex flex-col items-center justify-center shrink-0 group cursor-pointer"
                        >
                            <div className="p-1 rounded-lg bg-white border border-[#D8F3FF]">
                                <QrCodeSvg sizeClass="w-12 h-12" />
                            </div>
                            <span className="text-[10px] font-semibold text-[#005EA8] group-hover:underline mt-1 leading-none">
                                {tr(currentLang, "portQrLabel")}
                            </span>
                        </button>
                    </div>

                    <p className="text-sm text-[#3E5C76] leading-relaxed">
                        {displayBio}
                    </p>

                    {/* 1. Section Prestasi Terverifikasi */}
                    <section className="p-4 rounded-2xl bg-white/80 border border-[#B8DFF2] space-y-2.5">
                        <h2 className="text-xs font-semibold text-[#0B253A]">
                            🏆 {tr(currentLang, "portSecAchievements")} (
                            {displayedAchievements.length})
                        </h2>
                        {displayedAchievements.length === 0 ? (
                            <p className="text-xs text-[#3E5C76] italic">
                                {currentLang === "en"
                                    ? "No verified achievements recorded yet."
                                    : "Belum ada prestasi terverifikasi yang tercatat."}
                            </p>
                        ) : (
                            <div className="space-y-2">
                                {displayedAchievements.map((ach) => (
                                    <div
                                        key={ach.id}
                                        className="p-3 rounded-xl bg-[#F2F8FC]/90 border border-[#B8DFF2] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                                    >
                                        <div>
                                            <h3 className="text-xs sm:text-sm font-semibold text-[#0B253A]">
                                                {ach.title}
                                            </h3>
                                            <p className="text-[11px] text-[#3E5C76]">
                                                {formatCategoryLabel(
                                                    ach.category,
                                                    currentLang,
                                                )}{" "}
                                                •{" "}
                                                {tr(
                                                    currentLang,
                                                    "achLevelPrefix",
                                                )}{" "}
                                                {formatLevelLabel(
                                                    ach.level,
                                                    currentLang,
                                                )}{" "}
                                                • {ach.year} • {ach.rank}
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                openDocPreview(
                                                    ach.title,
                                                    ach.files,
                                                )
                                            }
                                            className="button-glass-tactile text-[11px] h-7 px-3 shrink-0 no-print"
                                        >
                                            📎{" "}
                                            {tr(
                                                currentLang,
                                                "viewEvidence",
                                                ach.files.length,
                                            )}
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                    {/* 2. Section Pengalaman Organisasi */}
                    <section className="p-4 rounded-2xl bg-white/80 border border-[#B8DFF2] space-y-2.5">
                        <h2 className="text-xs font-semibold text-[#0B253A]">
                            🏛️ {tr(currentLang, "portSecOrgs")} (
                            {displayedOrgs.length})
                        </h2>
                        {displayedOrgs.length === 0 ? (
                            <p className="text-xs text-[#3E5C76] italic">
                                {currentLang === "en"
                                    ? "No organizational experience recorded yet."
                                    : "Belum ada pengalaman organisasi yang tercatat."}
                            </p>
                        ) : (
                            <div className="space-y-2">
                                {displayedOrgs.map((org, idx) => (
                                    <div
                                        key={org.id || `${org.name}-${idx}`}
                                        className="p-3 rounded-xl bg-[#F2F8FC]/90 border border-[#B8DFF2] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                                    >
                                        <div className="space-y-0.5">
                                            <h3 className="text-xs sm:text-sm font-semibold text-[#0B253A]">
                                                {org.role} — {org.name}
                                            </h3>
                                            <p className="text-[11px] font-medium text-[#005EA8]">
                                                {formatPeriod(org.period)}
                                            </p>
                                            {org.desc && (
                                                <p className="text-[11px] text-[#3E5C76] leading-relaxed">
                                                    {org.desc}
                                                </p>
                                            )}
                                        </div>
                                        {org.hasCert && org.certFile && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    openDocPreview(
                                                        `${org.role} — ${org.name}`,
                                                        [org.certFile],
                                                    )
                                                }
                                                className="button-glass-tactile text-[11px] h-7 px-3 shrink-0 no-print"
                                            >
                                                📜{" "}
                                                {tr(currentLang, "viewSkBtn")}
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                    {/* 3. Section Pelatihan & Sertifikasi */}
                    <section className="p-4 rounded-2xl bg-white/80 border border-[#B8DFF2] space-y-2.5">
                        <h2 className="text-xs font-semibold text-[#0B253A]">
                            🎓 {tr(currentLang, "portSecTrainings")} (
                            {displayedTrainings.length})
                        </h2>
                        {displayedTrainings.length === 0 ? (
                            <p className="text-xs text-[#3E5C76] italic">
                                {currentLang === "en"
                                    ? "No training or certifications recorded yet."
                                    : "Belum ada pelatihan atau sertifikasi yang tercatat."}
                            </p>
                        ) : (
                            <div className="space-y-2">
                                {displayedTrainings.map((trn, idx) => (
                                    <div
                                        key={trn.id || `${trn.title}-${idx}`}
                                        className="p-3 rounded-xl bg-[#F2F8FC]/90 border border-[#B8DFF2] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                                    >
                                        <div>
                                            <h3 className="text-xs sm:text-sm font-semibold text-[#0B253A]">
                                                {trn.title}
                                            </h3>
                                            <p className="text-[11px] text-[#3E5C76]">
                                                {trn.organizer} • {trn.date}
                                            </p>
                                        </div>
                                        {trn.certFile && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    openDocPreview(trn.title, [
                                                        trn.certFile,
                                                    ])
                                                }
                                                className="button-glass-tactile text-[11px] h-7 px-3 shrink-0 no-print"
                                            >
                                                📜{" "}
                                                {tr(currentLang, "viewCertBtn")}
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                    {/* 4. Section Pengabdian kepada Masyarakat */}
                    <section className="p-4 rounded-2xl bg-white/80 border border-[#B8DFF2] space-y-2.5">
                        <h2 className="text-xs font-semibold text-[#0B253A]">
                            🤝 {tr(currentLang, "portSecCommunity")} (
                            {displayedCommunity.length})
                        </h2>
                        {displayedCommunity.length === 0 ? (
                            <p className="text-xs text-[#3E5C76] italic">
                                {currentLang === "en"
                                    ? "No community service recorded yet."
                                    : "Belum ada pengabdian kepada masyarakat yang tercatat."}
                            </p>
                        ) : (
                            <div className="space-y-2">
                                {displayedCommunity.map((com, idx) => (
                                    <div
                                        key={com.id || `${com.title}-${idx}`}
                                        className="p-3 rounded-xl bg-[#F2F8FC]/90 border border-[#B8DFF2] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                                    >
                                        <div>
                                            <h3 className="text-xs sm:text-sm font-semibold text-[#0B253A]">
                                                {com.title}
                                            </h3>
                                            <p className="text-[11px] text-[#3E5C76]">
                                                {com.date}
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                openDocPreview(
                                                    com.title,
                                                    com.files,
                                                )
                                            }
                                            className="button-glass-tactile text-[11px] h-7 px-3 shrink-0 no-print"
                                        >
                                            📎{" "}
                                            {tr(
                                                currentLang,
                                                "viewEvidence",
                                                com.files.length,
                                            )}
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                    {/* Tombol Cetak / Unduh PDF */}
                    <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-[#B8DFF2] no-print">
                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="button-primary text-xs h-9 px-5"
                        >
                            🖨️ {tr(currentLang, "portPrintPdfBtn")}
                        </button>
                    </div>
                </article>
            </main>

            <AppFooter />
        </div>
    );
}