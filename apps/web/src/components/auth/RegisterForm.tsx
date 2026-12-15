import { useState, type FormEvent } from 'react';
import { useApp } from '../../context/AppContext';
import { translations } from '../../i18n/dictionary';
import { fstProdiList } from '../../data/seedData';

interface RegisterFormProps {
  onSwitchToLogin: () => void;
}

export function RegisterForm({ onSwitchToLogin }: RegisterFormProps) {
  const {
    currentLang,
    studentProfile,
    updateStudentProfile,
    closeAuthModal,
    enterRoleWorkspace,
    showToast,
  } = useApp();
  const t = translations[currentLang];

  const [fullName, setFullName] = useState('');
  const [nim, setNim] = useState('');
  const [prodi, setProdi] = useState('Teknik Informatika');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const oldNim = studentProfile.nim;

    updateStudentProfile(
      (prev) => ({
        ...prev,
        name: fullName.trim() || prev.name,
        nim: nim.trim() || prev.nim,
        prodi: prodi || prev.prodi,
        email: email.trim() || prev.email,
      }),
      oldNim
    );

    closeAuthModal();
    enterRoleWorkspace('student');
    showToast(
      currentLang === 'id'
        ? 'Akun mahasiswa berhasil dibuat! Selamat datang.'
        : 'Student account created! Welcome.'
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5">
      <div>
        <label
          htmlFor="reg-fullname"
          className="block text-xs font-semibold text-[#0B253A] mb-1.5"
        >
          {t.regFullNameLabel}
        </label>
        <input
          id="reg-fullname"
          type="text"
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder={t.regFullNamePlaceholder}
          className="input-glass"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label
            htmlFor="reg-nim"
            className="block text-xs font-semibold text-[#0B253A] mb-1.5"
          >
            NIM
          </label>
          <input
            id="reg-nim"
            type="text"
            required
            value={nim}
            onChange={(e) => setNim(e.target.value)}
            placeholder="1234xxxx"
            className="input-glass"
          />
        </div>
        <div>
          <label
            htmlFor="reg-prodi"
            className="block text-xs font-semibold text-[#0B253A] mb-1.5"
          >
            {t.regProdiLabel}
          </label>
          <select
            id="reg-prodi"
            value={prodi}
            onChange={(e) => setProdi(e.target.value)}
            className="input-glass text-xs sm:text-sm py-0 cursor-pointer"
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
        <label
          htmlFor="reg-email"
          className="block text-xs font-semibold text-[#0B253A] mb-1.5"
        >
          {t.regEmailLabel}
        </label>
        <input
          id="reg-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t.regEmailPlaceholder}
          className="input-glass"
        />
      </div>

      <div>
        <label
          htmlFor="reg-password"
          className="block text-xs font-semibold text-[#0B253A] mb-1.5"
        >
          {t.passwordLabel}
        </label>
        <div className="relative">
          <input
            id="reg-password"
            type={showPassword ? 'text' : 'password'}
            minLength={8}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t.regPasswordPlaceholder}
            className="input-glass pr-10"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label="Toggle password visibility"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#3E5C76] hover:text-[#005EA8] focus:outline-none"
          >
            {showPassword ? '🙈' : '👁️'}
          </button>
        </div>
      </div>

      <div className="pt-1">
        <button type="submit" className="button-secondary w-full">
          {t.regSubmitBtn}
        </button>
      </div>

      <p className="text-center text-xs sm:text-[13px] text-[#3E5C76] pt-1">
        <span>{t.haveAccountPrompt}</span>
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="font-semibold text-[#005EA8] hover:text-[#004A85] underline decoration-[#005EA8]/40 underline-offset-2 ml-1 cursor-pointer"
        >
          {t.loginLinkText}
        </button>
      </p>
    </form>
  );
}