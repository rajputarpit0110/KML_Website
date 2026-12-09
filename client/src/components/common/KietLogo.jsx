/** Official KIET Deemed to be University logo (from kiet.edu). */
export default function KietLogo({ variant = 'full', className = '', rounded = true }) {
  const src = variant === 'emblem' ? '/kiet-emblem.png' : '/kiet-logo.png';
  return (
    <img
      src={src}
      alt="KIET Deemed to be University logo"
      className={`object-contain bg-white ${rounded ? 'rounded-lg' : ''} ${className}`}
      draggable="false"
    />
  );
}
