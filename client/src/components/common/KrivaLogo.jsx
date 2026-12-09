export default function KrivaLogo({
  logoUrl = '',
  clubName = 'KRIVA ML Society',
  shortName = 'KML',
  dark = false,
  size = 'md',
  showText = true,
}) {
  const boxSizes = {
    sm: 'w-11 h-11',
    md: 'w-12 h-12 sm:w-14 sm:h-14',
    lg: 'w-20 h-20 sm:w-24 sm:h-24',
  };

  const resolvedLogo = logoUrl || '/kriva-logo.jpg';

  return (
    <div className="inline-flex items-center gap-3.5 select-none">
      <img
        src={resolvedLogo}
        alt={`${clubName} official logo`}
        className={`${boxSizes[size]} object-contain rounded-xl bg-white p-0.5 border border-zinc-200 shadow-sm shrink-0`}
      />

      {showText && (
        <div className="flex flex-col leading-tight">
          <div className="flex items-center gap-2">
            <span
              className={`font-display font-bold tracking-tight text-lg sm:text-xl ${
                dark ? 'text-white' : 'text-[#09090B]'
              }`}
            >
              {clubName}
            </span>
            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-red-700 text-white shadow-sm">
              {shortName}
            </span>
          </div>
          <span
            className={`text-[11px] sm:text-xs font-mono uppercase tracking-wider mt-0.5 ${
              dark ? 'text-zinc-300' : 'text-zinc-600'
            }`}
          >
            CREATE • LEARN • EVOLVE
          </span>
        </div>
      )}
    </div>
  );
}
