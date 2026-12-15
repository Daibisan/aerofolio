import type { ReactNode } from 'react';
import { useApp } from '../../context/AppContext';

interface AppHeaderProps {
  subtitle: string;
  maxWidthClass?: string;
  variant?: 'public' | 'student' | 'admin';
  onLogoClick: () => void;
  centerNav?: ReactNode;
  rightExtra?: ReactNode;
}

export function AppHeader({
  subtitle,
  maxWidthClass = 'max-w-7xl',
  variant = 'public',
  onLogoClick,
  centerNav,
  rightExtra,
}: AppHeaderProps) {
  const { currentLang, setLanguage } = useApp();

  const orbGradient =
    variant === 'admin'
      ? 'from-[#34D399] via-[#1B7A2F] to-[#136124]'
      : 'from-[#38BDF8] via-[#005EA8] to-[#004A85]';

  const subtitleColor =
    variant === 'admin'
      ? 'text-[#1B7A2F]'
      : variant === 'student'
        ? 'text-[#005EA8]'
        : 'text-[#3E5C76]';

  const activeLangCls =
    'px-2.5 sm:px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-b from-[#0098B8] to-[#007791] text-white shadow-sm transition';
  const inactiveLangCls =
    'px-2.5 sm:px-3 py-1 rounded-full text-xs font-semibold text-[#0B253A] hover:bg-white/75 transition';

  return (
    <header className="navbar-light-aero fixed top-0 left-0 right-0 z-40 w-full">
      <div
        className={`${maxWidthClass} mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-3`}
      >
        <button
          type="button"
          onClick={onLogoClick}
          className="flex items-center gap-2.5 sm:gap-3 text-left group focus:outline-none shrink-0 cursor-pointer"
        >
          <div
            className={`aero-orb-icon w-9 h-9 sm:w-10 sm:h-10 bg-gradient-to-b ${orbGradient} border border-white`}
          >
            {variant === 'admin' ? (
              <svg
                className="w-4 h-4 text-white relative z-10"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                />
              </svg>
            ) : (
              <svg
                className="w-4 h-4 sm:w-5 sm:h-5 text-white relative z-10"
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
            )}
          </div>
          <div>
            <span className="font-semibold text-base sm:text-lg text-[#0B253A] tracking-tight block leading-none group-hover:text-[#005EA8] transition">
              AeroFolio
            </span>
            <span
              className={`text-[11px] font-medium ${subtitleColor} block mt-0.5`}
            >
              {subtitle}
            </span>
          </div>
        </button>

        {centerNav}

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div
            className="flex items-center p-1 rounded-full bg-[#D8F3FF]/90 border border-[#96D4F2] shadow-inner"
            role="group"
            aria-label="Language Switcher"
          >
            <button
              type="button"
              onClick={() => setLanguage('id')}
              className={
                currentLang === 'id' ? activeLangCls : inactiveLangCls
              }
            >
              ID
            </button>
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={
                currentLang === 'en' ? activeLangCls : inactiveLangCls
              }
            >
              EN
            </button>
          </div>
          {rightExtra}
        </div>
      </div>
    </header>
  );
}