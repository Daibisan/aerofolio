import type { AchievementCategory } from '../types/aerofolio';

export const fstProdiList: string[] = [
  'Teknik Informatika',
  'Sistem Informasi',
  'Matematika',
  'Kimia',
  'Biologi',
  'Fisika',
  'Agribisnis',
  'Teknik Pertambangan',
];

export const orbGradients: string[] = [
  'from-[#38BDF8] via-[#005EA8] to-[#004A85]',
  'from-[#34D399] via-[#1B7A2F] to-[#136124]',
  'from-[#22D3EE] via-[#007791] to-[#00576B]',
  'from-[#60A5FA] via-[#1D4ED8] to-[#1E3A8A]',
  'from-[#2DD4BF] via-[#0F766E] to-[#115E59]',
  'from-[#38BDF8] via-[#0284C7] to-[#0369A1]',
];

export const prodiTopAccent: Record<string, string> = {
  'Teknik Informatika': 'linear-gradient(90deg, #005EA8, #38BDF8)',
  'Sistem Informasi': 'linear-gradient(90deg, #007791, #22D3EE)',
  Matematika: 'linear-gradient(90deg, #1D4ED8, #60A5FA)',
  Kimia: 'linear-gradient(90deg, #0F766E, #2DD4BF)',
  Biologi: 'linear-gradient(90deg, #1B7A2F, #34D399)',
  Fisika: 'linear-gradient(90deg, #0369A1, #7DD3FC)',
  Agribisnis: 'linear-gradient(90deg, #15803D, #4ADE80)',
  'Teknik Pertambangan': 'linear-gradient(90deg, #0284C7, #38BDF8)',
};

export const ACHIEVEMENT_CATEGORIES: AchievementCategory[] = [
  'Akademik',
  'Non-akademik',
];

export const ACHIEVEMENT_LEVELS: string[] = [
  'Internasional',
  'Nasional',
  'Regional / Provinsi',
  'Universitas / Kampus',
];

export function createPortraitAvatarSVG(
  skinColor: string,
  shirtColor: string,
  accentColor: string,
  isHijab = false
): string {
  const gradId = `bgGrad_${shirtColor.replace('#', '')}`;
  return `
    <svg viewBox="0 0 80 80" class="w-full h-full" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#E0F4FF"/>
          <stop offset="100%" stop-color="#BAE6FD"/>
        </linearGradient>
      </defs>
      <rect width="80" height="80" fill="url(#${gradId})"/>
      ${isHijab ? `<ellipse cx="40" cy="42" rx="22" ry="26" fill="${accentColor}"/>` : ''}
      <circle cx="40" cy="34" r="14" fill="${skinColor}"/>
      <path d="M16 76 C18 56, 62 56, 64 76 Z" fill="${shirtColor}"/>
      ${!isHijab ? `<path d="M26 30 C26 18, 54 18, 54 30 C50 23, 30 23, 26 30 Z" fill="#1E293B"/>` : ''}
      <circle cx="35" cy="34" r="1.6" fill="#0B253A"/>
      <circle cx="45" cy="34" r="1.6" fill="#0B253A"/>
      <path d="M36 40 Q40 43 44 40" stroke="#0B253A" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    </svg>
  `;
}