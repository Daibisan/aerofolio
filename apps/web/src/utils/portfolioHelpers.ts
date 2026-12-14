import type {
  Achievement,
  StudentPortfolio,
  StudentProfileState,
} from '../types/aerofolio';

export function getInitials(name: string): string {
  const parts = String(name || 'AM')
    .trim()
    .split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function syncProfileWithPortfolios(
  portfolios: StudentPortfolio[],
  achievements: Achievement[],
  profile: StudentProfileState,
  previousNim?: string
): {
  updatedPortfolios: StudentPortfolio[];
  updatedAchievements: Achievement[];
} {
  const lookupNim = previousNim || profile.nim;

  const updatedAchievements = achievements.map((a) =>
    a.nim === lookupNim
      ? {
          ...a,
          nim: profile.nim,
          studentName: profile.name,
          prodi: profile.prodi,
        }
      : a
  );

  const liveVerified = updatedAchievements.filter(
    (a) =>
      (a.nim === profile.nim || a.nim === lookupNim) &&
      a.status === 'terverifikasi'
  );

  const updatedPortfolios = portfolios.map((p) => {
    if (p.nim === lookupNim || p.nim === '11220930000014') {
      return {
        ...p,
        nim: profile.nim,
        name: profile.name,
        prodi: profile.prodi,
        bio: profile.bio,
        hasPhoto: profile.hasPhoto,
        photoUrl: profile.photoUrl,
        isPublic: profile.isPublic,
        verifiedCount: Math.max(2, liveVerified.length + 4),
        highlight: liveVerified[0] ? liveVerified[0].title : p.highlight,
      };
    }
    return p;
  });

  return { updatedPortfolios, updatedAchievements };
}