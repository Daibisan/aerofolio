import { useState, type FormEvent } from 'react';
import { useApp } from '../../context/AppContext';
import { translations } from '../../i18n/dictionary';
import { ApiError } from '../../services/api';

interface LoginFormProps {
  onSwitchToRegister: () => void;
}

export function LoginForm({ onSwitchToRegister }: LoginFormProps) {
  const { currentLang, loginUser, showToast } = useApp();
  const t = translations[currentLang];

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    try {
      setSubmitting(true);
      await loginUser(email.trim(), password);
      showToast(
        currentLang === 'id'
          ? 'Berhasil masuk ke sistem.'
          : 'Successfully signed in.'
      );
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage(
          currentLang === 'id'
            ? 'Gagal terhubung ke server. Pastikan backend berjalan di port 3000.'
            : 'Failed to connect to server. Please ensure the backend is running.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {errorMessage && (
        <div className="p-3 rounded-xl bg-[#FFE4E6] border border-[#FDA4AF] text-xs text-[#881337] font-medium">
          {errorMessage}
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
          type="email"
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
        <button
          type="submit"
          disabled={submitting}
          className="button-primary w-full"
        >
          {submitting
            ? currentLang === 'id'
              ? 'Memproses...'
              : 'Signing in...'
            : t.loginSubmitBtn}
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