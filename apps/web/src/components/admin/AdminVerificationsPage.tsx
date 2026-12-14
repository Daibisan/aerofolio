import { useState, useMemo } from 'react';
import type { Achievement, AchievementStatus } from '../../types/aerofolio';
import { useApp } from '../../context/AppContext';
import {
  tr,
  formatCategoryLabel,
  formatLevelLabel,
} from '../../i18n/dictionary';
import { fstProdiList } from '../../data/seedData';
import { StatusBadge } from '../common/StatusBadge';
import { WorkspaceModal } from '../common/WorkspaceModal';

type TabFilter = 'menunggu' | 'terverifikasi' | 'ditolak' | 'all';

export function AdminVerificationsPage() {
  const {
    currentLang,
    achievements,
    setAchievements,
    openDocPreview,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<TabFilter>('menunggu');
  const [search, setSearch] = useState('');
  const [prodiFilter, setProdiFilter] = useState('all');

  const [selectedAch, setSelectedAch] = useState<Achievement | null>(null);
  const [rejectNote, setRejectNote] = useState('');
  const [rejectError, setRejectError] = useState(false);

  const counts = useMemo(
    () => ({
      menunggu: achievements.filter((a) => a.status === 'menunggu').length,
      terverifikasi: achievements.filter((a) => a.status === 'terverifikasi')
        .length,
      ditolak: achievements.filter((a) => a.status === 'ditolak').length,
      all: achievements.length,
    }),
    [achievements]
  );

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return achievements.filter((a) => {
      const matchTab = activeTab === 'all' || a.status === activeTab;
      const matchProdi = prodiFilter === 'all' || a.prodi === prodiFilter;
      const matchSearch =
        !q ||
        a.studentName.toLowerCase().includes(q) ||
        a.nim.includes(q) ||
        a.title.toLowerCase().includes(q);
      return matchTab && matchProdi && matchSearch;
    });
  }, [achievements, activeTab, prodiFilter, search]);

  const openInspectModal = (ach: Achievement) => {
    setSelectedAch(ach);
    setRejectNote(ach.rejectionReason || '');
    setRejectError(false);
  };

  const handleDecision = (newStatus: Exclude<AchievementStatus, 'menunggu'>) => {
    if (!selectedAch) return;

    if (newStatus === 'ditolak' && !rejectNote.trim()) {
      setRejectError(true);
      return;
    }

    setAchievements((prev) =>
      prev.map((a) =>
        a.id === selectedAch.id
          ? {
              ...a,
              status: newStatus,
              rejectionReason: newStatus === 'ditolak' ? rejectNote.trim() : '',
            }
          : a
      )
    );

    showToast(
      newStatus === 'terverifikasi'
        ? currentLang === 'id'
          ? 'Prestasi berhasil diverifikasi.'
          : 'Achievement approved & verified.'
        : currentLang === 'id'
          ? 'Pengajuan prestasi ditolak dengan catatan.'
          : 'Submission rejected with note.'
    );

    setSelectedAch(null);
  };

  const handleExportCsv = () => {
    const headers = ['ID', 'Nama', 'NIM', 'Prodi', 'Prestasi', 'Tahun', 'Status'];
    const rows = filtered.map((a) => [
      a.id,
      `"${a.studentName}"`,
      a.nim,
      `"${a.prodi}"`,
      `"${a.title}"`,
      a.year,
      a.status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'AeroFolio_Rekap_Prestasi.csv';
    link.click();
    URL.revokeObjectURL(url);

    showToast(
      currentLang === 'id'
        ? 'Rekap prestasi berhasil diekspor ke CSV.'
        : 'Achievement report exported to CSV.'
    );
  };

  const tabs: { id: TabFilter; label: string }[] = [
    { id: 'menunggu', label: tr(currentLang, 'admTabPending', counts.menunggu) },
    {
      id: 'terverifikasi',
      label: tr(currentLang, 'admTabVerified', counts.terverifikasi),
    },
    { id: 'ditolak', label: tr(currentLang, 'admTabRejected', counts.ditolak) },
    { id: 'all', label: tr(currentLang, 'admTabAll', counts.all) },
  ];

  return (
    <div className="space-y-6 window-glide">
      <div className="card-aero-glass p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0B253A]">
            {tr(currentLang, 'admVerTitle')}
          </h1>
          <p className="text-xs sm:text-sm text-[#3E5C76] mt-0.5">
            {tr(currentLang, 'admVerSub')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 no-print">
          <button
            type="button"
            onClick={handleExportCsv}
            className="button-glass-tactile text-xs h-9 px-3.5"
          >
            📊 {tr(currentLang, 'admExportExcel')}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="button-primary text-xs h-9 px-4"
          >
            🖨️ {tr(currentLang, 'admPrintReport')}
          </button>
        </div>
      </div>

      <div className="card-aero-glass p-4 space-y-3">
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={
                activeTab === tab.id
                  ? 'nav-workspace-pill nav-workspace-pill-active text-xs'
                  : 'button-glass-tactile text-xs h-8 px-3.5'
              }
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-8">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={tr(currentLang, 'admSearchPlaceholder')}
              className="input-glass text-xs sm:text-sm"
            />
          </div>
          <div className="md:col-span-4">
            <select
              value={prodiFilter}
              onChange={(e) => setProdiFilter(e.target.value)}
              className="input-glass text-xs sm:text-sm py-0"
            >
              <option value="all">{tr(currentLang, 'allProdi')}</option>
              {fstProdiList.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="space-y-3.5">
        {filtered.length === 0 ? (
          <div className="card-aero-glass p-8 text-center text-sm text-[#3E5C76]">
            {tr(currentLang, 'admEmptyVer')}
          </div>
        ) : (
          filtered.map((ach) => (
            <article
              key={ach.id}
              className="card-aero-glass p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={ach.status} />
                  <span className="text-xs font-semibold text-[#005EA8]">
                    {ach.studentName} ({ach.nim}) • {ach.prodi}
                  </span>
                </div>
                <h2 className="text-base font-bold text-[#0B253A]">
                  {ach.title}
                </h2>
                <p className="text-xs text-[#3E5C76]">
                  {formatCategoryLabel(ach.category, currentLang)} •{' '}
                  {formatLevelLabel(ach.level, currentLang)} • {ach.organizer} •{' '}
                  {ach.year}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0 no-print">
                <button
                  type="button"
                  onClick={() => openDocPreview(ach.title, ach.files)}
                  className="button-glass-tactile text-xs h-8 px-3"
                >
                  📎 {tr(currentLang, 'viewEvidence', ach.files.length)}
                </button>
                <button
                  type="button"
                  onClick={() => openInspectModal(ach)}
                  className="button-primary text-xs h-8 px-3.5"
                >
                  {ach.status === 'menunggu'
                    ? tr(currentLang, 'admReviewBtn')
                    : tr(currentLang, 'admDetailBtn')}
                </button>
              </div>
            </article>
          ))
        )}
      </div>

      <WorkspaceModal
        isOpen={Boolean(selectedAch)}
        title={tr(currentLang, 'admModalTitle')}
        onClose={() => setSelectedAch(null)}
      >
        {selectedAch && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-gradient-to-b from-white to-[#E6F4FA] border border-[#96D4F2] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-[#005EA8]">
                  {tr(currentLang, 'admModalPreviewSub')}
                </span>
                <StatusBadge status={selectedAch.status} />
              </div>
              <p className="text-sm font-bold text-[#0B253A]">
                {selectedAch.title}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {selectedAch.files.map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() =>
                      openDocPreview(selectedAch.title, selectedAch.files)
                    }
                    className="button-glass-tactile text-xs h-7 px-2.5"
                  >
                    📄 {f}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-white/80 border border-[#B8DFF2]">
                <p className="text-[#3E5C76]">
                  {tr(currentLang, 'admModalStudent')}
                </p>
                <p className="font-semibold text-[#0B253A] mt-0.5">
                  {selectedAch.studentName} ({selectedAch.nim})
                </p>
              </div>
              <div className="p-3 rounded-xl bg-white/80 border border-[#B8DFF2]">
                <p className="text-[#3E5C76]">
                  {tr(currentLang, 'admModalProdi')}
                </p>
                <p className="font-semibold text-[#0B253A] mt-0.5">
                  {selectedAch.prodi}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-white/80 border border-[#B8DFF2]">
                <p className="text-[#3E5C76]">
                  {tr(currentLang, 'admModalCatLevel')}
                </p>
                <p className="font-semibold text-[#0B253A] mt-0.5">
                  {formatCategoryLabel(selectedAch.category, currentLang)} •{' '}
                  {formatLevelLabel(selectedAch.level, currentLang)}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-white/80 border border-[#B8DFF2]">
                <p className="text-[#3E5C76]">
                  {tr(currentLang, 'admModalRank')}
                </p>
                <p className="font-semibold text-[#0B253A] mt-0.5">
                  {selectedAch.rank} ({selectedAch.year})
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B253A] mb-1">
                {tr(currentLang, 'admModalRejectLabel')}{' '}
                <span className="text-[#9F1239] font-normal">
                  {tr(currentLang, 'admModalRejectHint')}
                </span>
              </label>
              <textarea
                rows={2}
                value={rejectNote}
                onChange={(e) => {
                  setRejectNote(e.target.value);
                  setRejectError(false);
                }}
                placeholder={tr(currentLang, 'admModalRejectPh')}
                className={`input-glass py-2 h-auto text-xs ${
                  rejectError ? 'border-[#E11D48] ring-2 ring-[#FDA4AF]' : ''
                }`}
              />
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleDecision('ditolak')}
                className="button-danger-gloss text-xs h-9 px-4"
              >
                {tr(currentLang, 'admModalRejectBtn')}
              </button>
              <button
                type="button"
                onClick={() => handleDecision('terverifikasi')}
                className="button-primary text-xs h-9 px-5"
              >
                {tr(currentLang, 'admModalApproveBtn')}
              </button>
            </div>
          </div>
        )}
      </WorkspaceModal>
    </div>
  );
}