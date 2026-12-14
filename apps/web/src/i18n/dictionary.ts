import type { Language } from '../types/aerofolio';
import { translations } from './translations';
import { uiTextId } from './uiTextId';
import { uiTextEn } from './uiTextEn';

export { translations };

export const uiText = {
  id: uiTextId,
  en: uiTextEn,
} as const;

export type UiTextKey = keyof typeof uiTextId;

export function tr<K extends UiTextKey>(
  lang: Language,
  key: K,
  ...args: (typeof uiTextId)[K] extends (...params: infer P) => string ? P : []
): string {
  const entry = uiText[lang][key];
  if (typeof entry === 'function') {
    return (entry as (...params: unknown[]) => string)(...args);
  }
  return entry;
}

export function formatCategoryLabel(cat: string, lang: Language): string {
  if (lang === 'en') {
    return cat === 'Akademik' ? 'Academic' : 'Non-academic';
  }
  return cat;
}

export function formatLevelLabel(level: string, lang: Language): string {
  if (lang === 'en') {
    const map: Record<string, string> = {
      Internasional: 'International',
      Nasional: 'National',
      Regional: 'Regional',
      'Regional / Provinsi': 'Regional / Provincial',
      Universitas: 'University',
      'Universitas / Kampus': 'University / Campus',
    };
    return map[level] || level;
  }
  return level;
}