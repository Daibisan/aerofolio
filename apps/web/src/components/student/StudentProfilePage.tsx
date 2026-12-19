import {
  useState,
  useEffect,
  useRef,
  type FormEvent,
  type ChangeEvent,
} from 'react';
import { useApp } from '../../context/AppContext';
import { tr } from '../../i18n/dictionary';
import { fstProdiList } from '../../data/seedData';
import { studentApi, ApiError } from '../../services/api';
import { AvatarOrb } from '../common/AvatarOrb';

export function StudentProfilePage() {
  const {
    currentLang,
    studentProfile,
    refreshStudentData,
    refreshPortfolios,
    showToast,
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState(studentProfile.name);
  const [prodi, setProdi] = useState(studentProfile.prodi);
  const [personalEmail, setPersonalEmail] = useState(studentProfile.email);
  const [bio, setBio] = useState(studentProfile.bio);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(studentProfile.name);
    setProdi(studentProfile.prodi);
    setPersonalEmail(studentProfile.email);
    setBio(studentProfile.bio);
  }, [studentProfile]);

  const hasPhoto = Boolean(studentProfile.hasPhoto && studentProfile.photoUrl);
  const isPublic = Boolean(studentProfile.isPublic);

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setSaving(true);
      await studentApi.uploadAvatar(file);
      await Promise.all([refreshStudentData(), refreshPortfolios()]);
      showToast(
        currentLang === 'id'
          ? 'Foto profil berhasil diunggah.'
          : 'Profile photo uploaded.'
      );
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : 'Upload gagal.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
      setSaving(false);
    }
  };

  const handleDeletePhoto = async () => {
    try {
      setSaving(true);
      await studentApi.deleteAvatar();
      await Promise.all([refreshStudentData(), refreshPortfolios()]);
      showToast(
        currentLang === 'id'
          ? 'Foto profil berhasil dihapus.'
          : 'Profile photo deleted.'
      );
    } catch (err) {
      showToast(
        err instanceof ApiError
          ? err.message
          : currentLang === 'id'
            ? 'Gagal menghapus foto profil.'
            : 'Failed to delete profile photo.'
      );
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
      setSaving(false);
    }
  };

  const handleToggleVisibility = async () => {
    const nextVisibility = isPublic ? 'private' : 'public';
    try {
      setSaving(true);
      await studentApi.updateProfile({
        portfolio_visibility: nextVisibility,
      });
      await Promise.all([refreshStudentData(), refreshPortfolios()]);
      showToast(
        nextVisibility === 'public'
          ? currentLang === 'id'
            ? 'Portofolio Anda kini aktif dan dapat diakses publik.'
            : 'Your portfolio is now public and accessible.'
          : currentLang === 'id'
            ? 'Portofolio Anda diatur ke mode privat.'
            : 'Your portfolio is set to private mode.'
      );
    } catch (err) {
      showToast(
        err instanceof ApiError
          ? err.message
          : currentLang === 'id'
            ? 'Gagal mengubah visibilitas portofolio.'
            : 'Failed to update portfolio visibility.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      await studentApi.updateProfile({
        full_name: name.trim(),
        major: prodi,
        personal_email: personalEmail.trim(),
        bio: bio.trim() || null,
      });
      await Promise.all([refreshStudentData(), refreshPortfolios()]);
      showToast(
        currentLang === 'id'
          ? 'Perubahan profil mahasiswa berhasil disimpan.'
          : 'Student profile changes saved.'
      );
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Gagal menyimpan profil.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="card-aero-main p-6 md:p-8 space-y-6 max-w-4xl mx-auto window-glide">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#B8DFF2]">
        <div className="flex items-center gap-4">
          <div className="relative shrink-0">
            <AvatarOrb
              name={studentProfile.name}
              hasPhoto={studentProfile.hasPhoto}
              photoUrl={studentProfile.photoUrl}
              avatarSvg={studentProfile.avatarSvg}
              sizeClass="w-20 h-20"
              textSizeClass="text-2xl"
            />
          </div>

          <div className="space-y-2">
            <div>
              <h1 className="text-xl sm:text-2xl font-semibold text-[#0B253A]">
                {tr(currentLang, 'profPageTitle')}
              </h1>
              <p className="text-xs sm:text-sm text-[#24435C]">
                {tr(currentLang, 'profPageSub')}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png, image/jpeg"
                className="hidden"
                onChange={handlePhotoUpload}
              />
              {hasPhoto ? (
                <>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => fileInputRef.current?.click()}
                    className="button-glass-tactile text-xs h-8 px-3"
                  >
                    ✏️ {currentLang === 'id' ? 'Edit Foto' : 'Edit Photo'}
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleDeletePhoto}
                    className="button-glass-tactile text-xs h-8 px-3 text-[#BE123C] border-[#FDA4AF]"
                  >
                    🗑️ {currentLang === 'id' ? 'Hapus Foto' : 'Delete Photo'}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => fileInputRef.current?.click()}
                  className="button-glass-tactile text-xs h-8 px-3"
                >
                  📷 {currentLang === 'id' ? 'Unggah Foto' : 'Upload Photo'}
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/80 border border-[#B8DFF2] shrink-0">
          <div className="text-left">
            <p className="text-xs font-semibold text-[#0B253A]">
              {tr(currentLang, 'profVisTitle')}
            </p>
            <p className="text-[11px] text-[#3E5C76]">
              {tr(currentLang, 'profVisSub')}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            disabled={saving}
            aria-checked={isPublic}
            data-checked={isPublic}
            onClick={handleToggleVisibility}
            className={`aero-switch-track shrink-0 ${isPublic ? 'active' : ''}`}
          >
            <span className="aero-switch-thumb" />
          </button>
        </div>
      </div>

      <form onSubmit={handleSaveProfile} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#0B253A] mb-1">
              {tr(currentLang, 'profFullName')}{' '}
              <span className="text-[#BE123C]">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-glass"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B253A] mb-1">
              {tr(currentLang, 'profNim')}
            </label>
            <input
              type="text"
              disabled
              value={studentProfile.nim}
              className="input-glass opacity-70 cursor-not-allowed"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#0B253A] mb-1">
              {tr(currentLang, 'profProdi')}{' '}
              <span className="text-[#BE123C]">*</span>
            </label>
            <select
              required
              value={prodi}
              onChange={(e) => setProdi(e.target.value)}
              className="input-glass text-sm py-0"
            >
              {fstProdiList.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0B253A] mb-1">
              {tr(currentLang, 'profEmail')}{' '}
              <span className="text-[#BE123C]">*</span>
            </label>
            <input
              type="email"
              required
              value={personalEmail}
              onChange={(e) => setPersonalEmail(e.target.value)}
              className="input-glass"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0B253A] mb-1">
            {tr(currentLang, 'profBio')}{' '}
            <span className="text-[#3E5C76] font-normal">
                {tr(currentLang, 'optionalLabel')}
            </span>
          </label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="input-glass h-auto py-2.5"
          />
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="button-primary h-9 px-5 text-xs"
          >
            {saving
              ? currentLang === 'id'
                ? 'Menyimpan...'
                : 'Saving...'
              : tr(currentLang, 'profSaveBtn')}
          </button>
        </div>
      </form>
    </section>
  );
}