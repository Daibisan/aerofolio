import { useState, useMemo, type FormEvent } from 'react';
import type { Achievement, AchievementCategory } from '../../types/aerofolio';
import { useApp } from '../../context/AppContext';
import {
  tr,
  formatCategoryLabel,
  formatLevelLabel,
} from '../../i18n/dictionary';
import {
  ACHIEVEMENT_CATEGORIES,
  ACHIEVEMENT_LEVELS,
} from '../../data/seedData';
import { StatusBadge } from '../common/StatusBadge';
import { WorkspaceModal } from '../common/WorkspaceModal';

export function StudentAchievementsPage() {
  const {
    currentLang,
    studentProfile,
    achievements,
    setAchievements,
    openDocPreview,
    showToast,
  } = useApp();

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<AchievementCategory>('Akademik');
  const [level, setLevel] = useState('Nasional');
  const [organizer, setOrganizer] = useState('');
  const [year, setYear] = useState('2026');
  const [rank, setRank] = useState('');
  const [files, setFiles] = useState<string[]>(['Sertifikat_Prestasi.pdf']);

  const myAchievements = useMemo(() => {
    const q = search.toLowerCase().trim();
    return achievements.filter((a) => {
      const isMine =
        a.nim === studentProfile.nim || a.nim === '11220930000014';
      const matchSearch =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.organizer.toLowerCase().includes(q);
      const matchCat = catFilter === 'all' || a.category === catFilter;
      const matchStatus = statusFilter === 'all' || a.status === statusFilter;
      return isMine && matchSearch && matchCat && matchStatus;
    });
  }, [achievements, studentProfile.nim, search, catFilter, statusFilter]);

  const openAddModal = () => {
    setEditingId(null);
    setTitle('');
    setCategory('Akademik');
    setLevel('Nasional');
    setOrganizer('');
    setYear('2026');
    setRank('');
    setFiles(['Sertifikat_Prestasi_Baru.pdf']);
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
    setFiles(ach.files.length ? ach.files : ['Revisi_Sertifikat.pdf']);
    setModalOpen(true);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (editingId) {
      setAchievements((prev) =>
        prev.map((a) =>
          a.id === editingId
            ? {
                ...a,
                title: title.trim(),
                category,
                level,
                organizer: organizer.trim(),
                year,
                rank: rank.trim(),
                status: 'menunggu',
                rejectionReason: '',
                files,
              }
            : a
        )
      );
      showToast(
        currentLang === 'id'
          ? 'Revisi prestasi berhasil diajukan ulang untuk verifikasi.'
          : 'Revised achievement resubmitted for verification.'
      );
    } else {
      const newAch: Achievement = {
        id: `ACH-${Date.now()}`,
        studentName: studentProfile.name,
        nim: studentProfile.nim,
        prodi: studentProfile.prodi,
        title: title.trim(),
        category,
        level,
        organizer: organizer.trim(),
        year,
        rank: rank.trim(),
        status: 'menunggu',
        rejectionReason: '',
        files,
      };
      setAchievements((prev) => [newAch, ...prev]);
      showToast(
        currentLang === 'id'
          ? 'Prestasi baru ditambahkan ke antrean verifikasi.'
          : 'New achievement submitted for verification.'
      );
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6 window-glide">
      <div className="card-aero-glass p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0B253A]">
            {tr(currentLang, 'achPageTitle')}
          </h1>
          <p className="text-xs sm:text-sm text-[#3E5C76] mt-0.5">
            {tr(currentLang, 'achPageSub')}
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="button-primary text-xs sm:text-sm shrink-0"
        >
          {tr(currentLang, 'addAchBtn')}
        </button>
      </div>

      <div className="card-aero-glass p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={tr(currentLang, 'achSearchPlaceholder')}
            className="input-glass text-xs sm:text-sm"
          />
        </div>
        <div className="md:col-span-3">
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="input-glass text-xs sm:text-sm py-0"
          >
            <option value="all">{tr(currentLang, 'allCategories')}</option>
            {ACHIEVEMENT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {formatCategoryLabel(c, currentLang)}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-glass text-xs sm:text-sm py-0"
          >
            <option value="all">{tr(currentLang, 'allStatuses')}</option>
            <option value="terverifikasi">
              {tr(currentLang, 'statusVerified')}
            </option>
            <option value="menunggu">{tr(currentLang, 'statusPending')}</option>
            <option value="ditolak">{tr(currentLang, 'statusRejected')}</option>
          </select>
        </div>
      </div>

      <div className="space-y-4">
        {myAchievements.length === 0 ? (
          <div className="card-aero-glass p-8 text-center text-sm text-[#3E5C76]">
            {tr(currentLang, 'achEmpty')}
          </div>
        ) : (
          myAchievements.map((ach) => (
            <article
              key={ach.id}
              className="card-aero-glass p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={ach.status} />
                  <span className="text-xs font-semibold text-[#005EA8]">
                    {formatCategoryLabel(ach.category, currentLang)} •{' '}
                    {tr(currentLang, 'achLevelPrefix')}{' '}
                    {formatLevelLabel(ach.level, currentLang)}
                  </span>
                </div>
                <h2 className="text-base font-bold text-[#0B253A]">
                  {ach.title}
                </h2>
                <p className="text-xs text-[#3E5C76]">
                  {tr(currentLang, 'achOrganizer')}:{' '}
                  <strong>{ach.organizer}</strong> • {ach.year} •{' '}
                  {tr(currentLang, 'achRank')}: <strong>{ach.rank}</strong>
                </p>

                {ach.status === 'ditolak' && ach.rejectionReason && (
                  <div className="p-3 rounded-xl bg-[#FFE4E6] border border-[#FDA4AF] text-xs text-[#881337] mt-2">
                    <strong>{tr(currentLang, 'achRejectNoteTitle')}</strong>{' '}
                    {ach.rejectionReason}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openDocPreview(ach.title, ach.files)}
                  className="button-glass-tactile text-xs h-8 px-3"
                >
                  📎 {tr(currentLang, 'viewEvidence', ach.files.length)}
                </button>
                {ach.status === 'ditolak' && (
                  <button
                    type="button"
                    onClick={() => openEditModal(ach)}
                    className="button-primary text-xs h-8 px-3.5"
                  >
                    ✏️ {tr(currentLang, 'achResubmitBtn')}
                  </button>
                )}
              </div>
            </article>
          ))
        )}
      </div>

      <WorkspaceModal
        isOpen={modalOpen}
        title={
          editingId
            ? tr(currentLang, 'achModalEditTitle')
            : tr(currentLang, 'achModalAddTitle')
        }
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#0B253A] mb-1">
              {tr(currentLang, 'achFormName')}
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={tr(currentLang, 'achFormNamePh')}
              className="input-glass"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0B253A] mb-1">
                {tr(currentLang, 'achFormCategory')}
              </label>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as AchievementCategory)
                }
                className="input-glass py-0"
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
                {tr(currentLang, 'achFormLevel')}
              </label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="input-glass py-0"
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
                {tr(currentLang, 'achFormOrg')}
              </label>
              <input
                type="text"
                required
                value={organizer}
                onChange={(e) => setOrganizer(e.target.value)}
                placeholder={tr(currentLang, 'achFormOrgPh')}
                className="input-glass"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B253A] mb-1">
                {tr(currentLang, 'achFormYear')}
              </label>
              <input
                type="text"
                required
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="input-glass"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0B253A] mb-1">
              {tr(currentLang, 'achFormRank')}
            </label>
            <input
              type="text"
              required
              value={rank}
              onChange={(e) => setRank(e.target.value)}
              placeholder={tr(currentLang, 'achFormRankPh')}
              className="input-glass"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0B253A] mb-1">
              {tr(currentLang, 'achFormFiles')}
            </label>
            <input
              type="file"
              multiple
              accept=".png,.jpg,.jpeg,.pdf"
              onChange={(e) => {
                const picked = Array.from(e.target.files || []).map(
                  (f) => f.name
                );
                if (picked.length) setFiles(picked);
              }}
              className="text-xs text-[#23415A]"
            />
            <p className="text-[11px] text-[#3E5C76] mt-1">
              {tr(currentLang, 'achFormFilesHint')}
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="button-glass-tactile text-xs h-9 px-4"
            >
              {tr(currentLang, 'cancel')}
            </button>
            <button type="submit" className="button-primary text-xs h-9 px-5">
              {tr(currentLang, 'achSaveBtn')}
            </button>
          </div>
        </form>
      </WorkspaceModal>
    </div>
  );
}