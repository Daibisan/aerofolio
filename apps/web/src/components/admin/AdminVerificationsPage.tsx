import { useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import type { Achievement, AchievementStatus } from "../../types/aerofolio";
import { useApp } from "../../context/AppContext";
import {
    tr,
    formatCategoryLabel,
    formatLevelLabel,
} from "../../i18n/dictionary";
import { fstProdiList } from "../../data/seedData";
import { adminApi, ApiError } from "../../services/api";
import { StatusBadge } from "../common/StatusBadge";
import { WorkspaceModal } from "../common/WorkspaceModal";

type TabFilter = "all" | "terverifikasi" | "menunggu" | "ditolak";

const CATEGORIES = ["Akademik", "Non-akademik"] as const;
const ITEMS_PER_PAGE = 5;

export function AdminVerificationsPage() {
    const {
        currentLang,
        portfolios,
        achievements,
        refreshAdminData,
        refreshPortfolios,
        openPortfolioPage,
        openDocPreview,
        showToast,
    } = useApp();

    const [searchParams, setSearchParams] = useSearchParams();
    const [activeTab, setActiveTab] = useState<TabFilter>("all");
    const [search, setSearch] = useState("");
    const [prodiFilter, setProdiFilter] = useState("all");
    const [categoryFilter, setCategoryFilter] = useState("all");
    const [yearFilter, setYearFilter] = useState("all");
    const [page, setPage] = useState(1);

    const reviewId = searchParams.get("review");
    const selectedAch = useMemo(
        () =>
            reviewId
                ? achievements.find((a) => a.id === reviewId) || null
                : null,
        [reviewId, achievements],
    );

    const [activeFileIdx, setActiveFileIdx] = useState(0);
    const [rejectNote, setRejectNote] = useState("");
    const [rejectError, setRejectError] = useState(false);
    const [processing, setProcessing] = useState(false);

    const label = (key: string, fallback: string, ...args: unknown[]) => {
        const res = tr(currentLang, key as never, ...(args as never[]));
        return res && res !== key ? res : fallback;
    };

    const counts = useMemo(
        () => ({
            all: achievements.length,
            terverifikasi: achievements.filter(
                (a) => a.status === "terverifikasi",
            ).length,
            menunggu: achievements.filter((a) => a.status === "menunggu")
                .length,
            ditolak: achievements.filter((a) => a.status === "ditolak").length,
        }),
        [achievements],
    );

    const availableYears = useMemo(() => {
        const yearsSet = new Set<string>(["2026", "2025"]);
        achievements.forEach((a) => {
            if (a.year) yearsSet.add(String(a.year));
        });
        return Array.from(yearsSet).sort((a, b) => Number(b) - Number(a));
    }, [achievements]);

    const filtered = useMemo(() => {
        const q = search.toLowerCase().trim();
        return achievements.filter((a) => {
            const matchTab = activeTab === "all" || a.status === activeTab;
            const matchProdi = prodiFilter === "all" || a.prodi === prodiFilter;
            const matchCategory =
                categoryFilter === "all" || a.category === categoryFilter;
            const matchYear =
                yearFilter === "all" || String(a.year) === yearFilter;
            const matchSearch =
                !q ||
                a.studentName.toLowerCase().includes(q) ||
                a.nim.includes(q) ||
                a.title.toLowerCase().includes(q);
            return (
                matchTab &&
                matchProdi &&
                matchCategory &&
                matchYear &&
                matchSearch
            );
        });
    }, [
        achievements,
        activeTab,
        prodiFilter,
        categoryFilter,
        yearFilter,
        search,
    ]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
    const safePage = Math.min(page, totalPages);
    const paginatedItems = useMemo(
        () =>
            filtered.slice(
                (safePage - 1) * ITEMS_PER_PAGE,
                safePage * ITEMS_PER_PAGE,
            ),
        [filtered, safePage],
    );

    const openInspectModal = (ach: Achievement) => {
        setActiveFileIdx(0);
        setRejectNote(ach.rejectionReason || "");
        setRejectError(false);
        setSearchParams({ review: ach.id }, { replace: true });
    };

    const closeInspectModal = () => {
        setSearchParams({}, { replace: true });
    };

    const handleOpenStudentPortfolio = (ach: Achievement) => {
        const targetPortfolio = portfolios.find(
            (p) => p.nim === ach.nim || p.name === ach.studentName,
        );
        openPortfolioPage(targetPortfolio ? targetPortfolio.nim : ach.nim);
    };

    const handleDecision = async (
        newStatus: Exclude<AchievementStatus, "menunggu">,
    ) => {
        if (!selectedAch) return;

        if (newStatus === "ditolak" && rejectNote.trim().length < 5) {
            setRejectError(true);
            return;
        }

        try {
            setProcessing(true);
            if (newStatus === "terverifikasi") {
                await adminApi.verifyAchievement(selectedAch.id);
            } else {
                await adminApi.rejectAchievement(
                    selectedAch.id,
                    rejectNote.trim(),
                );
            }
            await Promise.all([refreshAdminData(), refreshPortfolios()]);
            showToast(
                newStatus === "terverifikasi"
                    ? currentLang === "id"
                        ? "Prestasi berhasil diverifikasi & tayang di portofolio."
                        : "Achievement verified and published to portfolio."
                    : currentLang === "id"
                      ? "Pengajuan ditolak dan catatan dikirim ke mahasiswa."
                      : "Submission rejected and note sent to student.",
            );
            closeInspectModal();
        } catch (err) {
            showToast(
                err instanceof ApiError
                    ? err.message
                    : "Gagal memproses verifikasi.",
            );
        } finally {
            setProcessing(false);
        }
    };

    const tabs: { id: TabFilter; label: string }[] = [
        { id: "all", label: tr(currentLang, "admTabAll", counts.all) },
        {
            id: "terverifikasi",
            label: `✓ ${tr(currentLang, "admTabVerified", counts.terverifikasi)}`,
        },
        {
            id: "menunggu",
            label: `⏳ ${tr(currentLang, "admTabPending", counts.menunggu)}`,
        },
        {
            id: "ditolak",
            label: `✕ ${tr(currentLang, "admTabRejected", counts.ditolak)}`,
        },
    ];

    const activeFiles = selectedAch
        ? selectedAch.files.length
            ? selectedAch.files
            : ["Sertifikat_Resmi.pdf"]
        : [];
    const safeFileIdx = Math.min(
        activeFileIdx,
        Math.max(0, activeFiles.length - 1),
    );
    const currentFileName = activeFiles[safeFileIdx] || "";
    const isRealAsset =
        currentFileName.startsWith("/uploads/") ||
        currentFileName.startsWith("http://") ||
        currentFileName.startsWith("https://");
    const isImageFile = /\.(jpg|jpeg|png|webp)$/i.test(currentFileName);
    const isPdfFile = /\.pdf$/i.test(currentFileName);
    const useGridFiles = activeFiles.length >= 3;

    return (
        <div className="space-y-6 window-glide">
            <section className="card-aero-main p-6 space-y-4">
                <div>
                    <h1 className="text-2xl font-semibold text-[#0B253A]">
                        {tr(currentLang, "admVerTitle")}
                    </h1>
                    <p className="text-sm text-[#24435C] mt-0.5">
                        {tr(currentLang, "admVerSub")}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#96D4F2]/70">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => {
                                setActiveTab(tab.id);
                                setPage(1);
                            }}
                            className={
                                activeTab === tab.id
                                    ? "nav-workspace-pill nav-workspace-pill-active"
                                    : "button-glass-tactile text-xs h-9"
                            }
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
                    <div className="lg:col-span-4 relative">
                        <span className="absolute left-3.5 top-2.5 text-[#3E5C76] pointer-events-none">
                            🔍
                        </span>
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                            placeholder={tr(
                                currentLang,
                                "admSearchPlaceholder",
                            )}
                            className="input-glass pl-10"
                        />
                    </div>

                    <div className="lg:col-span-3">
                        <select
                            value={prodiFilter}
                            onChange={(e) => {
                                setProdiFilter(e.target.value);
                                setPage(1);
                            }}
                            className="input-glass text-sm py-0"
                        >
                            <option value="all">
                                {tr(currentLang, "allProdi")}
                            </option>
                            {fstProdiList.map((p) => (
                                <option key={p} value={p}>
                                    {p}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="lg:col-span-3">
                        <select
                            value={categoryFilter}
                            onChange={(e) => {
                                setCategoryFilter(e.target.value);
                                setPage(1);
                            }}
                            className="input-glass text-sm py-0"
                        >
                            <option value="all">
                                {label(
                                    "allCategories",
                                    currentLang === "id"
                                        ? "Semua Kategori"
                                        : "All Categories",
                                )}
                            </option>
                            {CATEGORIES.map((c) => (
                                <option key={c} value={c}>
                                    {formatCategoryLabel(c, currentLang)}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="lg:col-span-2">
                        <select
                            value={yearFilter}
                            onChange={(e) => {
                                setYearFilter(e.target.value);
                                setPage(1);
                            }}
                            className="input-glass text-sm py-0"
                        >
                            <option value="all">
                                {label(
                                    "allYears",
                                    currentLang === "id"
                                        ? "Semua Tahun"
                                        : "All Years",
                                )}
                            </option>
                            {availableYears.map((y) => (
                                <option key={y} value={y}>
                                    {y}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </section>

            <section className="space-y-3.5">
                {paginatedItems.length === 0 ? (
                    <div className="card-aero-sub p-8 text-center text-sm text-[#3E5C76]">
                        {tr(currentLang, "admEmptyVer")}
                    </div>
                ) : (
                    paginatedItems.map((ach) => (
                        <article
                            key={ach.id}
                            className="card-aero-sub card-aero-hover p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                        >
                            <div className="space-y-1.5 min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-semibold text-sm text-[#005EA8]">
                                        {ach.studentName} ({ach.nim})
                                    </span>
                                    <span className="badge-aqua text-xs">
                                        {ach.prodi}
                                    </span>
                                    <StatusBadge status={ach.status} />
                                </div>
                                <h2 className="text-base sm:text-lg font-semibold text-[#0B253A]">
                                    {ach.title}
                                </h2>
                                <p className="text-xs text-[#3E5C76]">
                                    {formatCategoryLabel(
                                        ach.category,
                                        currentLang,
                                    )}{" "}
                                    •{" "}
                                    {label(
                                        "achLevelPrefix",
                                        currentLang === "id"
                                            ? "Tingkat"
                                            : "Level:",
                                    )}{" "}
                                    {formatLevelLabel(ach.level, currentLang)} •{" "}
                                    {ach.organizer} ({ach.year}) •{" "}
                                    <strong>{ach.rank}</strong>
                                </p>
                                {ach.status === "ditolak" &&
                                    ach.rejectionReason && (
                                        <p className="text-xs text-[#881337] font-medium">
                                            {label(
                                                "rejectReasonPrefix",
                                                currentLang === "id"
                                                    ? "Alasan"
                                                    : "Reason",
                                            )}
                                            : {ach.rejectionReason}
                                        </p>
                                    )}
                            </div>

                            <div className="flex flex-wrap items-center gap-2 shrink-0 no-print">
                                <button
                                    type="button"
                                    onClick={() => openInspectModal(ach)}
                                    className="button-primary text-xs h-9 px-4"
                                >
                                    {ach.status === "menunggu"
                                        ? tr(currentLang, "admReviewBtn")
                                        : tr(currentLang, "admDetailBtn")}
                                </button>
                            </div>
                        </article>
                    ))
                )}
            </section>

            {filtered.length > ITEMS_PER_PAGE && (
                <div className="flex items-center justify-center gap-2">
                    <button
                        type="button"
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        disabled={safePage === 1}
                        className="page-btn"
                    >
                        {label(
                            "prev",
                            currentLang === "id"
                                ? "‹ Sebelumnya"
                                : "‹ Previous",
                        )}
                    </button>
                    <span className="px-3 text-xs font-semibold text-[#0B253A]">
                        {label(
                            "pageOf",
                            currentLang === "id"
                                ? `Halaman ${safePage} dari ${totalPages}`
                                : `Page ${safePage} of ${totalPages}`,
                            safePage,
                            totalPages,
                        )}
                    </span>
                    <button
                        type="button"
                        onClick={() =>
                            setPage((p) => Math.min(totalPages, p + 1))
                        }
                        disabled={safePage === totalPages}
                        className="page-btn"
                    >
                        {label(
                            "next",
                            currentLang === "id" ? "Berikutnya ›" : "Next ›",
                        )}
                    </button>
                </div>
            )}

            <WorkspaceModal
                isOpen={Boolean(selectedAch)}
                title={tr(currentLang, "admModalTitle")}
                maxWidthClass="max-w-[780px]"
                onClose={closeInspectModal}
            >
                {selectedAch && (
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                        <div className="md:col-span-6 p-4 rounded-2xl bg-[#E6F4FA]/90 border border-[#96D4F2] space-y-3">
                            <div className="flex items-center justify-end gap-2.5">
                                <button
                                    type="button"
                                    onClick={() =>
                                        openDocPreview(
                                            selectedAch.title,
                                            activeFiles,
                                            safeFileIdx,
                                        )
                                    }
                                    className="text-[11px] font-semibold text-[#005EA8] hover:underline cursor-pointer"
                                >
                                    🔍{" "}
                                    {currentLang === "id"
                                        ? "Perbesar"
                                        : "Fullscreen"}
                                </button>
                                <span className="text-[11px] font-semibold text-[#007791]">
                                    {activeFiles.length} File
                                </span>
                            </div>

                            {isRealAsset ? (
                                <div
                                    onClick={() =>
                                        openDocPreview(
                                            selectedAch.title,
                                            activeFiles,
                                            safeFileIdx,
                                        )
                                    }
                                    title={
                                        currentLang === "id"
                                            ? "Klik untuk memperbesar"
                                            : "Click to enlarge"
                                    }
                                    className="rounded-2xl bg-white border border-[#B8DFF2] overflow-hidden shadow-xs cursor-pointer group relative"
                                >
                                    {isImageFile ? (
                                        <img
                                            src={currentFileName}
                                            alt={
                                                currentFileName
                                                    .split("/")
                                                    .pop() || selectedAch.title
                                            }
                                            className="w-full h-48 object-contain bg-[#F8FBFD] group-hover:scale-[1.02] transition-transform"
                                        />
                                    ) : isPdfFile ? (
                                        <iframe
                                            src={`${currentFileName}#toolbar=0&navpanes=0`}
                                            title={
                                                currentFileName
                                                    .split("/")
                                                    .pop() || selectedAch.title
                                            }
                                            className="w-full h-48 pointer-events-none"
                                        />
                                    ) : (
                                        <div className="p-5 text-center space-y-2">
                                            <div className="aero-orb-icon w-11 h-11 bg-gradient-to-b from-[#38BDF8] to-[#005EA8] text-white text-lg mx-auto">
                                                📄
                                            </div>
                                            <p className="text-xs font-semibold text-[#0B253A] truncate">
                                                {currentFileName
                                                    .split("/")
                                                    .pop()}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="rounded-2xl bg-white border border-[#B8DFF2] p-5 text-center space-y-2 shadow-xs">
                                    <div className="aero-orb-icon w-11 h-11 bg-gradient-to-b from-[#38BDF8] to-[#005EA8] text-white text-lg mx-auto">
                                        {isImageFile ? "🖼️" : "📜"}
                                    </div>
                                    <p className="text-xs font-semibold text-[#005EA8]">
                                        {selectedAch.organizer}
                                    </p>
                                    <p className="text-sm font-bold text-[#0B253A]">
                                        {selectedAch.title}
                                    </p>
                                    <p className="text-xs text-[#3E5C76]">
                                        {label(
                                            "admModalRecipient",
                                            currentLang === "id"
                                                ? "Nama Penerima"
                                                : "Recipient",
                                        )}
                                        :{" "}
                                        <strong>
                                            {selectedAch.studentName}
                                        </strong>{" "}
                                        ({selectedAch.nim})
                                    </p>
                                    <p className="text-xs font-semibold text-[#1B7A2F]">
                                        {label(
                                            "admModalAchievement",
                                            currentLang === "id"
                                                ? "Capaian"
                                                : "Achievement",
                                        )}
                                        : {selectedAch.rank} •{" "}
                                        {selectedAch.year}
                                    </p>
                                </div>
                            )}

                            <div
                                className={`grid gap-1.5 ${
                                    useGridFiles
                                        ? "grid-cols-1 sm:grid-cols-2 max-h-[124px] overflow-y-auto pr-0.5"
                                        : "grid-cols-1"
                                }`}
                            >
                                {activeFiles.map((f, idx) => {
                                    const isActive = idx === safeFileIdx;
                                    return (
                                        <button
                                            key={`${f}-${idx}`}
                                            type="button"
                                            title={f}
                                            onClick={() =>
                                                setActiveFileIdx(idx)
                                            }
                                            className={
                                                isActive
                                                    ? "button-primary w-full justify-start text-xs h-9 px-3 text-left min-w-0"
                                                    : "w-full h-9 px-3 rounded-xl bg-white/95 border border-[#B8DFF2] hover:border-[#005EA8] text-xs font-medium text-[#0B253A] flex items-center gap-2 text-left cursor-pointer transition-colors min-w-0"
                                            }
                                        >
                                            <span className="shrink-0">
                                                {isActive ? "📄" : "📎"}
                                            </span>
                                            <span className="truncate">
                                                {f.split("/").pop()}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="md:col-span-6 space-y-3.5">
                            <div className="p-4 rounded-2xl bg-white/90 border border-[#B8DFF2] space-y-2 text-xs">
                                <div className="flex items-center justify-between pb-2 border-b border-[#E2E8F0]">
                                    <span className="text-[#3E5C76]">
                                        {label(
                                            "admModalCurrentStatus",
                                            currentLang === "id"
                                                ? "Status Saat Ini:"
                                                : "Current Status:",
                                        )}
                                    </span>
                                    <StatusBadge status={selectedAch.status} />
                                </div>

                                <div className="flex items-center justify-between gap-2 pt-0.5">
                                    <p className="min-w-0">
                                        <span className="text-[#3E5C76]">
                                            {tr(currentLang, "admModalStudent")}
                                            :
                                        </span>{" "}
                                        <strong className="text-[#0B253A]">
                                            {selectedAch.studentName} (
                                            {selectedAch.nim})
                                        </strong>
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleOpenStudentPortfolio(
                                                selectedAch,
                                            )
                                        }
                                        className="px-2.5 py-1 rounded-full bg-white border border-[#B8DFF2] hover:border-[#005EA8] text-[11px] font-semibold text-[#005EA8] inline-flex items-center gap-1 shrink-0 cursor-pointer shadow-2xs transition-colors"
                                    >
                                        <span>👁</span>
                                        <span>
                                            {label(
                                                "admViewPortfolio",
                                                currentLang === "id"
                                                    ? "Lihat Portofolio"
                                                    : "View Portfolio",
                                            )}
                                        </span>
                                    </button>
                                </div>

                                <p>
                                    <span className="text-[#3E5C76]">
                                        {tr(currentLang, "admModalProdi")}:
                                    </span>{" "}
                                    <strong className="text-[#0B253A]">
                                        {selectedAch.prodi}
                                    </strong>
                                </p>
                                <p>
                                    <span className="text-[#3E5C76]">
                                        {tr(currentLang, "admModalCatLevel")}:
                                    </span>{" "}
                                    <strong className="text-[#0B253A]">
                                        {formatCategoryLabel(
                                            selectedAch.category,
                                            currentLang,
                                        )}{" "}
                                        •{" "}
                                        {formatLevelLabel(
                                            selectedAch.level,
                                            currentLang,
                                        )}
                                    </strong>
                                </p>
                                <p>
                                    <span className="text-[#3E5C76]">
                                        {tr(currentLang, "admModalRank")}:
                                    </span>{" "}
                                    <strong className="text-[#1B7A2F]">
                                        {selectedAch.rank} ({selectedAch.year})
                                    </strong>
                                </p>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-[#0B253A] mb-1">
                                    {tr(currentLang, "admModalRejectLabel")}{" "}
                                    <span className="text-[#BE123C]">
                                        {tr(currentLang, "admModalRejectHint")}
                                    </span>
                                </label>
                                <textarea
                                    rows={3}
                                    value={rejectNote}
                                    onChange={(e) => {
                                        setRejectNote(e.target.value);
                                        setRejectError(false);
                                    }}
                                    placeholder={tr(
                                        currentLang,
                                        "admModalRejectPh",
                                    )}
                                    className={`input-glass py-2 h-auto text-xs ${
                                        rejectError
                                            ? "border-[#E11D48] ring-2 ring-[#FDA4AF]"
                                            : ""
                                    }`}
                                />
                                {rejectError && (
                                    <p className="text-[11px] text-[#BE123C] font-semibold mt-1">
                                        {currentLang === "id"
                                            ? "Alasan penolakan wajib diisi minimal 5 karakter."
                                            : "A rejection reason of at least 5 characters is required."}
                                    </p>
                                )}
                            </div>

                            <div className="flex items-center justify-end gap-2.5 pt-1">
                                <button
                                    type="button"
                                    disabled={processing}
                                    onClick={() => handleDecision("ditolak")}
                                    className="button-danger-gloss text-xs h-10 px-4 whitespace-nowrap"
                                >
                                    {tr(currentLang, "admModalRejectBtn")}
                                </button>
                                {selectedAch.status === "menunggu" && (
                                    <button
                                        type="button"
                                        disabled={processing}
                                        onClick={() =>
                                            handleDecision("terverifikasi")
                                        }
                                        className="button-secondary text-xs h-10 px-5 whitespace-nowrap"
                                    >
                                        {tr(currentLang, "admModalApproveBtn")}
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </WorkspaceModal>
        </div>
    );
}