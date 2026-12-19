import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import type {
    Achievement,
    OrganizationItem,
    TrainingItem,
    CommunityServiceItem,
} from "../../types/aerofolio";
import { useApp } from "../../context/AppContext";
import {
    translations,
    tr,
    formatCategoryLabel,
    formatLevelLabel,
} from "../../i18n/dictionary";
import {
    portfolioApi,
    adminApi,
    mapAchievementFromApi,
    mapOrganizationFromApi,
    mapTrainingFromApi,
    mapCommunityFromApi,
} from "../../services/api";
import { AppHeader } from "../common/AppHeader";
import { AppFooter } from "../common/AppFooter";
import { AvatarOrb } from "../common/AvatarOrb";
import { QrCodeSvg } from "../common/QrCodeSvg";

interface RemotePortfolioDetail {
    name: string;
    nim: string;
    prodi: string;
    bio: string;
    contactEmail: string;
    hasPhoto: boolean;
    photoUrl: string;
    isPublic: boolean;
    achievements: Achievement[];
    organizations: OrganizationItem[];
    trainings: TrainingItem[];
    communityServices: CommunityServiceItem[];
}

export function PortfolioShell() {
    const { nim } = useParams<{ nim: string }>();
    const {
        currentLang,
        currentRole,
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
    const isOwnAccount =
        currentRole === "student" && targetNim === studentProfile.nim;

    const [remoteDetail, setRemoteDetail] =
        useState<RemotePortfolioDetail | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;
        setLoading(true);

        const request =
            currentRole === "admin"
                ? adminApi.getPortfolioByNim(targetNim)
                : portfolioApi.getByNim(targetNim);

        request
            .then((res) => {
                if (!active) return;
                const d = res.data;
                const ownerMeta = {
                    name: d.full_name,
                    nim: d.nim,
                    prodi: d.major,
                };
                setRemoteDetail({
                    name: d.full_name,
                    nim: d.nim,
                    prodi: d.major,
                    bio: d.bio || "",
                    contactEmail: d.contact_email,
                    hasPhoto: Boolean(d.avatar_url),
                    photoUrl: d.avatar_url || "",
                    isPublic:
                        d.portfolio_visibility !== undefined
                            ? d.portfolio_visibility === "public"
                            : true,
                    achievements: d.achievements.map((a) =>
                        mapAchievementFromApi(
                            { ...a, status: "verified" },
                            ownerMeta,
                        ),
                    ),
                    organizations: d.organizations.map(mapOrganizationFromApi),
                    trainings: d.trainings.map(mapTrainingFromApi),
                    communityServices:
                        d.community_services.map(mapCommunityFromApi),
                });
            })
            .catch(() => {
                if (!active) return;
                setRemoteDetail(null);
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [targetNim, currentRole]);

    const fallbackCard = portfolios.find((p) => p.nim === targetNim);

    const displayName = remoteDetail
        ? remoteDetail.name
        : isOwnAccount
          ? studentProfile.name
          : fallbackCard?.name || targetNim;
    const displayProdi = remoteDetail
        ? remoteDetail.prodi
        : isOwnAccount
          ? studentProfile.prodi
          : fallbackCard?.prodi || "";
    const displayBio = remoteDetail
        ? remoteDetail.bio
        : isOwnAccount
          ? studentProfile.bio
          : fallbackCard?.bio || "";
    const displayEmail = remoteDetail
        ? remoteDetail.contactEmail
        : isOwnAccount
          ? studentProfile.email
          : "";
    const displayHasPhoto = remoteDetail
        ? remoteDetail.hasPhoto
        : isOwnAccount
          ? studentProfile.hasPhoto
          : Boolean(fallbackCard?.hasPhoto);
    const displayPhotoUrl = remoteDetail
        ? remoteDetail.photoUrl
        : isOwnAccount
          ? studentProfile.photoUrl
          : fallbackCard?.photoUrl || "";

    const displayedAchievements = remoteDetail
        ? remoteDetail.achievements
        : isOwnAccount
          ? achievements.filter((a) => a.status === "terverifikasi")
          : [];
    const displayedOrgs = remoteDetail
        ? remoteDetail.organizations
        : isOwnAccount
          ? organizations
          : [];
    const displayedTrainings = remoteDetail
        ? remoteDetail.trainings
        : isOwnAccount
          ? trainings
          : [];
    const displayedCommunity = remoteDetail
        ? remoteDetail.communityServices
        : isOwnAccount
          ? communityServices
          : [];

    const isPortfolioPublic = remoteDetail
        ? remoteDetail.isPublic
        : isOwnAccount
          ? Boolean(studentProfile.isPublic)
          : true;

    const portfolioUrl = `${window.location.origin}/portfolio/${targetNim}`;
    const backLabel =
        previousShellBeforePortfolio === "student"
            ? t.backToDashboard
            : previousShellBeforePortfolio === "admin"
              ? t.backToAdmin
              : t.backToDirectory;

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
                    {loading ? (
                        <p className="text-sm text-[#3E5C76] text-center py-10">
                            {currentLang === "id"
                                ? "Memuat portofolio mahasiswa..."
                                : "Loading student portfolio..."}
                        </p>
                    ) : (
                        <>
                            <div className="flex items-start sm:items-center justify-between gap-3">
                                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                                    <AvatarOrb
                                        name={displayName}
                                        hasPhoto={displayHasPhoto}
                                        photoUrl={displayPhotoUrl}
                                        avatarSvg=""
                                        orbGradient={fallbackCard?.orbGradient}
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
                                            {displayProdi} - {targetNim}
                                        </p>
                                        {displayEmail && (
                                            <p className="text-[11px] sm:text-xs text-[#3E5C76] mt-0.5 truncate">
                                                ✉️ {displayEmail}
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
                                            targetNim,
                                        )
                                    }
                                    title={tr(currentLang, "showQrBtn")}
                                    className="p-2 rounded-xl bg-white/95 hover:bg-white border border-[#B8DFF2] hover:border-[#005EA8] shadow-sm transition flex flex-col items-center justify-center shrink-0 group cursor-pointer"
                                >
                                    <div className="p-1 rounded-lg bg-white border border-[#D8F3FF]">
                                        <QrCodeSvg
                                            value={portfolioUrl}
                                            sizeClass="w-12 h-12"
                                        />
                                    </div>
                                    <span className="text-[10px] font-semibold text-[#005EA8] group-hover:underline mt-1 leading-none">
                                        {tr(currentLang, "portQrLabel")}
                                    </span>
                                </button>
                            </div>

                            {displayBio && (
                                <p className="text-sm text-[#3E5C76] leading-relaxed">
                                    {displayBio}
                                </p>
                            )}

                            {/* 1. Prestasi Terverifikasi */}
                            <section className="p-4 rounded-2xl bg-white/80 border border-[#B8DFF2] space-y-2.5">
                                <h2 className="text-xs font-semibold text-[#0B253A]">
                                    🏆 {tr(currentLang, "portSecAchievements")}{" "}
                                    ({displayedAchievements.length})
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
                                                        • {ach.year} •{" "}
                                                        {ach.rank}
                                                    </p>
                                                </div>
                                                {ach.files.length > 0 && (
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
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </section>

                            {/* 2. Pengalaman Organisasi */}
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
                                        {displayedOrgs.map((org, idx) => {
                                            const orgFiles = org.files?.length
                                                ? org.files
                                                : org.certFile
                                                  ? [org.certFile]
                                                  : [];
                                            return (
                                                <div
                                                    key={
                                                        org.id ||
                                                        `${org.name}-${idx}`
                                                    }
                                                    className="p-3 rounded-xl bg-[#F2F8FC]/90 border border-[#B8DFF2] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                                                >
                                                    <div className="space-y-0.5">
                                                        <h3 className="text-xs sm:text-sm font-semibold text-[#0B253A]">
                                                            {org.role} —{" "}
                                                            {org.name}
                                                        </h3>
                                                        <p className="text-[11px] font-medium text-[#005EA8]">
                                                            {org.period}
                                                        </p>
                                                        {org.desc && (
                                                            <p className="text-[11px] text-[#3E5C76] leading-relaxed">
                                                                {org.desc}
                                                            </p>
                                                        )}
                                                    </div>
                                                    {orgFiles.length > 0 && (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                openDocPreview(
                                                                    `${org.role} — ${org.name}`,
                                                                    orgFiles,
                                                                )
                                                            }
                                                            className="button-glass-tactile text-[11px] h-7 px-3 shrink-0 no-print"
                                                        >
                                                            📜{" "}
                                                            {tr(
                                                                currentLang,
                                                                "viewSkBtn",
                                                            )}{" "}
                                                            ({orgFiles.length})
                                                        </button>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </section>

                            {/* 3. Pelatihan & Sertifikasi */}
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
                                        {displayedTrainings.map((trn, idx) => {
                                            const trnFiles = trn.files?.length
                                                ? trn.files
                                                : trn.certFile
                                                  ? [trn.certFile]
                                                  : [];
                                            return (
                                                <div
                                                    key={
                                                        trn.id ||
                                                        `${trn.title}-${idx}`
                                                    }
                                                    className="p-3 rounded-xl bg-[#F2F8FC]/90 border border-[#B8DFF2] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                                                >
                                                    <div>
                                                        <h3 className="text-xs sm:text-sm font-semibold text-[#0B253A]">
                                                            {trn.title}
                                                        </h3>
                                                        <p className="text-[11px] text-[#3E5C76]">
                                                            {trn.organizer} •{" "}
                                                            {trn.date}
                                                        </p>
                                                    </div>
                                                    {trnFiles.length > 0 && (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                openDocPreview(
                                                                    trn.title,
                                                                    trnFiles,
                                                                )
                                                            }
                                                            className="button-glass-tactile text-[11px] h-7 px-3 shrink-0 no-print"
                                                        >
                                                            📜{" "}
                                                            {tr(
                                                                currentLang,
                                                                "viewCertBtn",
                                                            )}{" "}
                                                            ({trnFiles.length})
                                                        </button>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </section>

                            {/* 4. Pengabdian kepada Masyarakat */}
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
                                                key={
                                                    com.id ||
                                                    `${com.title}-${idx}`
                                                }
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
                                                {com.files.length > 0 && (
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
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </section>

                            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-[#B8DFF2] no-print">
                                <button
                                    type="button"
                                    onClick={() => window.print()}
                                    className="button-primary text-xs h-9 px-5"
                                >
                                    🖨️ {tr(currentLang, "portPrintPdfBtn")}
                                </button>
                            </div>
                        </>
                    )}
                </article>
            </main>

            <AppFooter />
        </div>
    );
}
