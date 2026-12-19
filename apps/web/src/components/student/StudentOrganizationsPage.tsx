import { useState, type FormEvent } from 'react';
import type { OrganizationItem } from '../../types/aerofolio';
import { useApp } from '../../context/AppContext';
import { tr } from '../../i18n/dictionary';
import { studentApi, ApiError } from '../../services/api';
import { WorkspaceModal } from '../common/WorkspaceModal';

const ITEMS_PER_PAGE = 4;

function getOrgYearRange(): string[] {
  const currentYear = new Date().getFullYear();
  const years: string[] = [];
  for (let y = currentYear + 1; y >= currentYear - 12; y--) {
    years.push(String(y));
  }
  return years;
}

function parseOrganizationPeriod(rawPeriod: string) {
  const raw = String(rawPeriod || '').trim();
  const isCurrent = /sekarang|present/i.test(raw);
  const matches = raw.match(/\b(19|20)\d{2}\b/g) || [];
  const startYear = matches[0] || '';
  const endYear = !isCurrent && matches[1] ? matches[1] : '';
  return { startYear, endYear, isCurrent };
}

export function StudentOrganizationsPage() {
  const {
    currentLang,
    organizations,
    refreshStudentData,
    openDocPreview,
    showToast,
  } = useApp();

  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [startYear, setStartYear] = useState('');
  const [endYear, setEndYear] = useState('');
  const [isCurrent, setIsCurrent] = useState(false);
  const [desc, setDesc] = useState('');
  const [existingFiles, setExistingFiles] = useState<string[]>([]);
  const [removedFiles, setRemovedFiles] = useState<string[]>([]);
  const [evidenceFiles, setEvidenceFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const totalPages = Math.max(
    1,
    Math.ceil(organizations.length / ITEMS_PER_PAGE)
  );
  const safePage = Math.min(currentPage, totalPages);
  const pageItems = organizations.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const years = getOrgYearRange();
  const filteredEndYears = years.filter(
    (y) => !startYear || Number(y) >= Number(startYear)
  );

  const keptExisting = existingFiles.filter((url) => !removedFiles.includes(url));
  const totalFilesCount = keptExisting.length + evidenceFiles.length;

  const openModal = (org?: OrganizationItem) => {
    if (org) {
      const parsed = parseOrganizationPeriod(org.period);
      const currentFiles = org.files?.length
        ? org.files
        : org.certFile
          ? [org.certFile]
          : [];
      setEditingId(org.id ?? null);
      setName(org.name);
      setRole(org.role);
      setStartYear(parsed.startYear);
      setEndYear(parsed.endYear);
      setIsCurrent(parsed.isCurrent);
      setDesc(org.desc);
      setExistingFiles(currentFiles);
      setRemovedFiles([]);
      setEvidenceFiles([]);
    } else {
      setEditingId(null);
      setName('');
      setRole('');
      setStartYear('');
      setEndYear('');
      setIsCurrent(false);
      setDesc('');
      setExistingFiles([]);
      setRemovedFiles([]);
      setEvidenceFiles([]);
    }
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();

    if (totalFilesCount > 5) {
      showToast(
        currentLang === 'id'
          ? 'Maksimal 5 file bukti yang dapat dilampirkan.'
          : 'Maximum 5 evidence files allowed.'
      );
      return;
    }

    const presentLabel = currentLang === 'id' ? 'Sekarang' : 'Present';
    const period = isCurrent
      ? `${startYear} - ${presentLabel}`
      : endYear && endYear !== startYear
        ? `${startYear} - ${endYear}`
        : startYear;

    const fd = new FormData();
    fd.append('organization_name', name.trim());
    fd.append('role', role.trim());
    fd.append('period', period);
    if (desc.trim()) fd.append('description', desc.trim());

    evidenceFiles.forEach((file) => {
      fd.append('evidence', file);
    });

    if (editingId && removedFiles.length > 0) {
      fd.append('remove_evidence_urls', JSON.stringify(removedFiles));
    }

    try {
      setSubmitting(true);
      if (editingId) {
        await studentApi.updateOrganization(editingId, fd);
      } else {
        await studentApi.createOrganization(fd);
      }
      await refreshStudentData();
      setModalOpen(false);
      showToast(
        currentLang === 'id'
          ? 'Pengalaman organisasi berhasil disimpan.'
          : 'Organization experience saved.'
      );
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Gagal menyimpan organisasi.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id?: string) => {
    if (!id) return;
    try {
      await studentApi.deleteOrganization(id);
      await refreshStudentData();
      showToast(
        currentLang === 'id'
          ? 'Data organisasi dihapus.'
          : 'Organization deleted.'
      );
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Gagal menghapus organisasi.'
      );
    }
  };

  return (
    <div className="space-y-6">
      <section className="card-aero-main p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 window-glide">
        <div>
          <h1 className="text-2xl font-semibold text-[#0B253A]">
            {tr(currentLang, 'orgPageTitle')}
          </h1>
          <p className="text-sm text-[#24435C]">
            {tr(currentLang, 'orgPageSub')}
          </p>
        </div>
        <button
          type="button"
          onClick={() => openModal()}
          className="button-secondary shrink-0"
        >
          {tr(currentLang, 'addOrgBtn')}
        </button>
      </section>

      {organizations.length === 0 ? (
        <div className="card-aero-sub p-8 text-center text-sm text-[#3E5C76]">
          {currentLang === 'id'
            ? 'Belum ada data pengalaman organisasi yang ditambahkan.'
            : 'No organizational experience records added yet.'}
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {pageItems.map((o) => {
            const orgFiles = o.files?.length
              ? o.files
              : o.certFile
                ? [o.certFile]
                : [];
            return (
              <article
                key={o.id}
                className="card-aero-sub card-aero-hover p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="badge-aqua text-xs">{o.period}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openModal(o)}
                        className="button-glass-tactile text-xs h-8 px-3"
                      >
                        ✏️ {tr(currentLang, 'edit')}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(o.id)}
                        className="button-glass-tactile text-xs h-8 px-2.5 text-[#BE123C] border-[#FDA4AF]"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold text-[#0B253A]">
                    {o.name}
                  </h3>
                  <p className="text-sm font-semibold text-[#005EA8]">
                    {o.role}
                  </p>
                  <p className="text-sm text-[#3E5C76] leading-relaxed">
                    {o.desc}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#B8DFF2] flex items-center justify-between gap-2">
                  {orgFiles.length > 0 ? (
                    <>
                      <span className="badge-verified text-xs">
                        {tr(currentLang, 'orgCertAttached')} ({orgFiles.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => openDocPreview(o.name, orgFiles)}
                        className="button-glass-tactile text-xs h-8 px-3.5"
                      >
                        📜 {tr(currentLang, 'viewCert')}
                      </button>
                    </>
                  ) : (
                    <span className="text-xs text-[#3E5C76] italic">
                      {tr(currentLang, 'orgNoCert')}
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}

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
            ? tr(currentLang, 'orgModalEditTitle')
            : tr(currentLang, 'orgModalAddTitle')
        }
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#0B253A] mb-1">
              {tr(currentLang, 'orgFormName')}{' '}
              <span className="text-[#BE123C]">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={tr(currentLang, 'orgFormNamePh')}
              className="input-glass"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0B253A] mb-1">
              {tr(currentLang, 'orgFormRole')}{' '}
              <span className="text-[#BE123C]">*</span>
            </label>
            <input
              type="text"
              required
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder={tr(currentLang, 'orgFormRolePh')}
              className="input-glass"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#0B253A]">
              {tr(currentLang, 'orgFormPeriod')}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-[#3E5C76] mb-1">
                  {currentLang === 'id' ? 'Tahun Mulai' : 'Start Year'}{' '}
                  <span className="text-[#BE123C]">*</span>
                </label>
                <select
                  required
                  value={startYear}
                  onChange={(e) => {
                    const nextStart = e.target.value;
                    setStartYear(nextStart);
                    if (endYear && Number(endYear) < Number(nextStart)) {
                      setEndYear('');
                    }
                  }}
                  className="input-glass text-sm py-0"
                >
                  <option value="" disabled>
                    {currentLang === 'id'
                      ? 'Pilih Tahun Mulai'
                      : 'Select Start Year'}
                  </option>
                  {years.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#3E5C76] mb-1">
                  {currentLang === 'id' ? 'Tahun Selesai' : 'End Year'}{' '}
                  <span className="text-[#3E5C76] font-normal">
                    {tr(currentLang, 'optionalLabel')}
                  </span>
                </label>
                <select
                  disabled={isCurrent}
                  value={isCurrent ? 'PRESENT' : endYear}
                  onChange={(e) => setEndYear(e.target.value)}
                  className={`input-glass text-sm py-0 ${
                    isCurrent ? 'opacity-65 cursor-not-allowed' : ''
                  }`}
                >
                  {isCurrent ? (
                    <option value="PRESENT">
                      {currentLang === 'id' ? 'Sekarang' : 'Present'}
                    </option>
                  ) : (
                    <>
                      <option value="">
                        {currentLang === 'id'
                          ? 'Tidak ada / Opsional'
                          : 'None / Optional'}
                      </option>
                      {filteredEndYears.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </>
                  )}
                </select>
              </div>
            </div>

            <label className="inline-flex items-center gap-2 pt-1 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isCurrent}
                onChange={(e) => setIsCurrent(e.target.checked)}
                className="w-4 h-4 rounded border-[#A6D4EC] text-[#005EA8] focus:ring-[#38BDF8] cursor-pointer"
              />
              <span className="text-xs font-medium text-[#0B253A]">
                {currentLang === 'id' ? 'Masih menjabat' : 'Currently active'}
              </span>
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0B253A] mb-1">
              {tr(currentLang, 'orgFormDesc')}{' '}
              <span className="text-[#3E5C76] font-normal">
                {tr(currentLang, 'optionalLabel')}
              </span>
            </label>
            <textarea
              rows={3}
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder={tr(currentLang, 'orgFormDescPh')}
              className="input-glass h-auto py-2.5"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0B253A] mb-1">
              {tr(currentLang, 'orgFormCert')}{' '}
              <span className="text-[#3E5C76] font-normal">
                {tr(currentLang, 'optionalLabel')}
              </span>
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
                : tr(currentLang, 'orgSaveBtn')}
            </button>
          </div>
        </form>
      </WorkspaceModal>
    </div>
  );
}