import { useState, useRef, type FormEvent, type ChangeEvent } from 'react';
import { useApp } from '../../context/AppContext';
import { tr } from '../../i18n/dictionary';
import { fstProdiList } from '../../data/seedData';
import { AvatarOrb } from '../common/AvatarOrb';

export function StudentProfilePage() {
  const {
    currentLang,
    studentProfile,
    updateStudentProfile,
    showToast,
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState(studentProfile.name);
  const [nim, setNim] = useState(studentProfile.nim);
  const [ttl, setTtl] = useState(studentProfile.ttl);
  const [prodi, setProdi] = useState(studentProfile.prodi);
  const [email, setEmail] = useState(studentProfile.email);
  const [bio, setBio] = useState(studentProfile.bio);

  const hasPhoto = Boolean(studentProfile.hasPhoto && studentProfile.photoUrl);
  const isPublic = Boolean(studentProfile.isPublic);

  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast(
        currentLang === 'id'
          ? 'Mohon pilih file gambar (PNG, JPG, atau WEBP).'
          : 'Please select an image file (PNG, JPG, or WEBP).'
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = String(ev.target?.result || '');
      updateStudentProfile((prev) => ({
        ...prev,
        photoUrl: dataUrl,
        hasPhoto: true,
      }));
      showToast(
        currentLang === 'id'
          ? 'Foto profil berhasil diunggah.'
          : 'Profile photo uploaded.'
      );
    };
    reader.readAsDataURL(file);
  };

  const handleDeletePhoto = () => {
    updateStudentProfile((prev) => ({
      ...prev,
      photoUrl: '',
      hasPhoto: false,
    }));
    showToast(
      currentLang === 'id'
        ? 'Foto profil dihapus, kembali ke avatar inisial.'
        : 'Profile photo removed, reverted to initials avatar.'
    );
  };

  const handleToggleVisibility = () => {
    const nextPublic = !isPublic;
    updateStudentProfile((prev) => ({
      ...prev,
      isPublic: nextPublic,
    }));
    showToast(
      nextPublic
        ? currentLang === 'id'
          ? 'Portofolio Anda kini aktif dan dapat diakses publik.'
          : 'Your portfolio is now public and accessible.'
        : currentLang === 'id'
          ? 'Portofolio Anda diatur ke mode privat.'
          : 'Your portfolio is set to private mode.'
    );
  };

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    const oldNim = studentProfile.nim;

    updateStudentProfile(
      (prev) => ({
        ...prev,
        name: name.trim(),
        nim: nim.trim(),
        ttl: ttl.trim(),
        prodi,
        email: email.trim(),
        bio: bio.trim(),
      }),
      oldNim
    );

    showToast(
      currentLang === 'id'
        ? 'Perubahan profil mahasiswa berhasil disimpan.'
        : 'Student profile changes saved.'
    );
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
                accept="image/png, image/jpeg, image/webp"
                className="hidden"
                onChange={handlePhotoUpload}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="button-glass-tactile text-xs h-8 px-3"
              >
                📷{' '}
                {hasPhoto
                  ? currentLang === 'id'
                    ? 'Ganti Foto'
                    : 'Change Photo'
                  : currentLang === 'id'
                    ? 'Unggah Foto'
                    : 'Upload Photo'}
              </button>
              {hasPhoto && (
                <button
                  type="button"
                  onClick={handleDeletePhoto}
                  className="button-glass-tactile text-xs h-8 px-3 text-[#BE123C] border-[#FDA4AF]"
                >
                  🗑️ {currentLang === 'id' ? 'Hapus Foto' : 'Delete Photo'}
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
              {tr(currentLang, 'profFullName')}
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
              required
              value={nim}
              onChange={(e) => setNim(e.target.value)}
              className="input-glass"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#0B253A] mb-1">
              {tr(currentLang, 'profTtl')}
            </label>
            <input
              type="text"
              required
              value={ttl}
              onChange={(e) => setTtl(e.target.value)}
              className="input-glass"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0B253A] mb-1">
              {tr(currentLang, 'profProdi')}
            </label>
            <select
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
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0B253A] mb-1">
            {tr(currentLang, 'profEmail')}
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-glass"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#0B253A] mb-1">
            {tr(currentLang, 'profBio')}
          </label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="input-glass h-auto py-2.5"
          />
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
          <button type="submit" className="button-primary h-9 px-5 text-xs">
            {tr(currentLang, 'profSaveBtn')}
          </button>
        </div>
      </form>
    </section>
  );
}