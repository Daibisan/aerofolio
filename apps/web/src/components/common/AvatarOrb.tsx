import { getInitials } from '../../utils/portfolioHelpers';

interface AvatarOrbProps {
  name: string;
  hasPhoto: boolean;
  photoUrl?: string;
  avatarSvg?: string;
  orbGradient?: string;
  sizeClass?: string;
  textSizeClass?: string;
}

export function AvatarOrb({
  name,
  hasPhoto,
  photoUrl,
  avatarSvg,
  orbGradient = 'from-[#38BDF8] via-[#005EA8] to-[#004A85]',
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
      className={`aero-orb-icon ${sizeClass} bg-gradient-to-b ${orbGradient} text-white font-bold ${textSizeClass} shrink-0 border border-white/80`}
    >
      {getInitials(name)}
    </div>
  );
}