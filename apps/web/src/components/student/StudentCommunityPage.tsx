import { useState, type FormEvent } from 'react';
import type { CommunityServiceItem } from '../../types/aerofolio';
import { useApp } from '../../context/AppContext';
import { tr } from '../../i18n/dictionary';
import { WorkspaceModal } from '../common/WorkspaceModal';

export function StudentCommunityPage() {
  const {
    currentLang,
    communityServices,
    setCommunityServices,
    openDocPreview,
    showToast,
  } = useApp();

  const [modalOpen, setModalOpen] = useState(false);
  const [editIdx, setEditIdx] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState('2026-07-12');
  const [endDate, setEndDate] = useState('');
  const [files, setFiles] = useState<string[]>(['Dokumentasi_Pengabdian.jpg']);

  const openModal = (idx: number | null) => {
    setEditIdx(idx);
    if (idx !== null && communityServices[idx]) {
      const item = communityServices[idx];
      setTitle(item.title);
      setStartDate(item.startDate || '2026-07-12');
      setEndDate(item.endDate || '');
      setFiles(item.files);
    } else {
      setTitle('');
      setStartDate('2026-07-12');
      setEndDate('');
      setFiles(['Dokumentasi_Pengabdian_Baru.jpg']);
    }
    setModalOpen(true);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    const formattedDate = endDate ? `${startDate} – ${endDate}` : startDate;

    const payload: CommunityServiceItem = {
      id:
        editIdx !== null && communityServices[editIdx]?.id
          ? communityServices[editIdx].id
          : `COM-${Date.now()}`,
      title: title.trim(),
      startDate,
      endDate,
      date: formattedDate,
      files,
    };

    if (editIdx !== null) {
      setCommunityServices((prev) =>
        prev.map((item, idx) => (idx === editIdx ? payload : item))
      );
    } else {
      setCommunityServices((prev) => [payload, ...prev]);
    }

    setModalOpen(false);
    showToast(
      currentLang === 'id'
        ? 'Kegiatan pengabdian masyarakat berhasil disimpan.'
        : 'Community service record saved.'
    );
  };

  return (
    <div className="space-y-6 window-glide">
      <div className="card-aero-glass p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0B253A]">
            {tr(currentLang, 'commPageTitle')}
          </h1>
          <p className="text-xs sm:text-sm text-[#3E5C76] mt-0.5">
            {tr(currentLang, 'commPageSub')}
          </p>
        </div>
        <button
          type="button"
          onClick={() => openModal(null)}
          className="button-primary text-xs sm:text-sm shrink-0"
        >
          {tr(currentLang, 'addCommBtn')}
        </button>
      </div>

      {communityServices.length === 0 ? (
        <div className="card-aero-glass p-8 text-center text-sm text-[#3E5C76]">
          {tr(currentLang, 'commEmpty')}
        </div>
      ) : (
        <div className="space-y-4">
          {communityServices.map((com, idx) => (
            <article
              key={com.id || idx}
              className="card-aero-glass p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <h2 className="text-base font-bold text-[#0B253A]">
                  {com.title}
                </h2>
                <p className="text-xs text-[#3E5C76]">{com.date}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openDocPreview(com.title, com.files)}
                  className="button-glass-tactile text-xs h-8 px-3"
                >
                  📷 {tr(currentLang, 'viewDoc', com.files.length)}
                </button>
                <button
                  type="button"
                  onClick={() => openModal(idx)}
                  className="button-glass-tactile text-xs h-8 px-3"
                >
                  ✏️ {tr(currentLang, 'edit')}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <WorkspaceModal
        isOpen={modalOpen}
        title={
          editIdx !== null
            ? tr(currentLang, 'commModalEditTitle')
            : tr(currentLang, 'commModalAddTitle')
        }
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#0B253A] mb-1">
              {tr(currentLang, 'commFormName')}
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={tr(currentLang, 'commFormNamePh')}
              className="input-glass"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0B253A] mb-1">
                {tr(currentLang, 'commStartDate')}
              </label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="input-glass"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B253A] mb-1">
                {tr(currentLang, 'commEndDate')}{' '}
                <span className="text-[#3E5C76] font-normal">
                  {tr(currentLang, 'optionalLabel')}
                </span>
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="input-glass"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0B253A] mb-1">
              {tr(currentLang, 'commFormFiles')}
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
              {tr(currentLang, 'commFormFilesHint')}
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
              {tr(currentLang, 'commSaveBtn')}
            </button>
          </div>
        </form>
      </WorkspaceModal>
    </div>
  );
}