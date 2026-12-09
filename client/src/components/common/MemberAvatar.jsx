import { useState } from 'react';

const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'KM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export default function MemberAvatar({ name, photoUrl, size = 'md', className = '' }) {
  const [imgError, setImgError] = useState(false);

  const sizeMap = {
    sm: 'w-10 h-10 text-xs',
    md: 'w-16 h-16 text-lg',
    lg: 'w-20 h-20 text-xl',
  };

  if (photoUrl && !imgError) {
    return (
      <img
        src={photoUrl}
        alt={name}
        onError={() => setImgError(true)}
        className={`${sizeMap[size]} rounded-xl object-cover border border-zinc-200 bg-zinc-100 shrink-0 ${className}`}
        loading="lazy"
      />
    );
  }

  return (
    <div
      className={`${sizeMap[size]} rounded-xl bg-gradient-to-br from-[#09090B] via-[#18181B] to-[#7F1D1D] text-white font-display font-bold flex items-center justify-center border border-red-600/30 shadow-inner shrink-0 select-none ${className}`}
      aria-label={`${name} avatar`}
    >
      {getInitials(name)}
    </div>
  );
}
