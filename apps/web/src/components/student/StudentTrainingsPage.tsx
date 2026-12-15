import { useState, type FormEvent } from 'react';
import type { TrainingItem } from '../../types/aerofolio';
import { useApp } from '../../context/AppContext';
import { tr } from '../../i18n/dictionary';
import { WorkspaceModal } from '../common/WorkspaceModal';

type TrainingWithDates = TrainingItem & {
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

function formatTrainingRange(
  item: TrainingWithDates,
  lang: 'id' | 'en'
): string {
  if (!item.startDate) return item.date || '';
  const startStr = formatSingleDate(item.startDate, lang);
  if (item.endDate && item.endDate !== item.startDate) {
    return `${startStr} – ${formatSingleDate(item.endDate, lang)}`;
  }
  return startStr;
}

export function StudentTrainingsPage() {
  const { currentLang, trainings, setTrainings, openDocPreview, showToast } =
    useApp();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [organizer, setOrganizer] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [certFile, setCertFile] = useState('Sertifikat_Keikutsertaan.pdf');

  const openModal = (item?: TrainingWithDates) => {
    if (item) {
      setEditingId(item.id ?? null);
      setTitle(item.title);
      setOrganizer(item.organizer);
      setStartDate(item.startDate || '');
      setEndDate(item.endDate || '');
      setCertFile(item.certFile || 'Sertifikat_Keikutsertaan.pdf');
    } else {
      setEditingId(null);
      setTitle('');
      setOrganizer('');
      setStartDate('');
      setEndDate('');
      setCertFile('Sertifikat_Keikutsertaan.pdf');
    }
    setModalOpen(true);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    const cleanEnd = endDate && endDate >= startDate ? endDate : '';
    const date = formatTrainingRange(
      {
        id: editingId || '',
        title,
        organizer,
        startDate,
        endDate: cleanEnd,
        date: '',
        certFile,
      },
      currentLang
    );

    if (editingId) {
      setTrainings((prev) =>
        prev.map((t) =>
          t.id === editingId
            ? ({
                ...t,
                title: title.trim(),
                organizer: organizer.trim(),
                startDate,
                endDate: cleanEnd,
                date,
                certFile,
              } as TrainingWithDates)
            : t
        )
      );
    } else {
      const newTrn: TrainingWithDates = {
        id: `TRN-${Date.now()}`,
        title: title.trim(),
        organizer: organizer.trim(),
        startDate,
        endDate: cleanEnd,
        date,
        certFile,
      };
      setTrainings((prev) => [newTrn, ...prev]);
    }

    setModalOpen(false);
    showToast(
      currentLang === 'id'
        ? 'Riwayat pelatihan & seminar berhasil disimpan.'
        : 'Training & seminar record saved.'
    );
  };

  return (
    <div className="space-y-6">
      <section className="card-aero-main p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 window-glide">
        <div>
          <h1 className="text-2xl font-semibold text-[#0B253A]">
            {tr(currentLang, 'trnPageTitle')}
          </h1>
          <p className="text-sm text-[#24435C]">
            {tr(currentLang, 'trnPageSub')}
          </p>
        </div>
        <button
          type="button"
          onClick={() => openModal()}
          className="button-primary shrink-0"
        >
          {tr(currentLang, 'addTrnBtn')}
        </button>
      </section>

      <section className="space-y-4">
        {trainings.map((t) => (
          <article
            key={t.id}
            className="card-aero-sub card-aero-hover p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <span className="badge-aqua text-xs">
                📅 {formatTrainingRange(t as TrainingWithDates, currentLang)}
              </span>
              <h3 className="text-base sm:text-lg font-semibold text-[#0B253A]">
                {t.title}
              </h3>
              <p className="text-sm text-[#3E5C76]">
                {tr(currentLang, 'achOrganizer')}:{' '}
                <strong className="text-[#0B253A]">{t.organizer}</strong>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => openDocPreview(t.title, [t.certFile])}
                className="button-glass-tactile whitespace-nowrap shrink-0 text-xs h-9 px-3.5"
              >
                📄 {tr(currentLang, 'viewCert')}
              </button>
              <button
                type="button"
                onClick={() => openModal(t as TrainingWithDates)}
                className="button-glass-tactile whitespace-nowrap shrink-0 text-xs h-9 px-3"
              >
                ✏️ {tr(currentLang, 'edit')}
              </button>
            </div>
          </article>
        ))}
      </section>

      <WorkspaceModal
        isOpen={modalOpen}
        title={
          editingId
            ? tr(currentLang, 'trnModalEditTitle')
            : tr(currentLang, 'trnModalAddTitle')
        }
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#0B253A] mb-1">
              {tr(currentLang, 'trnFormName')}{' '}
              <span className="text-[#BE123C]">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={tr(currentLang, 'trnFormNamePh')}
              className="input-glass"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0B253A] mb-1">
              {tr(currentLang, 'trnFormOrg')}{' '}
              <span className="text-[#BE123C]">*</span>
            </label>
            <input
              type="text"
              required
              value={organizer}
              onChange={(e) => setOrganizer(e.target.value)}
              placeholder={tr(currentLang, 'trnFormOrgPh')}
              className="input-glass"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#0B253A]">
              {tr(currentLang, 'trnFormDate')}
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
              {tr(currentLang, 'trnFormCert')}{' '}
              <span className="text-[#BE123C]">*</span>
            </label>
            <input
              type="file"
              required={!editingId}
              accept=".png,.jpg,.jpeg,.pdf"
              onChange={(e) => {
                const picked = e.target.files?.[0]?.name;
                if (picked) setCertFile(picked);
              }}
              className="input-glass pt-2 text-xs"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="button-glass-tactile text-xs"
            >
              {tr(currentLang, 'cancel')}
            </button>
            <button type="submit" className="button-primary text-xs h-10 px-5">
              {tr(currentLang, 'trnSaveBtn')}
            </button>
          </div>
        </form>
      </WorkspaceModal>
    </div>
  );
}