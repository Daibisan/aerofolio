import { useState, type FormEvent } from 'react';
import type { CommunityServiceItem } from '../../types/aerofolio';
import { useApp } from '../../context/AppContext';
import { tr } from '../../i18n/dictionary';
import { WorkspaceModal } from '../common/WorkspaceModal';

type CommunityWithDates = CommunityServiceItem & {
  startDate?: string;
  endDate?: string;
};

function formatSingleDate(isoDate: string, lang: 'id' | 'en'): string {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate || '';
  const [year, month, day] = isoDate.split('-').map(Number);
  const monthsId = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember',
  ];
  const monthsEn = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];
  if (lang === 'en') {
    return `${monthsEn[month - 1]} ${day}, ${year}`;
  }
  return `${String(day).padStart(2, '0')} ${monthsId[month - 1]} ${year}`;
}

function formatCommunityRange(
  item: CommunityWithDates,
  lang: 'id' | 'en'
): string {
  if (!item.startDate) return item.date || '';
  const startStr = formatSingleDate(item.startDate, lang);
  if (item.endDate && item.endDate !== item.startDate) {
    return `${startStr} – ${formatSingleDate(item.endDate, lang)}`;
  }
  return startStr;
}

export function StudentCommunityPage() {
  const {
    currentLang,
    communityServices,
    setCommunityServices,
    openDocPreview,
    showToast,
  } = useApp();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [files, setFiles] = useState<string[]>([
    'Dokumentasi_Pengabdian_2026.jpg',
  ]);

  const openModal = (item?: CommunityWithDates) => {
    if (item) {
      setEditingId(item.id ?? null);
      setTitle(item.title);
      setStartDate(item.startDate || '');
      setEndDate(item.endDate || '');
      setFiles(
        item.files.length ? item.files : ['Dokumentasi_Pengabdian_2026.jpg']
      );
    } else {
      setEditingId(null);
      setTitle('');
      setStartDate('');
      setEndDate('');
      setFiles(['Dokumentasi_Pengabdian_2026.jpg']);
    }
    setModalOpen(true);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    const cleanEnd = endDate && endDate >= startDate ? endDate : '';
    const date = formatCommunityRange(
      {
        id: editingId || '',
        title,
        startDate,
        endDate: cleanEnd,
        date: '',
        files,
      },
      currentLang
    );

    if (editingId) {
      setCommunityServices((prev) =>
        prev.map((c) =>
          c.id === editingId
            ? ({
                ...c,
                title: title.trim(),
                startDate,
                endDate: cleanEnd,
                date,
                files,
              } as CommunityWithDates)
            : c
        )
      );
    } else {
      const newItem: CommunityWithDates = {
        id: `COM-${Date.now()}`,
        title: title.trim(),
        startDate,
        endDate: cleanEnd,
        date,
        files,
      };
      setCommunityServices((prev) => [newItem, ...prev]);
    }

    setModalOpen(false);
    showToast(
      currentLang === 'id'
        ? 'Data pengabdian masyarakat berhasil disimpan.'
        : 'Community service record saved.'
    );
  };

  return (
    <div className="space-y-6">
      <section className="card-aero-main p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 window-glide">
        <div>
          <h1 className="text-2xl font-semibold text-[#0B253A]">
            {tr(currentLang, 'commPageTitle')}
          </h1>
          <p className="text-sm text-[#24435C]">
            {tr(currentLang, 'commPageSub')}
          </p>
        </div>
        <button
          type="button"
          onClick={() => openModal()}
          className="button-secondary shrink-0"
        >
          {tr(currentLang, 'addCommBtn')}
        </button>
      </section>

      <section className="space-y-4">
        {communityServices.length === 0 ? (
          <div className="card-aero-sub p-8 text-center text-sm text-[#3E5C76]">
            {tr(currentLang, 'commEmpty')}
          </div>
        ) : (
          communityServices.map((c) => (
            <article
              key={c.id}
              className="card-aero-sub card-aero-hover p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <span className="badge-aqua text-xs">
                  📅 {formatCommunityRange(c as CommunityWithDates, currentLang)}
                </span>
                <h3 className="text-base sm:text-lg font-semibold text-[#0B253A]">
                  {c.title}
                </h3>
                <p className="text-xs text-[#3E5C76]">
                  📎 {c.files.join(', ')}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openDocPreview(c.title, c.files)}
                  className="button-glass-tactile whitespace-nowrap shrink-0 text-xs h-9 px-3.5"
                >
                  🖼️ {tr(currentLang, 'viewDoc', c.files.length)}
                </button>
                <button
                  type="button"
                  onClick={() => openModal(c as CommunityWithDates)}
                  className="button-glass-tactile whitespace-nowrap shrink-0 text-xs h-9 px-3"
                >
                  ✏️ {tr(currentLang, 'edit')}
                </button>
              </div>
            </article>
          ))
        )}
      </section>

      <WorkspaceModal
        isOpen={modalOpen}
        title={
          editingId
            ? tr(currentLang, 'commModalEditTitle')
            : tr(currentLang, 'commModalAddTitle')
        }
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#0B253A] mb-1">
              {tr(currentLang, 'commFormName')}{' '}
              <span className="text-[#BE123C]">*</span>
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

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#0B253A]">
              {tr(currentLang, 'commFormDate')}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-[#3E5C76] mb-1">
                  {currentLang === 'id' ? 'Tanggal Mulai' : 'Start Date'}{' '}
                  <span className="text-[#BE123C]">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => {
                    const nextStart = e.target.value;
                    setStartDate(nextStart);
                    if (endDate && endDate < nextStart) {
                      setEndDate('');
                    }
                  }}
                  className="input-glass text-sm"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#3E5C76] mb-1">
                  {currentLang === 'id' ? 'Tanggal Selesai' : 'End Date'}{' '}
                  <span className="text-[#3E5C76] font-normal">
                    {tr(currentLang, 'optionalLabel')}
                  </span>
                </label>
                <input
                  type="date"
                  value={endDate}
                  min={startDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="input-glass text-sm"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0B253A] mb-1">
              {tr(currentLang, 'commFormFiles')}{' '}
              <span className="text-[#BE123C]">*</span>
            </label>
            <input
              type="file"
              multiple
              required={!editingId}
              accept=".png,.jpg,.jpeg,.pdf"
              onChange={(e) => {
                const picked = Array.from(e.target.files || []).map(
                  (f) => f.name
                );
                if (picked.length) setFiles(picked);
              }}
              className="input-glass pt-2 text-xs"
            />
            <p className="text-[11px] text-[#3E5C76] mt-1">
              {tr(currentLang, 'commFormFilesHint')}
            </p>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="button-glass-tactile text-xs"
            >
              {tr(currentLang, 'cancel')}
            </button>
            <button type="submit" className="button-secondary text-xs h-10 px-5">
              {tr(currentLang, 'commSaveBtn')}
            </button>
          </div>
        </form>
      </WorkspaceModal>
    </div>
  );
}