import { useMemo } from 'react';

/* ------------------------------------------------------------------ */
/*  Reindeer (faces right). Legs gallop via CSS (.gallop-a / .gallop-b) */
/* ------------------------------------------------------------------ */
function Reindeer({ x = 0, y = 0, leader = false, delay = 0 }) {
  const style = { animationDelay: `${delay}s` };
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* back legs */}
      <path className="gallop-b" style={style} d="M10 30 l-4 11 l3 10" stroke="#5b3a22" strokeWidth="3.4" fill="none" strokeLinecap="round" />
      <path className="gallop-a" style={style} d="M16 31 l-2 11 l4 9" stroke="#6b4428" strokeWidth="3.4" fill="none" strokeLinecap="round" />
      {/* tail */}
      <path d="M-1 20 q-7 -3 -6 -10 q5 2 8 6z" fill="#f3e6d3" />
      {/* body */}
      <ellipse cx="22" cy="23" rx="24" ry="11" fill="#8a5a33" />
      <ellipse cx="22" cy="28" rx="16" ry="5" fill="#c9a27a" opacity="0.55" />
      {/* front legs */}
      <path className="gallop-a" style={style} d="M36 30 l7 9 l-1 11" stroke="#5b3a22" strokeWidth="3.4" fill="none" strokeLinecap="round" />
      <path className="gallop-b" style={style} d="M40 29 l5 10 l2 10" stroke="#6b4428" strokeWidth="3.4" fill="none" strokeLinecap="round" />
      {/* neck + head */}
      <path d="M36 16 L48 -1 L57 2 L46 24 Z" fill="#8a5a33" />
      <ellipse cx="57" cy="0" rx="10" ry="6.5" fill="#8a5a33" transform="rotate(12 57 0)" />
      <ellipse cx="50" cy="-5" rx="3.2" ry="1.8" fill="#6b4428" transform="rotate(-30 50 -5)" />
      <circle cx="58" cy="-2" r="1.3" fill="#111" />
      {/* antlers */}
      <path d="M52 -6 l-5 -12 m2.5 6 l-6 -3 m8.5 -2 l1 -6 M56 -6 l3 -13 m-1.5 6 l6 -2 m-5.5 -1 l-1 -5" stroke="#d8c3a5" strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* nose */}
      <circle cx="67" cy="3" r={leader ? 3.6 : 2.4} fill={leader ? '#ff2d2d' : '#3b2414'} className={leader ? 'rudolph-nose' : ''} />
      {/* harness */}
      <path d="M38 14 q-2 10 2 20" stroke="#c1121f" strokeWidth="3" fill="none" />
      <circle cx="39" cy="24" r="1.8" fill="#f4c542" />
    </g>
  );
}

