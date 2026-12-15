import { useState, type FormEvent } from 'react';
import { useApp } from '../../context/AppContext';
import { translations } from '../../i18n/dictionary';

interface LoginFormProps {
  onSwitchToRegister: () => void;
}

export function LoginForm({ onSwitchToRegister }: LoginFormProps) {
  const { currentLang, closeAuthModal, enterRoleWorkspace, showToast } =
    useApp();
  const t = translations[currentLang];

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [hasError, setHasError] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const emailVal = email.trim().toLowerCase();

    if (
      (emailVal === '1' && password === '1') ||
      (emailVal === 'mhs@gmail.com' && password === '123')
    ) {
      setHasError(false);
      closeAuthModal();
      enterRoleWorkspace('student');
      showToast(
        currentLang === 'id'
          ? 'Berhasil masuk sebagai Mahasiswa (April Madani).'
          : 'Logged in as Student (April Madani).'
      );
    } else if (
      (emailVal === '2' && password === '2') ||
      (emailVal === 'admin@gmail.com' && password === 'admin')
    ) {
      setHasError(false);
      closeAuthModal();
      enterRoleWorkspace('admin');
      showToast(
        currentLang === 'id'
          ? 'Berhasil masuk sebagai Admin Verifikator Kampus.'
          : 'Logged in as Campus Admin Verifier.'
      );
    } else {
      setHasError(true);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {hasError && (
        <div className="p-3 rounded-xl bg-[#FFE4E6] border border-[#FDA4AF] text-xs text-[#881337] font-medium">
          {currentLang === 'id' ? (
            <>
              E-mail atau kata sandi tidak sesuai. Gunakan{' '}
              <strong>mhs@gmail.com</strong> (sandi: <strong>123</strong>)
              untuk Mahasiswa atau <strong>admin@gmail.com</strong> (sandi:{' '}
              <strong>admin</strong>) untuk Admin.
            </>
          ) : (
            <>
              Invalid email or password. Use <strong>mhs@gmail.com</strong> (pw:{' '}
              <strong>123</strong>) for Student or{' '}
              <strong>admin@gmail.com</strong> (pw: <strong>admin</strong>)
              for Admin.
            </>
          )}
        </div>
      )}

      <div>
        <label
          htmlFor="login-email"
          className="block text-xs font-semibold text-[#0B253A] mb-1.5"
        >
          {t.loginEmailLabel}
        </label>
        <input
          id="login-email"
          type="text"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t.loginEmailPlaceholder}
          className="input-glass"
        />
      </div>

      <div>
        <label
          htmlFor="login-password"
          className="block text-xs font-semibold text-[#0B253A] mb-1.5"
        >
          {t.passwordLabel}
        </label>
        <div className="relative">
          <input
            id="login-password"
            type={showPassword ? 'text' : 'password'}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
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
        <button type="submit" className="button-primary w-full">
          {t.loginSubmitBtn}
        </button>
      </div>

      <p className="text-center text-xs sm:text-[13px] text-[#3E5C76] pt-1">
        <span>{t.noAccountPrompt}</span>
        <button
          type="button"
          onClick={onSwitchToRegister}
          className="font-semibold text-[#005EA8] hover:text-[#004A85] underline decoration-[#005EA8]/40 underline-offset-2 ml-1 cursor-pointer"
        >
          {t.signupLinkText}
        </button>
      </p>
    </form>
  );
}