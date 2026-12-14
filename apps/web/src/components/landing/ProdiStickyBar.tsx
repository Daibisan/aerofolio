import { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { translations } from '../../i18n/dictionary';
import { fstProdiList } from '../../data/seedData';

interface ProdiStickyBarProps {
  selectedProdi: string;
  onSelectProdi: (prodi: string) => void;
}

export function ProdiStickyBar({
  selectedProdi,
  onSelectProdi,
}: ProdiStickyBarProps) {
  const { currentLang } = useApp();
  const barRef = useRef<HTMLDivElement>(null);
  const [isStuck, setIsStuck] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (!barRef.current) return;
      const rect = barRef.current.getBoundingClientRect();
      setIsStuck(rect.top <= 65);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const items = [
    { value: 'all', label: translations[currentLang].prodiAll },
    ...fstProdiList.map((p) => ({ value: p, label: p })),
  ];

  return (
    <div
      ref={barRef}
      id="prodi-sticky-wrapper"
      className={`prodi-sticky-bar px-5 py-3.5 ${isStuck ? 'is-stuck' : ''}`}
    >
      <div className="flex flex-wrap items-center gap-2">
        {items.map((item) => {
          const isActive = selectedProdi === item.value;
          return (
            <button
              key={item.value}
              type="button"
              onClick={() => onSelectProdi(item.value)}
              className={
                isActive
                  ? 'px-3.5 py-1.5 rounded-full text-xs font-semibold bg-gradient-to-b from-[#2795E8] to-[#005EA8] text-white shadow-sm border border-[#00457C]'
                  : 'button-glass-tactile text-xs h-8 px-3.5'
              }
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}