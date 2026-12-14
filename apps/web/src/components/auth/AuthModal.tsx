import { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { translations } from '../../i18n/dictionary';
import { useScrollLock } from '../../hooks/useScrollLock';
import { LoginForm } from './LoginForm';
import { RegisterForm } from './RegisterForm';

export function AuthModal() {
  const { currentLang, authModalOpen, authModalMode, closeAuthModal } =
    useApp();
  const [mode, setMode] = useState<'login' | 'register'>(authModalMode);

  useScrollLock(authModalOpen);

  useEffect(() => {
    setMode(authModalMode);
  }, [authModalMode, authModalOpen]);

  useEffect(() => {
    if (!authModalOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAuthModal();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [authModalOpen, closeAuthModal]);

  if (!authModalOpen) return null;

  const t = translations[currentLang];
  const heading = mode === 'login' ? t.loginTitle : t.signupTitle;
  const subheading = mode === 'login' ? t.loginSubtitle : t.signupSubtitle;

  return (
    <div
      id="auth-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeAuthModal();
      }}
      className="fixed inset-0 z-50 bg-[#D8F3FF]/55 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto overscroll-contain"
    >
      <div
        id="auth-modal-card"
        className="card-aero-glass w-full max-w-md p-6 sm:p-7 window-glide my-auto space-y-5"
      >
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#B8DFF2]">
          <div className="flex items-center gap-3">
            <div className="aero-orb-icon w-11 h-11 bg-gradient-to-b from-[#38BDF8] via-[#005EA8] to-[#004A85] border border-white shrink-0">
              <svg
                className="w-5 h-5 text-white relative z-10"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 3a9 9 0 109 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 01-4.4 2.26 5.403 5.403 0 01-3.14-9.8c-.44-.06-.9-.1-1.36-.1z"
                />
                <circle cx="16.5" cy="7.5" r="2.6" fill="#86EFAC" stroke="none" />
              </svg>
            </div>
            <div>
              <h3 className="text-xl font-semibold text-[#0B253A] leading-tight">
                {heading}
              </h3>
              <p className="text-xs sm:text-[13px] text-[#3E5C76] mt-0.5">
                {subheading}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            aria-label="Close modal"
            className="button-glass-tactile w-8 h-8 p-0 rounded-full shrink-0 text-xs"
          >
            ✕
          </button>
        </div>

        {mode === 'login' ? (
          <LoginForm onSwitchToRegister={() => setMode('register')} />
        ) : (
          <RegisterForm onSwitchToLogin={() => setMode('login')} />
        )}
      </div>
    </div>
  );
}