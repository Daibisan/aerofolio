import { getInitials } from '../../utils/portfolioHelpers';

interface AvatarOrbProps {
  name: string;
  hasPhoto: boolean;
  photoUrl?: string;
  avatarSvg?: string;
  orbGradient?: string;
  seed?: string;
  sizeClass?: string;
  textSizeClass?: string;
}

export const ORB_GRADIENTS = [
  'linear-gradient(180deg, #38BDF8 0%, #005EA8 55%, #004A85 100%)', // Biru Aero
  'linear-gradient(180deg, #34D399 0%, #1B7A2F 55%, #136124 100%)', // Hijau Eco
  'linear-gradient(180deg, #22D3EE 0%, #007791 55%, #00576B 100%)', // Cyan
  'linear-gradient(180deg, #60A5FA 0%, #1D4ED8 55%, #1E3A8A 100%)', // Royal Blue
  'linear-gradient(180deg, #2DD4BF 0%, #0F766E 55%, #115E59 100%)', // Teal
  'linear-gradient(180deg, #38BDF8 0%, #0284C7 55%, #0369A1 100%)', // Sky Blue
];

export function pickOrbGradient(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  return ORB_GRADIENTS[Math.abs(hash) % ORB_GRADIENTS.length];
}

function resolveOrbBackground(orbGradient?: string, fallbackSeed = ''): string {
  if (!orbGradient) {
    return fallbackSeed ? pickOrbGradient(fallbackSeed) : ORB_GRADIENTS[0];
  }
  if (orbGradient.includes('gradient(')) return orbGradient;

  const fromMatch = orbGradient.match(/from-\[([^\]]+)\]/);
  const viaMatch = orbGradient.match(/via-\[([^\]]+)\]/);
  const toMatch = orbGradient.match(/to-\[([^\]]+)\]/);

  if (fromMatch && toMatch) {
    return viaMatch
      ? `linear-gradient(180deg, ${fromMatch[1]} 0%, ${viaMatch[1]} 55%, ${toMatch[1]} 100%)`
      : `linear-gradient(180deg, ${fromMatch[1]} 0%, ${toMatch[1]} 100%)`;
  }

  return fallbackSeed ? pickOrbGradient(fallbackSeed) : ORB_GRADIENTS[0];
}

export function AvatarOrb({
  name,
  hasPhoto,
  photoUrl,
  avatarSvg,
  orbGradient,
  seed,
  sizeClass = 'w-12 h-12',
  textSizeClass = 'text-base',
}: AvatarOrbProps) {
  if (hasPhoto && photoUrl) {
    return (
      <div className={`aero-photo-avatar ${sizeClass} shrink-0`}>
        <img
          src={photoUrl}
          alt={name}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  if (hasPhoto && avatarSvg) {
    return (
      <div
        className={`aero-photo-avatar ${sizeClass} shrink-0`}
        dangerouslySetInnerHTML={{ __html: avatarSvg }}
      />
    );
  }

  return (
    <div
      style={{ background: resolveOrbBackground(orbGradient, seed || name) }}
      className={`aero-orb-icon ${sizeClass} text-white font-bold ${textSizeClass} shrink-0 border border-white/80 shadow-md`}
    >
      {getInitials(name)}
    </div>
  );
}