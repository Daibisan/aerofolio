import { useState, type FormEvent } from 'react';
import type { TrainingItem } from '../../types/aerofolio';
import { useApp } from '../../context/AppContext';
import { tr } from '../../i18n/dictionary';
import { WorkspaceModal } from '../common/WorkspaceModal';

export function StudentTrainingsPage() {
  const { currentLang, trainings, setTrainings, openDocPreview, showToast } =
    useApp();

  const [modalOpen, setModalOpen] = useState(false);
  const [editIdx, setEditIdx] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [organizer, setOrganizer] = useState('');
  const [startDate, setStartDate] = useState('2026-09-20');
  const [endDate, setEndDate] = useState('');
  const [certFile, setCertFile] = useState('Sertifikat_Pelatihan.pdf');

  const openModal = (idx: number | null) => {
    setEditIdx(idx);
    if (idx !== null && trainings[idx]) {
      const item = trainings[idx];
      setTitle(item.title);
      setOrganizer(item.organizer);
      setStartDate(item.startDate || '2026-09-20');
      setEndDate(item.endDate || '');
      setCertFile(item.certFile);
    } else {
      setTitle('');
      setOrganizer('');
      setStartDate('2026-09-20');
      setEndDate('');
      setCertFile('Sertifikat_Pelatihan_Baru.pdf');
    }
    setModalOpen(true);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    const formattedDate = endDate ? `${startDate} – ${endDate}` : startDate;

    const payload: TrainingItem = {
      id:
        editIdx !== null && trainings[editIdx]?.id
          ? trainings[editIdx].id
          : `TRN-${Date.now()}`,
      title: title.trim(),
      organizer: organizer.trim(),
      startDate,
      endDate,
      date: formattedDate,
      certFile,
    };

    if (editIdx !== null) {
      setTrainings((prev) =>
        prev.map((item, idx) => (idx === editIdx ? payload : item))
      );
    } else {
      setTrainings((prev) => [payload, ...prev]);
    }

    setModalOpen(false);
    showToast(
      currentLang === 'id'
        ? 'Data pelatihan & seminar berhasil disimpan.'
        : 'Training & seminar saved.'
    );
  };

  return (
    <div className="space-y-6 window-glide">
      <div className="card-aero-glass p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0B253A]">
            {tr(currentLang, 'trnPageTitle')}
          </h1>
          <p className="text-xs sm:text-sm text-[#3E5C76] mt-0.5">
            {tr(currentLang, 'trnPageSub')}
          </p>
        </div>
        <button
          type="button"
          onClick={() => openModal(null)}
          className="button-primary text-xs sm:text-sm shrink-0"
        >
          {tr(currentLang, 'addTrnBtn')}
        </button>
      </div>

      <div className="space-y-4">
        {trainings.map((trn, idx) => (
          <article
            key={trn.id || idx}
            className="card-aero-glass p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <h2 className="text-base font-bold text-[#0B253A]">{trn.title}</h2>
              <p className="text-xs text-[#3E5C76]">
                {trn.organizer} • <strong>{trn.date}</strong>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => openDocPreview(trn.title, [trn.certFile])}
                className="button-glass-tactile text-xs h-8 px-3"
              >
                📜 {tr(currentLang, 'viewCert')}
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

      <WorkspaceModal
        isOpen={modalOpen}
        title={
          editIdx !== null
            ? tr(currentLang, 'trnModalEditTitle')
            : tr(currentLang, 'trnModalAddTitle')
        }
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#0B253A] mb-1">
              {tr(currentLang, 'trnFormName')}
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
              {tr(currentLang, 'trnFormOrg')}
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0B253A] mb-1">
                {tr(currentLang, 'trnStartDate')}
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
                {tr(currentLang, 'trnEndDate')}{' '}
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
              {tr(currentLang, 'trnFormCert')}
            </label>
            <input
              type="file"
              accept=".png,.jpg,.jpeg,.pdf"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) setCertFile(file.name);
              }}
              className="text-xs text-[#23415A]"
            />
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
              {tr(currentLang, 'trnSaveBtn')}
            </button>
          </div>
        </form>
      </WorkspaceModal>
    </div>
  );
}