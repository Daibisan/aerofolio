import { useState, type FormEvent } from 'react';
import type { TrainingItem } from '../../types/aerofolio';
import { useApp } from '../../context/AppContext';
import { tr } from '../../i18n/dictionary';
import { studentApi, ApiError } from '../../services/api';
import { WorkspaceModal } from '../common/WorkspaceModal';

export function StudentTrainingsPage() {
  const {
    currentLang,
    trainings,
    refreshStudentData,
    openDocPreview,
    showToast,
  } = useApp();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [organizer, setOrganizer] = useState('');
  const [year, setYear] = useState('2026');
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const openModal = (item?: TrainingItem) => {
    if (item) {
      setEditingId(item.id ?? null);
      setTitle(item.title);
      setOrganizer(item.organizer);
      const matchYear = item.date.match(/\b(19|20)\d{2}\b/)?.[0] || '2026';
      setYear(matchYear);
      setEvidenceFile(null);
    } else {
      setEditingId(null);
      setTitle('');
      setOrganizer('');
      setYear('2026');
      setEvidenceFile(null);
    }
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('title', title.trim());
    fd.append('organizer', organizer.trim());
    fd.append('year', year);
    if (evidenceFile) fd.append('evidence', evidenceFile);

    try {
      setSubmitting(true);
      if (editingId) {
        await studentApi.updateTraining(editingId, fd);
      } else {
        await studentApi.createTraining(fd);
      }
      await refreshStudentData();
      setModalOpen(false);
      showToast(
        currentLang === 'id'
          ? 'Riwayat pelatihan & seminar berhasil disimpan.'
          : 'Training & seminar record saved.'
      );
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Gagal menyimpan pelatihan.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id?: string) => {
    if (!id) return;
    try {
      await studentApi.deleteTraining(id);
      await refreshStudentData();
      showToast(
        currentLang === 'id' ? 'Data pelatihan dihapus.' : 'Training deleted.'
      );
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Gagal menghapus pelatihan.'
      );
    }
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
              <span className="badge-aqua text-xs">📅 {t.date}</span>
              <h3 className="text-base sm:text-lg font-semibold text-[#0B253A]">
                {t.title}
              </h3>
              <p className="text-sm text-[#3E5C76]">
                {tr(currentLang, 'achOrganizer')}:{' '}
                <strong className="text-[#0B253A]">{t.organizer}</strong>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {t.certFile && (
                <button
                  type="button"
                  onClick={() => openDocPreview(t.title, [t.certFile])}
                  className="button-glass-tactile whitespace-nowrap shrink-0 text-xs h-9 px-3.5"
                >
                  📄 {tr(currentLang, 'viewCert')}
                </button>
              )}
              <button
                type="button"
                onClick={() => openModal(t)}
                className="button-glass-tactile whitespace-nowrap shrink-0 text-xs h-9 px-3"
              >
                ✏️ {tr(currentLang, 'edit')}
              </button>
              <button
                type="button"
                onClick={() => handleDelete(t.id)}
                className="button-glass-tactile text-xs h-9 px-2.5 text-[#BE123C] border-[#FDA4AF]"
              >
                🗑️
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

          <div>
            <label className="block text-xs font-semibold text-[#0B253A] mb-1">
              {tr(currentLang, 'achFormYear')}{' '}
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

          <div>
            <label className="block text-xs font-semibold text-[#0B253A] mb-1">
              {tr(currentLang, 'trnFormCert')}{' '}
              <span className="text-[#3E5C76] font-normal">
                {tr(currentLang, 'optionalLabel')}
              </span>
            </label>
            <input
              type="file"
              accept=".png,.jpg,.jpeg,.pdf"
              onChange={(e) => setEvidenceFile(e.target.files?.[0] || null)}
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
            <button
              type="submit"
              disabled={submitting}
              className="button-primary text-xs h-10 px-5"
            >
              {submitting
                ? currentLang === 'id'
                  ? 'Menyimpan...'
                  : 'Saving...'
                : tr(currentLang, 'trnSaveBtn')}
            </button>
          </div>
        </form>
      </WorkspaceModal>
    </div>
  );
}