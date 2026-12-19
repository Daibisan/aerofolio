import { useState, useMemo, type FormEvent } from "react";
import type { Achievement, AchievementCategory } from "../../types/aerofolio";
import { useApp } from "../../context/AppContext";
import {
    tr,
    formatCategoryLabel,
    formatLevelLabel,
} from "../../i18n/dictionary";
import {
    ACHIEVEMENT_CATEGORIES,
    ACHIEVEMENT_LEVELS,
} from "../../data/seedData";
import { studentApi, mapCategoryToApi, ApiError } from "../../services/api";
import { StatusBadge } from "../common/StatusBadge";
import { WorkspaceModal } from "../common/WorkspaceModal";

const ITEMS_PER_PAGE = 4;

export function StudentAchievementsPage() {
    const {
        currentLang,
        achievements,
        refreshStudentData,
        openDocPreview,
        showToast,
    } = useApp();

    const [search, setSearch] = useState("");
    const [catFilter, setCatFilter] = useState("all");
    const [yearFilter, setYearFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");
    const [currentPage, setCurrentPage] = useState(1);

    const [modalOpen, setModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [title, setTitle] = useState("");
    const [category, setCategory] = useState<AchievementCategory>("Akademik");
    const [level, setLevel] = useState("Nasional");
    const [organizer, setOrganizer] = useState("");
    const [year, setYear] = useState("2026");
    const [rank, setRank] = useState("");
    const [existingFiles, setExistingFiles] = useState<string[]>([]);
    const [removedFiles, setRemovedFiles] = useState<string[]>([]);
    const [evidenceFiles, setEvidenceFiles] = useState<File[]>([]);
    const [submitting, setSubmitting] = useState(false);

    const myAchievements = useMemo(() => {
        const q = search.toLowerCase().trim();
        return achievements.filter((a) => {
            const matchSearch =
                !q ||
                a.title.toLowerCase().includes(q) ||
                a.organizer.toLowerCase().includes(q);
            const matchCat = catFilter === "all" || a.category === catFilter;
            const matchYear = yearFilter === "all" || a.year === yearFilter;
            const matchStatus =
                statusFilter === "all" || a.status === statusFilter;
            return matchSearch && matchCat && matchYear && matchStatus;
        });
    }, [achievements, search, catFilter, yearFilter, statusFilter]);

    const totalPages = Math.max(
        1,
        Math.ceil(myAchievements.length / ITEMS_PER_PAGE),
    );
    const safePage = Math.min(currentPage, totalPages);
    const pageItems = myAchievements.slice(
        (safePage - 1) * ITEMS_PER_PAGE,
        safePage * ITEMS_PER_PAGE,
    );

    const keptExisting = existingFiles.filter(
        (url) => !removedFiles.includes(url),
    );
    const totalFilesCount = keptExisting.length + evidenceFiles.length;

    const openAddModal = () => {
        setEditingId(null);
        setTitle("");
        setCategory("Akademik");
        setLevel("Nasional");
        setOrganizer("");
        setYear("2026");
        setRank("");
        setExistingFiles([]);
        setRemovedFiles([]);
        setEvidenceFiles([]);
        setModalOpen(true);
    };

    const openEditModal = (ach: Achievement) => {
        setEditingId(ach.id);
        setTitle(ach.title);
        setCategory(ach.category);
        setLevel(ach.level);
        setOrganizer(ach.organizer);
        setYear(ach.year);
        setRank(ach.rank);
        setExistingFiles(ach.files || []);
        setRemovedFiles([]);
        setEvidenceFiles([]);
        setModalOpen(true);
    };

    const handleSave = async (e: FormEvent) => {
        e.preventDefault();

        if (totalFilesCount === 0) {
            showToast(
                currentLang === "id"
                    ? "File sertifikat bukti wajib diunggah."
                    : "Evidence certificate file is required.",
            );
            return;
        }

        if (totalFilesCount > 5) {
            showToast(
                currentLang === "id"
                    ? "Maksimal 5 file bukti yang dapat dilampirkan."
                    : "Maximum 5 evidence files allowed.",
            );
            return;
        }

        const fd = new FormData();
        fd.append("title", title.trim());
        fd.append("category", mapCategoryToApi(category));
        fd.append("level", level);
        fd.append("organizer", organizer.trim());
        fd.append("year", year);
        fd.append("rank_obtained", rank.trim() || "Peserta");

        evidenceFiles.forEach((file) => {
            fd.append("evidence", file);
        });

        if (editingId && removedFiles.length > 0) {
            fd.append("remove_evidence_urls", JSON.stringify(removedFiles));
        }

        try {
            setSubmitting(true);
            if (editingId) {
                await studentApi.updateAchievement(editingId, fd);
            } else {
                await studentApi.createAchievement(fd);
            }
            await refreshStudentData();
            setModalOpen(false);
            showToast(
                currentLang === "id"
                    ? "Prestasi berhasil disimpan dan masuk antrean verifikasi admin."
                    : "Achievement saved and queued for admin verification.",
            );
        } catch (err) {
            showToast(
                err instanceof ApiError
                    ? err.message
                    : "Gagal menyimpan prestasi.",
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id: string) => {
        try {
            await studentApi.deleteAchievement(id);
            await refreshStudentData();
            showToast(
                currentLang === "id"
                    ? "Prestasi berhasil dihapus."
                    : "Achievement deleted.",
            );
        } catch (err) {
            showToast(
                err instanceof ApiError
                    ? err.message
                    : "Gagal menghapus prestasi.",
            );
        }
    };

    return (
        <div className="space-y-6">
            <section className="card-aero-main p-6 space-y-4 window-glide">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-semibold text-[#0B253A]">
                            {tr(currentLang, "achPageTitle")}
                        </h1>
                        <p className="text-sm text-[#24435C]">
                            {tr(currentLang, "achPageSub")}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={openAddModal}
                        className="button-primary shrink-0"
                    >
                        {tr(currentLang, "addAchBtn")}
                    </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 pt-3 border-t border-[#96D4F2]/70">
                    <div className="lg:col-span-5 relative">
                        <span className="absolute left-3.5 top-2.5 text-[#3E5C76] pointer-events-none">
                            🔍
                        </span>
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setCurrentPage(1);
                            }}
                            placeholder={tr(
                                currentLang,
                                "achSearchPlaceholder",
                            )}
                            className="input-glass pl-10"
                        />
                    </div>
                    <div className="lg:col-span-3">
                        <select
                            value={catFilter}
                            onChange={(e) => {
                                setCatFilter(e.target.value);
                                setCurrentPage(1);
                            }}
                            className="input-glass text-sm py-0"
                        >
                            <option value="all">
                                {tr(currentLang, "allCategories")}
                            </option>
                            {ACHIEVEMENT_CATEGORIES.map((c) => (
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
                                setCurrentPage(1);
                            }}
                            className="input-glass text-sm py-0"
                        >
                            <option value="all">
                                {tr(currentLang, "allYears")}
                            </option>
                            <option value="2026">2026</option>
                            <option value="2025">2025</option>
                            <option value="2024">2024</option>
                        </select>
                    </div>
                    <div className="lg:col-span-2">
                        <select
                            value={statusFilter}
                            onChange={(e) => {
                                setStatusFilter(e.target.value);
                                setCurrentPage(1);
                            }}
                            className="input-glass text-sm py-0"
                        >
                            <option value="all">
                                {tr(currentLang, "allStatuses")}
                            </option>
                            <option value="terverifikasi">
                                {tr(currentLang, "statusVerified")}
                            </option>
                            <option value="menunggu">
                                {tr(currentLang, "statusPending")}
                            </option>
                            <option value="ditolak">
                                {tr(currentLang, "statusRejected")}
                            </option>
                        </select>
                    </div>
                </div>
            </section>

            <section className="space-y-4">
                {pageItems.length === 0 ? (
                    <div className="card-aero-sub p-8 text-center text-sm text-[#3E5C76]">
                        {tr(currentLang, "achEmpty")}
                    </div>
                ) : (
                    pageItems.map((ach) => (
                        <article
                            key={ach.id}
                            className="card-aero-sub card-aero-hover p-6 space-y-3.5"
                        >
                            <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                                <div className="space-y-1.5">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="badge-aqua text-xs">
                                            {formatCategoryLabel(
                                                ach.category,
                                                currentLang,
                                            )}
                                        </span>
                                        <span className="text-xs font-semibold text-[#005EA8]">
                                            {tr(currentLang, "achLevelPrefix")}{" "}
                                            {formatLevelLabel(
                                                ach.level,
                                                currentLang,
                                            )}{" "}
                                            • {ach.year}
                                        </span>
                                        <StatusBadge status={ach.status} />
                                    </div>
                                    <h2 className="text-lg font-semibold text-[#0B253A]">
                                        {ach.title}
                                    </h2>
                                    <p className="text-sm text-[#3E5C76]">
                                        {tr(currentLang, "achOrganizer")}:{" "}
                                        <strong className="text-[#0B253A]">
                                            {ach.organizer}
                                        </strong>{" "}
                                        • {tr(currentLang, "achRank")}:{" "}
                                        <strong className="text-[#1B7A2F]">
                                            {ach.rank}
                                        </strong>
                                    </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-2 shrink-0">
                                    {ach.files.length > 0 && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                openDocPreview(
                                                    ach.title,
                                                    ach.files,
                                                )
                                            }
                                            className="button-glass-tactile text-xs h-9 px-3.5"
                                        >
                                            📎{" "}
                                            {tr(
                                                currentLang,
                                                "viewEvidence",
                                                ach.files.length,
                                            )}
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => openEditModal(ach)}
                                        className="button-glass-tactile text-xs h-9 px-3.5"
                                    >
                                        ✏️ {tr(currentLang, "edit")}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(ach.id)}
                                        className="button-glass-tactile text-xs h-9 px-3 text-[#BE123C] border-[#FDA4AF]"
                                    >
                                        🗑️
                                    </button>
                                </div>
                            </div>

                            {ach.status === "ditolak" &&
                                ach.rejectionReason && (
                                    <div className="p-3.5 rounded-xl bg-[#FFE4E6]/90 border border-[#FDA4AF] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                        <div className="text-xs text-[#881337] space-y-0.5">
                                            <p className="font-semibold">
                                                ⚠️{" "}
                                                {tr(
                                                    currentLang,
                                                    "achRejectNoteTitle",
                                                )}
                                            </p>
                                            <p>{ach.rejectionReason}</p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => openEditModal(ach)}
                                            className="button-danger-gloss text-xs h-8 px-4 shrink-0"
                                        >
                                            {tr(currentLang, "achResubmitBtn")}
                                        </button>
                                    </div>
                                )}
                        </article>
                    ))
                )}
            </section>

            {myAchievements.length > ITEMS_PER_PAGE && (
                <div className="flex items-center justify-center gap-2">
                    <button
                        type="button"
                        disabled={safePage === 1}
                        onClick={() =>
                            setCurrentPage((p) => Math.max(1, p - 1))
                        }
                        className="page-btn"
                    >
                        {tr(currentLang, "prev")}
                    </button>
                    <span className="px-3 text-xs font-semibold text-[#0B253A]">
                        {tr(currentLang, "pageOf", safePage, totalPages)}
                    </span>
                    <button
                        type="button"
                        disabled={safePage === totalPages}
                        onClick={() =>
                            setCurrentPage((p) => Math.min(totalPages, p + 1))
                        }
                        className="page-btn"
                    >
                        {tr(currentLang, "next")}
                    </button>
                </div>
            )}

            <WorkspaceModal
                isOpen={modalOpen}
                title={
                    editingId
                        ? tr(currentLang, "achModalEditTitle")
                        : tr(currentLang, "achModalAddTitle")
                }
                onClose={() => setModalOpen(false)}
            >
                <form onSubmit={handleSave} className="space-y-3.5">
                    <div>
                        <label className="block text-xs font-semibold text-[#0B253A] mb-1">
                            {tr(currentLang, "achFormName")}{' '}
                                <span className="text-[#BE123C]">*</span>
                        </label>
                        <input
                            type="text"
                            required
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder={tr(currentLang, "achFormNamePh")}
                            className="input-glass"
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-semibold text-[#0B253A] mb-1">
                                {tr(currentLang, "achFormCategory")}{' '}
                                <span className="text-[#BE123C]">*</span>
                            </label>
                            <select
                                value={category}
                                onChange={(e) =>
                                    setCategory(
                                        e.target.value as AchievementCategory,
                                    )
                                }
                                className="input-glass text-sm py-0"
                            >
                                {ACHIEVEMENT_CATEGORIES.map((c) => (
                                    <option key={c} value={c}>
                                        {formatCategoryLabel(c, currentLang)}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-[#0B253A] mb-1">
                                {tr(currentLang, "achFormLevel")}{' '}
                                <span className="text-[#BE123C]">*</span>
                            </label>
                            <select
                                value={level}
                                onChange={(e) => setLevel(e.target.value)}
                                className="input-glass text-sm py-0"
                            >
                                {ACHIEVEMENT_LEVELS.map((lv) => (
                                    <option key={lv} value={lv}>
                                        {formatLevelLabel(lv, currentLang)}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-2">
                            <label className="block text-xs font-semibold text-[#0B253A] mb-1">
                                {tr(currentLang, "achFormOrg")}{' '}
                                <span className="text-[#BE123C]">*</span>
                            </label>
                            <input
                                type="text"
                                required
                                value={organizer}
                                onChange={(e) => setOrganizer(e.target.value)}
                                placeholder={tr(currentLang, "achFormOrgPh")}
                                className="input-glass"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-[#0B253A] mb-1">
                                {tr(currentLang, "achFormYear")}{' '}
                                <span className="text-[#BE123C]">*</span>
                            </label>
                            <input
                                type="number"
                                min="2000"
                                max="2035"
                                required
                                value={year}
                                onChange={(e) => setYear(e.target.value)}
                                className="input-glass"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-[#0B253A] mb-1">
                            {tr(currentLang, "achFormRank")}{' '}
                            <span className="text-[#BE123C]">*</span>
                        </label>
                        <input
                            type="text"
                            required
                            value={rank}
                            onChange={(e) => setRank(e.target.value)}
                            placeholder={tr(currentLang, "achFormRankPh")}
                            className="input-glass"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-[#0B253A] mb-1">
                            {tr(currentLang, "achFormFiles")}{' '}
                            <span className="text-[#BE123C]">*</span>
                        </label>

                        {editingId && keptExisting.length > 0 && (
                            <div className="space-y-1 mb-2">
                                <p className="text-[11px] font-medium text-[#3E5C76]">
                                    {currentLang === "id"
                                        ? "File tersimpan saat ini:"
                                        : "Currently saved files:"}
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                    {keptExisting.map((url) => (
                                        <span
                                            key={url}
                                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-[#B8DFF2] text-[11px] font-medium text-[#0B253A]"
                                        >
                                            📄 {url.split("/").pop()}
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setRemovedFiles((prev) => [
                                                        ...prev,
                                                        url,
                                                    ])
                                                }
                                                className="text-[#BE123C] font-bold hover:opacity-75 cursor-pointer"
                                            >
                                                ×
                                            </button>
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        <input
                            type="file"
                            multiple
                            required={totalFilesCount === 0}
                            accept=".png,.jpg,.jpeg,.pdf"
                            onChange={(e) => {
                                const picked = Array.from(e.target.files || []);
                                if (picked.length > 0) {
                                    setEvidenceFiles((prev) => [
                                        ...prev,
                                        ...picked,
                                    ]);
                                }
                                e.target.value = "";
                            }}
                            className="input-glass pt-2 text-xs"
                        />
                        {evidenceFiles.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-2">
                                {evidenceFiles.map((f, idx) => (
                                    <span
                                        key={`${f.name}-${idx}`}
                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E6F4FA] border border-[#96D4F2] text-[11px] font-medium text-[#0B253A]"
                                    >
                                        📎 {f.name}
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setEvidenceFiles((prev) =>
                                                    prev.filter(
                                                        (_, i) => i !== idx,
                                                    ),
                                                )
                                            }
                                            className="text-[#BE123C] font-bold hover:opacity-75 cursor-pointer"
                                        >
                                            ×
                                        </button>
                                    </span>
                                ))}
                            </div>
                        )}
                        <p className="text-[11px] text-[#3E5C76] mt-1">
                            {tr(currentLang, "achFormFilesHint")}
                        </p>
                    </div>

                    <div className="flex justify-end gap-2.5 pt-2">
                        <button
                            type="button"
                            onClick={() => setModalOpen(false)}
                            className="button-glass-tactile text-xs"
                        >
                            {tr(currentLang, "cancel")}
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="button-primary text-xs h-10 px-5"
                        >
                            {submitting
                                ? currentLang === "id"
                                    ? "Mengunggah..."
                                    : "Uploading..."
                                : tr(currentLang, "achSaveBtn")}
                        </button>
                    </div>
                </form>
            </WorkspaceModal>
        </div>
    );
}
