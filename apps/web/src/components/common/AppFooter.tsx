import { useApp } from '../../context/AppContext';
import { translations } from '../../i18n/dictionary';

export function AppFooter() {
  const { currentLang } = useApp();
  return (
    <footer className="relative z-10 border-t border-[#B8DFF2] bg-white/75 backdrop-blur-md py-4 sm:py-5 text-center">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <p className="text-xs sm:text-sm text-[#3E5C76]">
          {translations[currentLang].footerCopyright}
        </p>
      </div>
    </footer>
  );
}