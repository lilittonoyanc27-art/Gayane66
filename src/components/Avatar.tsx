import { CLOTHES } from '../data/clothes';
import type { Outfit } from '../core/store';

const color = (id: string) => CLOTHES.find((c) => c.id === id)?.color ?? '#f9a8d4';

/** Gayane — layered SVG character whose clothes, hair and accessories change. */
export function Avatar({ outfit, size = 160, pose = 0, className = '' }: { outfit: Outfit; size?: number; pose?: number; className?: string }) {
  const top = color(outfit.top), bottom = color(outfit.bottom), shoes = color(outfit.shoes);
  const isSkirt = /falda/.test(outfit.bottom);
  const armL = [-20, -150, -60, 20, -100][pose % 5];
  const armR = [20, 150, 60, -20, 100][pose % 5];
  const hc = outfit.hairColor;
  return (
    <svg viewBox="0 0 120 220" width={size * 0.55} height={size} className={className} aria-label="Gayane">
      <defs>
        <linearGradient id="shine" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".35" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
      </defs>
      <ellipse cx="60" cy="214" rx="32" ry="5" fill="#a855f7" opacity=".15" />
      {/* hair back */}
      {outfit.hair === 0 && <path d="M32 40 Q30 100 40 110 L80 110 Q90 100 88 40 Z" fill={hc} />}
      {outfit.hair === 3 && <path d="M28 38 Q20 90 36 104 Q60 112 84 104 Q100 90 92 38 Z" fill={hc} />}
      {/* legs */}
      <rect x="47" y="150" width="9" height="52" rx="4" fill={outfit.skin} />
      <rect x="64" y="150" width="9" height="52" rx="4" fill={outfit.skin} />
      {!isSkirt && <><rect x="45" y="128" width="13" height="70" rx="5" fill={bottom} /><rect x="62" y="128" width="13" height="70" rx="5" fill={bottom} /></>}
      {/* shoes */}
      <path d="M42 200 h16 v8 h-20 q0 -6 4 -8z" fill={shoes} stroke="#0002" />
      <path d="M62 200 h16 q4 2 4 8 h-20z" fill={shoes} stroke="#0002" />
      {/* arms */}
      <g transform={`rotate(${armL} 40 80)`}><rect x="34" y="78" width="10" height="44" rx="5" fill={top} /><circle cx="39" cy="124" r="5" fill={outfit.skin} /></g>
      <g transform={`rotate(${armR} 80 80)`}><rect x="76" y="78" width="10" height="44" rx="5" fill={top} /><circle cx="81" cy="124" r="5" fill={outfit.skin} /></g>
      {/* body */}
      <path d="M42 74 Q60 68 78 74 L80 132 L40 132 Z" fill={top} stroke="#0001" />
      <path d="M42 74 Q60 68 78 74 L80 132 L40 132 Z" fill="url(#shine)" />
      {isSkirt && <path d="M40 126 L80 126 L92 162 Q60 170 28 162 Z" fill={bottom} stroke="#0001" />}
      {/* neck & head */}
      <rect x="55" y="60" width="10" height="14" fill={outfit.skin} />
      <ellipse cx="60" cy="44" rx="22" ry="25" fill={outfit.skin} />
      {/* face */}
      <ellipse cx="52" cy="46" rx="2.6" ry="3.4" fill="#3b2150" />
      <ellipse cx="68" cy="46" rx="2.6" ry="3.4" fill="#3b2150" />
      <circle cx="53" cy="45" r="0.9" fill="#fff" /><circle cx="69" cy="45" r="0.9" fill="#fff" />
      <path d="M48 40 q4 -3 8 0 M64 40 q4 -3 8 0" stroke="#3b2150" strokeWidth="1.3" fill="none" />
      <ellipse cx="47" cy="53" rx="4" ry="2.4" fill="#f472b6" opacity=".45" />
      <ellipse cx="73" cy="53" rx="4" ry="2.4" fill="#f472b6" opacity=".45" />
      <path d="M54 57 q6 5 12 0" stroke="#be185d" strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* hair front */}
      <path d="M37 42 Q38 16 60 16 Q84 16 84 42 Q74 28 60 30 Q46 28 37 42Z" fill={hc} />
      {outfit.hair === 1 && <path d="M80 30 Q104 40 96 80 Q92 60 82 46Z" fill={hc} />}
      {outfit.hair === 2 && <circle cx="60" cy="14" r="10" fill={hc} />}
      {outfit.hair === 3 && <g fill={hc}><circle cx="36" cy="34" r="7" /><circle cx="84" cy="34" r="7" /><circle cx="60" cy="18" r="8" /></g>}
      {/* accessories */}
      {outfit.acc === 'bufanda' && <path d="M44 68 Q60 78 76 68 L78 76 Q60 86 42 76Z M66 76 l6 26 l-8 0 z" fill="#f472b6" />}
      {outfit.acc === 'collar' && <path d="M48 72 Q60 84 72 72" stroke="#fff" strokeWidth="3" strokeDasharray="1 3" strokeLinecap="round" fill="none" />}
      {outfit.acc === 'gorro' && <g><path d="M36 34 Q36 6 60 6 Q84 6 84 34Z" fill="#a78bfa" /><circle cx="60" cy="4" r="6" fill="#fff" /><rect x="35" y="30" width="50" height="7" rx="3" fill="#ede9fe" /></g>}
      {outfit.acc === 'flor' && <g><circle cx="80" cy="24" r="6" fill="#ef4444" /><circle cx="80" cy="24" r="2" fill="#fcd34d" /></g>}
      {outfit.acc === 'gafas' && <g fill="#111827"><rect x="45" y="41" width="12" height="8" rx="3" /><rect x="63" y="41" width="12" height="8" rx="3" /><rect x="57" y="43" width="6" height="2" /></g>}
      {outfit.acc === 'corona' && <path d="M44 20 L48 6 L54 16 L60 2 L66 16 L72 6 L76 20Z" fill="#f5c542" stroke="#d9a521" />}
    </svg>
  );
}
