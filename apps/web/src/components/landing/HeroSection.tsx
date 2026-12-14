import type { MouseEvent } from 'react';
import { useApp } from '../../context/AppContext';
import { translations } from '../../i18n/dictionary';
import { AeroMascot3D } from './AeroMascot3D';

interface HeroSectionProps {
  onStartAction: () => void;
  onExploreClick: (e: MouseEvent<HTMLAnchorElement>) => void;
}

export function HeroSection({
  onStartAction,
  onExploreClick,
}: HeroSectionProps) {
  const { currentLang } = useApp();
  const t = translations[currentLang];

  return (
    <section id="hero-section" className="hero-full-viewport">
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-7 space-y-6 text-left">
            <h1 className="text-3xl sm:text-4xl lg:text-[2.85rem] font-semibold text-[#0B253A] leading-[1.18] tracking-tight">
              {t.heroJargon}
            </h1>

            <p className="text-base sm:text-lg text-[#3E5C76] leading-relaxed max-w-2xl">
              {t.heroDesc}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={onStartAction}
                className="button-primary"
              >
                <span>{t.ctaStart}</span>
                <span aria-hidden="true">→</span>
              </button>

              <a
                href="#explore-portfolios"
                onClick={onExploreClick}
                className="button-secondary"
              >
                <span>{t.ctaExplore}</span>
              </a>
            </div>
          </div>

          <AeroMascot3D />
        </div>
      </div>
    </section>
  );
}