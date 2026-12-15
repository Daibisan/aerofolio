import { useState, type FormEvent } from 'react';
import type { OrganizationItem } from '../../types/aerofolio';
import { useApp } from '../../context/AppContext';
import { tr } from '../../i18n/dictionary';
import { WorkspaceModal } from '../common/WorkspaceModal';

type OrgWithYears = OrganizationItem & {
  startYear?: string;
  endYear?: string;
  isCurrent?: boolean;
};

function getOrgYearRange(): string[] {
  const currentYear = new Date().getFullYear();
  const years: string[] = [];
  for (let y = currentYear + 1; y >= currentYear - 12; y--) {
    years.push(String(y));
  }
  return years;
}

function parseOrganizationPeriod(org: OrgWithYears | null) {
  if (!org) {
    return { startYear: '', endYear: '', isCurrent: false };
  }
  if (org.startYear !== undefined) {
    return {
      startYear: String(org.startYear || ''),
      endYear: org.isCurrent ? '' : String(org.endYear || ''),
      isCurrent: Boolean(org.isCurrent),
    };
  }
  const raw = String(org.period || '').trim();
  const isCurrent = /sekarang|present/i.test(raw);
  const matches = raw.match(/\b(19|20)\d{2}\b/g) || [];
  const startYear = matches[0] || '';
  const endYear = !isCurrent && matches[1] ? matches[1] : '';
  return { startYear, endYear, isCurrent };
}

function formatOrganizationPeriod(org: OrgWithYears, lang: 'id' | 'en'): string {
  const { startYear, endYear, isCurrent } = parseOrganizationPeriod(org);
  const presentLabel = lang === 'id' ? 'Sekarang' : 'Present';
  if (!startYear) return org.period || '';
  if (isCurrent) return `${startYear} – ${presentLabel}`;
  if (endYear && endYear !== startYear) return `${startYear} – ${endYear}`;
  return startYear;
}

export function StudentOrganizationsPage() {
  const {
    currentLang,
    organizations,
    setOrganizations,
    openDocPreview,
    showToast,
  } = useApp();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [startYear, setStartYear] = useState('');
  const [endYear, setEndYear] = useState('');
  const [isCurrent, setIsCurrent] = useState(false);
  const [desc, setDesc] = useState('');
  const [certFile, setCertFile] = useState('');

  const years = getOrgYearRange();
  const filteredEndYears = years.filter(
    (y) => !startYear || Number(y) >= Number(startYear)
  );

  const openModal = (org?: OrgWithYears) => {
    if (org) {
      const parsed = parseOrganizationPeriod(org);
      setEditingId(org.id ?? null);
      setName(org.name);
      setRole(org.role);
      setStartYear(parsed.startYear);
      setEndYear(parsed.endYear);
      setIsCurrent(parsed.isCurrent);
      setDesc(org.desc);
      setCertFile(org.certFile || '');
    } else {
      setEditingId(null);
      setName('');
      setRole('');
      setStartYear('');
      setEndYear('');
      setIsCurrent(false);
      setDesc('');
      setCertFile('');
    }
    setModalOpen(true);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    const cleanEnd = !isCurrent && endYear ? endYear : '';
    const period = formatOrganizationPeriod(
      {
        id: editingId || '',
        name,
        role,
        period: '',
        startYear,
        endYear: cleanEnd,
        isCurrent,
        desc,
        hasCert: Boolean(certFile),
        certFile,
      },
      currentLang
    );

    if (editingId) {
      setOrganizations((prev) =>
        prev.map((o) =>
          o.id === editingId
            ? ({
                ...o,
                name: name.trim(),
                role: role.trim(),
                period,
                startYear,
                endYear: cleanEnd,
                isCurrent,
                desc: desc.trim(),
                hasCert: Boolean(certFile),
                certFile,
              } as OrgWithYears)
            : o
        )
      );
    } else {
      const newOrg: OrgWithYears = {
        id: `ORG-${Date.now()}`,
        name: name.trim(),
        role: role.trim(),
        period,
        startYear,
        endYear: cleanEnd,
        isCurrent,
        desc: desc.trim(),
        hasCert: Boolean(certFile),
        certFile,
      };
      setOrganizations((prev) => [newOrg, ...prev]);
    }

    setModalOpen(false);
    showToast(
      currentLang === 'id'
        ? 'Pengalaman organisasi berhasil disimpan.'
        : 'Organization experience saved.'
    );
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

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {organizations.map((o) => (
          <article
            key={o.id}
            className="card-aero-sub card-aero-hover p-6 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="badge-aqua text-xs">
                  {formatOrganizationPeriod(o as OrgWithYears, currentLang)}
                </span>
                <button
                  type="button"
                  onClick={() => openModal(o as OrgWithYears)}
                  className="button-glass-tactile text-xs h-8 px-3"
                >
                  ✏️ {tr(currentLang, 'edit')}
                </button>
              </div>
              <h3 className="text-lg font-semibold text-[#0B253A]">{o.name}</h3>
              <p className="text-sm font-semibold text-[#005EA8]">{o.role}</p>
              <p className="text-sm text-[#3E5C76] leading-relaxed">{o.desc}</p>
            </div>

            <div className="pt-3 border-t border-[#B8DFF2] flex items-center justify-between gap-2">
              {o.hasCert ? (
                <>
                  <span className="badge-verified text-xs">
                    {tr(currentLang, 'orgCertAttached')}
                  </span>
                  <button
                    type="button"
                    onClick={() => openDocPreview(o.name, [o.certFile])}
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
        ))}
      </section>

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
              <span className="text-[#BE123C]">*</span>
            </label>
            <textarea
              rows={3}
              required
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
            <input
              type="file"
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
            <button type="submit" className="button-secondary text-xs h-10 px-5">
              {tr(currentLang, 'orgSaveBtn')}
            </button>
          </div>
        </form>
      </WorkspaceModal>
    </div>
  );
}