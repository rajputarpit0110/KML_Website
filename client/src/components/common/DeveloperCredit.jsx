import { Github, Linkedin, Code2 } from 'lucide-react';

export const DEVELOPER = {
  name: 'Arpit Rajput',
  role: 'Full-stack developer · KRIVA ML Society',
  avatar: '/arpit-avatar.jpg',
  portrait: '/arpit-portrait.jpg',
  github: 'https://github.com/rajputarpit0110',
  linkedin: 'https://www.linkedin.com/in/arpit-rajput-272296365/',
};

/**
 * "Designed & made by" credit card for the footers.
 * Hovering the avatar shows a larger portrait.
 */
export default function DeveloperCredit({ dark = false }) {
  const linkBase =
    'inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all hover:-translate-y-0.5';

  return (
    <div
      className={`relative flex flex-col sm:flex-row items-center gap-5 rounded-3xl p-5 sm:p-6 ${
        dark
          ? 'bg-white/5 ring-1 ring-white/10 backdrop-blur text-white'
          : 'bg-gradient-to-r from-zinc-50 via-white to-red-50/60 ring-1 ring-zinc-200 text-[#09090B]'
      }`}
    >
      {/* avatar + portrait popover */}
      <div className="group relative shrink-0">
        <div className="p-[3px] rounded-full bg-gradient-to-tr from-red-700 via-orange-500 to-sky-400 shadow-lg shadow-red-900/20">
          <img
            src={DEVELOPER.avatar}
            alt={`${DEVELOPER.name}, developer of this website`}
            className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover object-top border-2 border-white"
            loading="lazy"
          />
        </div>
        <span className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-emerald-500 ring-2 ring-white" aria-hidden="true" />

        <div
          className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-4 w-52 origin-bottom scale-75 opacity-0 transition-all duration-300 group-hover:scale-100 group-hover:opacity-100 z-30 hidden sm:block"
          aria-hidden="true"
        >
          <div className="rounded-2xl overflow-hidden ring-4 ring-white shadow-2xl">
            <img src={DEVELOPER.portrait} alt="" className="w-full h-64 object-cover object-top" loading="lazy" />
          </div>
        </div>
      </div>

      <div className="flex-1 text-center sm:text-left">
        <p className={`text-[11px] font-mono uppercase tracking-[0.25em] ${dark ? 'text-sky-300' : 'text-red-700'}`}>
          <Code2 className="inline w-3.5 h-3.5 -mt-0.5 mr-1" />
          Designed &amp; made by
        </p>
        <h4 className="mt-1 font-display font-bold text-2xl tracking-tight">{DEVELOPER.name}</h4>
        <p className={`text-sm ${dark ? 'text-zinc-400' : 'text-zinc-500'}`}>{DEVELOPER.role}</p>
      </div>

      <div className="flex flex-wrap justify-center gap-2.5">
        <a
          href={DEVELOPER.github}
          target="_blank"
          rel="noopener noreferrer"
          className={`${linkBase} ${
            dark ? 'bg-white text-[#0b1226] hover:bg-zinc-100' : 'bg-[#09090B] text-white hover:bg-zinc-800'
          } shadow-md`}
          aria-label={`${DEVELOPER.name} on GitHub`}
        >
          <Github className="w-4 h-4" /> GitHub
        </a>
        <a
          href={DEVELOPER.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          className={`${linkBase} bg-[#0A66C2] text-white hover:bg-[#0958a8] shadow-md shadow-blue-900/20`}
          aria-label={`${DEVELOPER.name} on LinkedIn`}
        >
          <Linkedin className="w-4 h-4" /> LinkedIn
        </a>
      </div>
    </div>
  );
}
