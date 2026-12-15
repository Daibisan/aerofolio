import { useState, type FormEvent } from 'react';
import type { CommunityServiceItem, Language } from '../../types/aerofolio';
import { useApp } from '../../context/AppContext';
import { tr } from '../../i18n/dictionary';
import { studentApi, ApiError } from '../../services/api';
import { WorkspaceModal } from '../common/WorkspaceModal';

const ITEMS_PER_PAGE = 4;

const MONTHS_ID = [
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

const MONTHS_EN = [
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

function formatDateSingle(isoDate: string, lang: Language): string {
  const m = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return isoDate;
  const year = m[1];
  const monthIdx = Number(m[2]) - 1;
  const day = String(Number(m[3]));
  const monthName =
    (lang === 'id' ? MONTHS_ID[monthIdx] : MONTHS_EN[monthIdx]) || m[2];
  return `${day} ${monthName} ${year}`;
}

function formatDateRangeString(
  startDate: string,
  endDate: string,
  lang: Language
): string {
  const startFormatted = formatDateSingle(startDate, lang);
  if (endDate && endDate !== startDate) {
    return `${startFormatted} - ${formatDateSingle(endDate, lang)}`;
  }
  return startFormatted;
}

function parseDateTokenToIso(token: string): string {
  const trimmed = token.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;

  const parts = trimmed.split(/\s+/);
  if (parts.length === 3) {
    const day = parts[0].padStart(2, '0');
    const monthToken = parts[1].toLowerCase();
    const year = parts[2];
    let monthIdx = MONTHS_ID.findIndex((m) => m.toLowerCase() === monthToken);
    if (monthIdx === -1) {
      monthIdx = MONTHS_EN.findIndex((m) => m.toLowerCase() === monthToken);
    }
    if (monthIdx !== -1 && /^\d{4}$/.test(year)) {
      return `${year}-${String(monthIdx + 1).padStart(2, '0')}-${day}`;
    }
  }
  return '';
}

function parseEventDateRange(raw: string) {
  const value = String(raw || '').trim();
  const segments = value.split(/\s+[-–]\s+/);
  const startDate = segments[0] ? parseDateTokenToIso(segments[0]) : '';
  const endDate = segments[1] ? parseDateTokenToIso(segments[1]) : '';
  return { startDate, endDate };
}

export function StudentCommunityPage() {
  const {
    currentLang,
    communityServices,
    refreshStudentData,
    openDocPreview,
    showToast,
  } = useApp();

  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [desc, setDesc] = useState('');
  const [existingFiles, setExistingFiles] = useState<string[]>([]);
  const [removedFiles, setRemovedFiles] = useState<string[]>([]);
  const [evidenceFiles, setEvidenceFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const totalPages = Math.max(
    1,
    Math.ceil(communityServices.length / ITEMS_PER_PAGE)
  );
  const safePage = Math.min(currentPage, totalPages);
  const pageItems = communityServices.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const keptExisting = existingFiles.filter((url) => !removedFiles.includes(url));
  const totalFilesCount = keptExisting.length + evidenceFiles.length;

  const openModal = (item?: CommunityServiceItem) => {
    if (item) {
      const parsed = parseEventDateRange(item.eventDate || item.date);
      setEditingId(item.id ?? null);
      setTitle(item.title);
      setStartDate(parsed.startDate);
      setEndDate(parsed.endDate);
      setDesc(item.desc || '');
      setExistingFiles(item.files || []);
      setRemovedFiles([]);
      setEvidenceFiles([]);
    } else {
      setEditingId(null);
      setTitle('');
      setStartDate('');
      setEndDate('');
      setDesc('');
      setExistingFiles([]);
      setRemovedFiles([]);
      setEvidenceFiles([]);
    }
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();

    if (totalFilesCount === 0) {
      showToast(
        currentLang === 'id'
          ? 'Minimal 1 file bukti dokumentasi/sertifikat wajib diunggah.'
          : 'At least 1 documentation/certificate evidence file is required.'
      );
      return;
    }

    if (totalFilesCount > 5) {
      showToast(
        currentLang === 'id'
          ? 'Maksimal 5 file bukti yang dapat dilampirkan.'
          : 'Maximum 5 evidence files allowed.'
      );
      return;
    }

    const combinedEventDate = formatDateRangeString(
      startDate,
      endDate,
      currentLang
    );

    const fd = new FormData();
    fd.append('title', title.trim());
    fd.append('event_date', combinedEventDate);
    if (desc.trim() || editingId) {
      fd.append('description', desc.trim());
    }

    evidenceFiles.forEach((file) => {
      fd.append('evidence', file);
    });

    if (editingId && removedFiles.length > 0) {
      fd.append('remove_evidence_urls', JSON.stringify(removedFiles));
    }

    try {
      setSubmitting(true);
      if (editingId) {
        await studentApi.updateCommunityService(editingId, fd);
      } else {
        await studentApi.createCommunityService(fd);
      }
      await refreshStudentData();
      setModalOpen(false);
      showToast(
        currentLang === 'id'
          ? 'Data pengabdian masyarakat berhasil disimpan.'
          : 'Community service record saved.'
      );
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Gagal menyimpan pengabdian.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id?: string) => {
    if (!id) return;
    try {
      await studentApi.deleteCommunityService(id);
      await refreshStudentData();
      showToast(
        currentLang === 'id'
          ? 'Data pengabdian dihapus.'
          : 'Community service deleted.'
      );
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Gagal menghapus pengabdian.'
      );
    }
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
          pageItems.map((c) => (
            <article
              key={c.id}
              className="card-aero-sub card-aero-hover p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <span className="badge-aqua text-xs">
                  📅 {c.eventDate || c.date}
                </span>
                <h3 className="text-base sm:text-lg font-semibold text-[#0B253A]">
                  {c.title}
                </h3>
                {c.desc && (
                  <p className="text-sm text-[#3E5C76] leading-relaxed">
                    {c.desc}
                  </p>
                )}
                {c.files.length > 0 && (
                  <p className="text-xs text-[#3E5C76]">
                    📎 {c.files.map((f) => f.split('/').pop()).join(', ')}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {c.files.length > 0 && (
                  <button
                    type="button"
                    onClick={() => openDocPreview(c.title, c.files)}
                    className="button-glass-tactile whitespace-nowrap shrink-0 text-xs h-9 px-3.5"
                  >
                    🖼️ {tr(currentLang, 'viewDoc', c.files.length)}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => openModal(c)}
                  className="button-glass-tactile whitespace-nowrap shrink-0 text-xs h-9 px-3"
                >
                  ✏️ {tr(currentLang, 'edit')}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(c.id)}
                  className="button-glass-tactile text-xs h-9 px-2.5 text-[#BE123C] border-[#FDA4AF]"
                >
                  🗑️
                </button>
              </div>
            </article>
          ))
        )}
      </section>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={safePage === 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="page-btn"
          >
            {tr(currentLang, 'prev')}
          </button>
          <span className="px-3 text-xs font-semibold text-[#0B253A]">
            {tr(currentLang, 'pageOf', safePage, totalPages)}
          </span>
          <button
            type="button"
            disabled={safePage === totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            className="page-btn"
          >
            {tr(currentLang, 'next')}
          </button>
        </div>
      )}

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

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#0B253A]">
              {currentLang === 'id' ? 'Tanggal Pelaksanaan' : 'Event Date'}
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
                    if (endDate && nextStart && endDate < nextStart) {
                      setEndDate('');
                    }
                  }}
                  className="input-glass"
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
                  min={startDate || undefined}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="input-glass"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0B253A] mb-1">
              {currentLang === 'id'
                ? 'Deskripsi Kegiatan'
                : 'Activity Description'}{' '}
              <span className="text-[#3E5C76] font-normal">
                {tr(currentLang, 'optionalLabel')}
              </span>
            </label>
            <textarea
              rows={3}
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder={
                currentLang === 'id'
                  ? 'Jelaskan peran dan dampak kegiatan pengabdian...'
                  : 'Describe your role and the impact of the community service...'
              }
              className="input-glass h-auto py-2.5"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0B253A] mb-1">
              {tr(currentLang, 'commFormFiles')}{' '}
              <span className="text-[#BE123C]">*</span>
            </label>

            {editingId && keptExisting.length > 0 && (
              <div className="space-y-1 mb-2">
                <p className="text-[11px] font-medium text-[#3E5C76]">
                  {currentLang === 'id'
                    ? 'File tersimpan saat ini:'
                    : 'Currently saved files:'}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {keptExisting.map((url) => (
                    <span
                      key={url}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-[#B8DFF2] text-[11px] font-medium text-[#0B253A]"
                    >
                      📄 {url.split('/').pop()}
                      <button
                        type="button"
                        onClick={() =>
                          setRemovedFiles((prev) => [...prev, url])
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
                  setEvidenceFiles((prev) => [...prev, ...picked]);
                }
                e.target.value = '';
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
                          prev.filter((_, i) => i !== idx)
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
              className="button-secondary text-xs h-10 px-5"
            >
              {submitting
                ? currentLang === 'id'
                  ? 'Menyimpan...'
                  : 'Saving...'
                : tr(currentLang, 'commSaveBtn')}
            </button>
          </div>
        </form>
      </WorkspaceModal>
    </div>
  );
}