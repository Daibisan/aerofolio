import { useState, useRef, type FormEvent, type ChangeEvent } from 'react';
import { useApp } from '../../context/AppContext';
import { tr } from '../../i18n/dictionary';
import { fstProdiList } from '../../data/seedData';
import { AvatarOrb } from '../common/AvatarOrb';

export function StudentProfilePage() {
  const { currentLang, studentProfile, updateStudentProfile, showToast } =
    useApp();

  const [name, setName] = useState(studentProfile.name);
  const [nim, setNim] = useState(studentProfile.nim);
  const [ttl, setTtl] = useState(studentProfile.ttl);
  const [prodi, setProdi] = useState(studentProfile.prodi);
  const [email, setEmail] = useState(studentProfile.email);
  const [bio, setBio] = useState(studentProfile.bio);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateStudentProfile((prev) => ({
          ...prev,
          hasPhoto: true,
          photoUrl: reader.result as string,
        }));
        showToast(
          currentLang === 'id'
            ? 'Foto profil diperbarui.'
            : 'Profile photo updated.'
        );
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDeletePhoto = () => {
    updateStudentProfile((prev) => ({
      ...prev,
      hasPhoto: false,
      photoUrl: '',
    }));
    showToast(
      currentLang === 'id' ? 'Foto profil dihapus.' : 'Profile photo removed.'
    );
  };

  const handleToggleVisibility = () => {
    updateStudentProfile((prev) => ({
      ...prev,
      isPublic: !prev.isPublic,
    }));
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    const oldNim = studentProfile.nim;
    updateStudentProfile(
      (prev) => ({
        ...prev,
        name: name.trim() || prev.name,
        nim: nim.trim() || prev.nim,
        ttl: ttl.trim(),
        prodi,
        email: email.trim(),
        bio: bio.trim(),
      }),
      oldNim
    );
    showToast(
      currentLang === 'id'
        ? 'Perubahan profil berhasil disimpan dan disinkronkan.'
        : 'Profile changes saved and synchronized.'
    );
  };

  return (
    <div className="space-y-6 window-glide">
      <div className="card-aero-glass p-6">
        <h1 className="text-xl sm:text-2xl font-bold text-[#0B253A]">
          {tr(currentLang, 'profPageTitle')}
        </h1>
        <p className="text-xs sm:text-sm text-[#3E5C76] mt-0.5">
          {tr(currentLang, 'profPageSub')}
        </p>
      </div>

      <form onSubmit={handleSave} className="card-aero-glass p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#B8DFF2]">
          <div className="flex items-center gap-4">
            <AvatarOrb
              name={name}
              hasPhoto={studentProfile.hasPhoto}
              photoUrl={studentProfile.photoUrl}
              avatarSvg={studentProfile.avatarSvg}
              sizeClass="w-16 h-16"
              textSizeClass="text-xl"
            />
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg"
                onChange={handlePhotoChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="button-glass-tactile text-xs h-8 px-3.5"
              >
                📷{' '}
                {studentProfile.hasPhoto
                  ? tr(currentLang, 'profChangePhoto')
                  : tr(currentLang, 'profUploadPhoto')}
              </button>
              {studentProfile.hasPhoto && (
                <button
                  type="button"
                  onClick={handleDeletePhoto}
                  className="button-danger-gloss text-xs h-8 px-3.5"
                >
                  {tr(currentLang, 'profDeletePhoto')}
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 p-3 rounded-2xl bg-white/75 border border-[#B8DFF2]">
            <div>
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
              aria-checked={studentProfile.isPublic}
              onClick={handleToggleVisibility}
              className={`aero-switch-track ${
                studentProfile.isPublic ? 'is-on' : ''
              }`}
            >
              <span className="aero-switch-thumb" />
            </button>
          </div>
        </div>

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
          <div>
            <label className="block text-xs font-semibold text-[#0B253A] mb-1">
              {tr(currentLang, 'profTtl')}
            </label>
            <input
              type="text"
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
              className="input-glass py-0"
            >
              {fstProdiList.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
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
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#0B253A] mb-1">
              {tr(currentLang, 'profBio')}
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="input-glass py-2.5 h-auto"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button type="submit" className="button-primary text-xs sm:text-sm">
            💾 {tr(currentLang, 'profSaveBtn')}
          </button>
        </div>
      </form>
    </div>
  );
}