/* ------------------------------------------------------------------ */
/*  Santa + sleigh + two reindeer                                      */
/* ------------------------------------------------------------------ */
export function SantaSleigh({ className = '' }) {
  return (
    <svg viewBox="-20 -40 460 180" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="sleighGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffd86b" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#ffd86b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sleighBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e0242f" />
          <stop offset="100%" stopColor="#8f0d16" />
        </linearGradient>
      </defs>

      {/* magic trail */}
      <g className="sleigh-trail">
        {[...Array(9)].map((_, i) => (
          <circle
            key={i}
            cx={-4 - i * 16}
            cy={108 + Math.sin(i) * 6}
            r={3.2 - i * 0.3}
            fill="#ffe08a"
            className="trail-dot"
            style={{ animationDelay: `${i * 0.12}s` }}
          />
        ))}
      </g>

      {/* reins */}
      <path d="M124 36 Q200 40 228 70 M124 36 Q250 30 338 56" stroke="#f4c542" strokeWidth="1.4" fill="none" />

      <Reindeer x={190} y={68} delay={0.15} />
      <Reindeer x={300} y={52} leader />

      {/* gift sack */}
      <path d="M26 46 Q20 12 46 8 Q74 12 70 46 Z" fill="#7c4a2d" />
      <rect x="36" y="-2" width="14" height="14" rx="2" fill="#22c55e" transform="rotate(-12 43 5)" />
      <rect x="50" y="-6" width="13" height="16" rx="2" fill="#3b82f6" transform="rotate(10 56 2)" />
      <rect x="55.5" y="-6" width="2.5" height="16" fill="#fde68a" transform="rotate(10 56 2)" />
      <path d="M30 22 Q48 28 66 22" stroke="#5a3420" strokeWidth="2" fill="none" />

      {/* santa */}
      <ellipse cx="96" cy="40" rx="20" ry="22" fill="#d01c28" />
      <rect x="76" y="42" width="40" height="6" fill="#111" />
      <rect x="93" y="41" width="8" height="8" rx="1" fill="none" stroke="#f4c542" strokeWidth="1.8" />
      <path d="M86 18 Q98 48 112 18 Z" fill="#fff" />
      <circle cx="99" cy="13" r="9" fill="#f6c9a4" />
      <circle cx="103" cy="11" r="1.2" fill="#222" />
      <circle cx="106" cy="15" r="2" fill="#f19a85" />
      <path d="M88 8 Q94 -16 118 -6 L108 6 Z" fill="#d01c28" />
      <rect x="86" y="4" width="24" height="6" rx="3" fill="#fff" />
      <circle cx="119" cy="-6" r="4.2" fill="#fff" />
      <path d="M108 30 Q118 32 124 36" stroke="#d01c28" strokeWidth="7" fill="none" strokeLinecap="round" />
      <circle cx="125" cy="36" r="4" fill="#fff" />

      {/* sleigh */}
      <path d="M22 66 Q20 40 42 40 L108 40 Q128 40 134 60 L142 92 Q144 102 132 102 L40 102 Q22 102 22 84 Z" fill="url(#sleighBody)" stroke="#f4c542" strokeWidth="2.5" />
      <path d="M22 66 Q4 60 8 44 Q12 32 26 40" stroke="#f4c542" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M40 72 Q80 60 126 72" stroke="#f4c542" strokeWidth="1.6" fill="none" opacity="0.8" />
      <circle cx="82" cy="84" r="5" fill="#f4c542" />
      <path d="M12 120 L144 120 Q164 120 166 106 Q167 96 158 96" stroke="#f4c542" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M46 102 L46 120 M122 102 L122 120" stroke="#f4c542" strokeWidth="3" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Christmas tree with twinkling lights (.tree-light) and star        */
/* ------------------------------------------------------------------ */
const LIGHT_COLORS = ['#ff4d4d', '#ffd84d', '#4dd2ff', '#7dff7a', '#ff7ae0', '#ffffff'];

export function ChristmasTree({ className = '' }) {
  const lights = useMemo(() => {
    const rows = [
      { y: 128, x1: 108, x2: 192, n: 4 },
      { y: 192, x1: 86, x2: 214, n: 6 },
      { y: 268, x1: 66, x2: 234, n: 7 },
      { y: 334, x1: 48, x2: 252, n: 9 },
    ];
    const out = [];
    rows.forEach((r, ri) => {
      for (let i = 0; i < r.n; i++) {
        const t = r.n === 1 ? 0.5 : i / (r.n - 1);
        out.push({
          x: r.x1 + (r.x2 - r.x1) * t,
          y: r.y + Math.sin(t * Math.PI) * 10,
          c: LIGHT_COLORS[(i + ri * 2) % LIGHT_COLORS.length],
        });
      }
    });
    return out;
  }, []);

  const ornaments = [
    { x: 140, y: 100, c: '#ef4444' }, { x: 170, y: 160, c: '#f59e0b' }, { x: 118, y: 168, c: '#3b82f6' },
    { x: 190, y: 236, c: '#ec4899' }, { x: 102, y: 236, c: '#eab308' }, { x: 150, y: 222, c: '#ef4444' },
    { x: 80, y: 306, c: '#22d3ee' }, { x: 220, y: 300, c: '#ef4444' }, { x: 152, y: 300, c: '#a855f7' },
  ];

  return (
    <svg viewBox="0 0 300 400" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="treeGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2f9e5b" />
          <stop offset="100%" stopColor="#0b3d24" />
        </linearGradient>
        <radialGradient id="starGlow">
          <stop offset="0%" stopColor="#fff6c2" stopOpacity="1" />
          <stop offset="40%" stopColor="#ffd84d" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#ffd84d" stopOpacity="0" />
        </radialGradient>
        <filter id="lightBlur" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>

      <rect x="132" y="350" width="36" height="40" rx="3" fill="#5b3a22" />

      <path d="M150 220 L26 352 Q150 378 274 352 Z" fill="url(#treeGrad)" />
      <path d="M150 150 L46 292 Q150 312 254 292 Z" fill="url(#treeGrad)" />
      <path d="M150 90 L68 212 Q150 228 232 212 Z" fill="url(#treeGrad)" />
      <path d="M150 40 L92 140 Q150 152 208 140 Z" fill="url(#treeGrad)" />

      {/* snow caps */}
      <path d="M40 346 Q70 336 96 348 Q130 340 160 352 Q196 340 228 350 Q250 342 266 350 Q150 372 34 352 Z" fill="#eaf4ff" opacity="0.9" />
      <path d="M58 288 Q90 278 118 290 Q150 282 182 292 Q216 280 244 290 Q150 308 60 292 Z" fill="#eaf4ff" opacity="0.85" />
      <path d="M78 208 Q104 200 130 210 Q158 202 186 212 Q208 202 224 210 Q150 226 80 212 Z" fill="#eaf4ff" opacity="0.8" />
      <path d="M100 136 Q122 130 144 140 Q168 130 200 138 Q150 150 102 140 Z" fill="#eaf4ff" opacity="0.8" />

      {/* garland */}
      <path d="M104 126 Q150 146 196 126 M82 190 Q150 214 218 190 M62 266 Q150 290 238 266 M44 332 Q150 356 256 332" stroke="#f4c542" strokeWidth="2" fill="none" strokeDasharray="2 5" strokeLinecap="round" />

      {ornaments.map((o, i) => (
        <g key={i} className="tree-ornament">
          <circle cx={o.x} cy={o.y} r="7" fill={o.c} />
          <circle cx={o.x - 2.2} cy={o.y - 2.4} r="2" fill="#fff" opacity="0.6" />
        </g>
      ))}

      {lights.map((l, i) => (
        <g key={i} className="tree-light">
          <circle cx={l.x} cy={l.y} r="6" fill={l.c} filter="url(#lightBlur)" opacity="0.9" />
          <circle cx={l.x} cy={l.y} r="2.8" fill={l.c} />
        </g>
      ))}

      {/* star */}
      <circle cx="150" cy="36" r="34" fill="url(#starGlow)" className="tree-star-glow" />
      <path
        className="tree-star"
        d="M150 12 L157 30 L176 31 L161 43 L166 62 L150 51 L134 62 L139 43 L124 31 L143 30 Z"
        fill="#ffd84d"
        stroke="#fff3b0"
        strokeWidth="1.5"
      />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Gift box                                                           */
/* ------------------------------------------------------------------ */
export function GiftBox({ color = '#dc2626', ribbon = '#fde047', className = '', style }) {
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} aria-hidden="true">
      <rect x="12" y="42" width="76" height="54" rx="4" fill={color} />
      <rect x="12" y="42" width="38" height="54" rx="4" fill="#000" opacity="0.12" />
      <rect x="6" y="30" width="88" height="16" rx="3" fill={color} />
      <rect x="6" y="40" width="88" height="6" fill="#000" opacity="0.15" />
      <rect x="44" y="30" width="12" height="66" fill={ribbon} />
      <path d="M50 30 C34 8 18 18 30 28 C36 32 44 31 50 30 Z" fill={ribbon} />
      <path d="M50 30 C66 8 82 18 70 28 C64 32 56 31 50 30 Z" fill={ribbon} />
      <circle cx="50" cy="29" r="5" fill={ribbon} stroke="#000" strokeOpacity="0.15" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Snowman                                                            */
/* ------------------------------------------------------------------ */
export function Snowman({ className = '' }) {
  return (
    <svg viewBox="0 0 160 240" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="snowBall" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#bcd3ea" />
        </radialGradient>
      </defs>
      <path d="M40 128 L6 96 M14 104 L2 104 M120 128 L154 92 M146 100 L158 98" stroke="#6b4428" strokeWidth="4" strokeLinecap="round" />
      <circle cx="80" cy="190" r="48" fill="url(#snowBall)" />
      <circle cx="80" cy="122" r="36" fill="url(#snowBall)" />
      <circle cx="80" cy="66" r="28" fill="url(#snowBall)" />
      <circle cx="80" cy="112" r="3.5" fill="#1f2937" />
      <circle cx="80" cy="128" r="3.5" fill="#1f2937" />
      <circle cx="80" cy="176" r="4" fill="#1f2937" />
      <circle cx="70" cy="60" r="3.2" fill="#111" />
      <circle cx="90" cy="60" r="3.2" fill="#111" />
      <path d="M80 68 L104 74 L80 74 Z" fill="#f97316" />
      <path d="M68 80 Q80 88 92 80" stroke="#111" strokeWidth="2" fill="none" strokeLinecap="round" strokeDasharray="1 4" />
      <path d="M52 92 Q80 104 108 92 L108 100 Q80 112 52 100 Z" fill="#dc2626" />
      <path d="M96 98 L104 130 L114 126 L104 96 Z" fill="#b91c1c" />
      <rect x="54" y="38" width="52" height="7" rx="2" fill="#111" />
      <rect x="62" y="8" width="36" height="34" rx="3" fill="#111" />
      <rect x="62" y="30" width="36" height="6" fill="#dc2626" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  String lights across the top                                       */
/* ------------------------------------------------------------------ */
export function StringLights({ count = 24, className = '' }) {
  const bulbs = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const t = (i + 0.5) / count;
        // three sagging arcs
        const local = (t * 3) % 1;
        return {
          left: t * 100,
          top: Math.sin(local * Math.PI) * 26 + 4,
          c: LIGHT_COLORS[i % 5],
          d: (i % 6) * 0.25,
        };
      }),
    [count]
  );

  return (
    <div className={`relative h-14 w-full pointer-events-none ${className}`} aria-hidden="true">
      <svg viewBox="0 0 300 40" preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
        <path
          d="M0 4 Q50 60 100 4 Q150 60 200 4 Q250 60 300 4"
          stroke="#1f2937"
          strokeWidth="1.2"
          fill="none"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {bulbs.map((b, i) => (
        <span
          key={i}
          className="string-bulb"
          style={{ left: `${b.left}%`, top: `${b.top}px`, '--bulb': b.c, animationDelay: `${b.d}s` }}
        />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Snowy ground / hills                                               */
/* ------------------------------------------------------------------ */
export function SnowGround({ className = '' }) {
  return (
    <svg viewBox="0 0 1440 220" preserveAspectRatio="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="hillBack" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9fb6d6" />
          <stop offset="100%" stopColor="#5c7398" />
        </linearGradient>
        <linearGradient id="hillFront" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#cfe0f3" />
        </linearGradient>
      </defs>
      <path d="M0 110 Q180 40 360 96 T720 84 T1080 70 T1440 96 L1440 220 L0 220 Z" fill="url(#hillBack)" opacity="0.55" />
      <path d="M0 150 Q240 96 480 140 T960 130 T1440 136 L1440 220 L0 220 Z" fill="url(#hillFront)" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Twinkling star field                                               */
/* ------------------------------------------------------------------ */
export function StarField({ count = 90 }) {
  const stars = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        top: Math.random() * 70,
        left: Math.random() * 100,
        size: Math.random() * 2 + 0.6,
        delay: Math.random() * 4,
        dur: 2 + Math.random() * 3,
      })),
    [count]
  );
  return (
    <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
      {stars.map((s, i) => (
        <span
          key={i}
          className="twinkle-star"
          style={{
            top: `${s.top}%`,
            left: `${s.left}%`,
            width: s.size,
            height: s.size,
            animationDelay: `${s.delay}s`,
            animationDuration: `${s.dur}s`,
          }}
        />
      ))}
    </div>
  );
}
