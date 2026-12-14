import { useState, type FormEvent } from 'react';
import type { OrganizationItem } from '../../types/aerofolio';
import { useApp } from '../../context/AppContext';
import { tr } from '../../i18n/dictionary';
import { WorkspaceModal } from '../common/WorkspaceModal';

export function StudentOrganizationsPage() {
  const {
    currentLang,
    organizations,
    setOrganizations,
    openDocPreview,
    showToast,
  } = useApp();

  const [modalOpen, setModalOpen] = useState(false);
  const [editIdx, setEditIdx] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [startYear, setStartYear] = useState('2025');
  const [endYear, setEndYear] = useState('2026');
  const [isCurrent, setIsCurrent] = useState(false);
  const [desc, setDesc] = useState('');
  const [certFile, setCertFile] = useState('');

  const openModal = (idx: number | null) => {
    setEditIdx(idx);
    if (idx !== null && organizations[idx]) {
      const item = organizations[idx];
      setName(item.name);
      setRole(item.role);
      setStartYear(item.startYear || '2025');
      setEndYear(item.endYear || '2026');
      setIsCurrent(Boolean(item.isCurrent));
      setDesc(item.desc);
      setCertFile(item.certFile || '');
    } else {
      setName('');
      setRole('');
      setStartYear('2025');
      setEndYear('2026');
      setIsCurrent(false);
      setDesc('');
      setCertFile('');
    }
    setModalOpen(true);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    const presentLabel = tr(currentLang, 'orgPresentLabel');
    const period = isCurrent
      ? `${startYear} - ${presentLabel}`
      : endYear
        ? `${startYear} - ${endYear}`
        : startYear;

    const payload: OrganizationItem = {
      id:
        editIdx !== null && organizations[editIdx]?.id
          ? organizations[editIdx].id
          : `ORG-${Date.now()}`,
      name: name.trim(),
      role: role.trim(),
      startYear,
      endYear: isCurrent ? '' : endYear,
      isCurrent,
      period,
      desc: desc.trim(),
      hasCert: Boolean(certFile),
      certFile,
    };

    if (editIdx !== null) {
      setOrganizations((prev) =>
        prev.map((item, idx) => (idx === editIdx ? payload : item))
      );
    } else {
      setOrganizations((prev) => [payload, ...prev]);
    }

    setModalOpen(false);
    showToast(
      currentLang === 'id'
        ? 'Data pengalaman organisasi berhasil disimpan.'
        : 'Organization experience saved.'
    );
  };

  return (
    <div className="space-y-6 window-glide">
      <div className="card-aero-glass p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0B253A]">
            {tr(currentLang, 'orgPageTitle')}
          </h1>
          <p className="text-xs sm:text-sm text-[#3E5C76] mt-0.5">
            {tr(currentLang, 'orgPageSub')}
          </p>
        </div>
        <button
          type="button"
          onClick={() => openModal(null)}
          className="button-primary text-xs sm:text-sm shrink-0"
        >
          {tr(currentLang, 'addOrgBtn')}
        </button>
      </div>

      <div className="space-y-4">
        {organizations.map((org, idx) => (
          <article
            key={org.id || idx}
            className="card-aero-glass p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          >
            <div className="space-y-1.5 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-[#005EA8]">
                  {org.period}
                </span>
                <span
                  className={
                    org.hasCert ? 'badge-verified' : 'text-xs text-[#3E5C76]'
                  }
                >
                  {org.hasCert
                    ? tr(currentLang, 'orgCertAttached')
                    : tr(currentLang, 'orgNoCert')}
                </span>
              </div>
              <h2 className="text-base font-bold text-[#0B253A]">
                {org.role} — {org.name}
              </h2>
              <p className="text-xs sm:text-sm text-[#23415A]">{org.desc}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {org.hasCert && org.certFile && (
                <button
                  type="button"
                  onClick={() => openDocPreview(org.name, [org.certFile])}
                  className="button-glass-tactile text-xs h-8 px-3"
                >
                  📜 {tr(currentLang, 'viewCert')}
                </button>
              )}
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
            ? tr(currentLang, 'orgModalEditTitle')
            : tr(currentLang, 'orgModalAddTitle')
        }
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#0B253A] mb-1">
              {tr(currentLang, 'orgFormName')}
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
              {tr(currentLang, 'orgFormRole')}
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0B253A] mb-1">
                {tr(currentLang, 'orgStartYear')}
              </label>
              <input
                type="text"
                required
                value={startYear}
                onChange={(e) => setStartYear(e.target.value)}
                className="input-glass"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0B253A] mb-1">
                {tr(currentLang, 'orgEndYear')}
              </label>
              <input
                type="text"
                disabled={isCurrent}
                value={isCurrent ? '' : endYear}
                onChange={(e) => setEndYear(e.target.value)}
                placeholder={tr(currentLang, 'orgNoEndYear')}
                className="input-glass disabled:opacity-50"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#0B253A] cursor-pointer">
            <input
              type="checkbox"
              checked={isCurrent}
              onChange={(e) => setIsCurrent(e.target.checked)}
            />
            <span>{tr(currentLang, 'orgCurrentlyActive')}</span>
          </label>

          <div>
            <label className="block text-xs font-semibold text-[#0B253A] mb-1">
              {tr(currentLang, 'orgFormDesc')}
            </label>
            <textarea
              rows={3}
              required
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder={tr(currentLang, 'orgFormDescPh')}
              className="input-glass py-2.5 h-auto"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0B253A] mb-1">
              {tr(currentLang, 'orgFormCert')}{' '}
              <span className="text-[#3E5C76] font-normal">
                {tr(currentLang, 'optionalLabel')}
              </span>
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
              {tr(currentLang, 'orgSaveBtn')}
            </button>
          </div>
        </form>
      </WorkspaceModal>
    </div>
  );
}