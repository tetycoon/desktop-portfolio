import { BRAND } from './academyData';

// All icons render into a square box and scale with their container (width/height 100%).
// They are drawn originals — a squircle "app tile" with a glossy top light, like desktop apps.

const Tile = ({ children, className = '', style }) => (
  <div
    className={`relative h-full w-full overflow-hidden rounded-[22.5%] shadow-[0_6px_14px_-4px_rgba(0,0,0,.35),inset_0_0_0_.5px_rgba(255,255,255,.35)] ${className}`}
    style={style}
  >
    {children}
    <div className="pointer-events-none absolute inset-0 rounded-[22.5%] bg-gradient-to-b from-white/25 via-transparent to-black/5" />
  </div>
);

export const AcademyIcon = () => (
  <Tile className="bg-gradient-to-b from-white to-slate-100 dark:from-slate-800 dark:to-slate-900">
    <img
      src={BRAND.logo}
      alt=""
      draggable="false"
      className="absolute inset-[13%] h-[74%] w-[74%] object-contain"
    />
  </Tile>
);

export const PhotosIcon = () => {
  const petals = ['#F59E0B', '#FB923C', '#F43F5E', '#C026D3', '#7C3AED', '#3B82F6', '#14B8A6', '#84CC16'];
  return (
    <Tile className="bg-white">
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
        {petals.map((c, i) => (
          <ellipse
            key={c}
            cx="50"
            cy="31"
            rx="11"
            ry="19"
            fill={c}
            opacity=".85"
            style={{ mixBlendMode: 'multiply' }}
            transform={`rotate(${i * 45} 50 50)`}
          />
        ))}
      </svg>
    </Tile>
  );
};

export const InstagramIcon = () => (
  <Tile
    style={{
      background:
        'radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285AEB 90%)',
    }}
  >
    <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" fill="none" stroke="#fff" strokeWidth="7">
      <rect x="22" y="22" width="56" height="56" rx="17" />
      <circle cx="50" cy="50" r="13.5" />
      <circle cx="66.5" cy="33.5" r="3.5" fill="#fff" stroke="none" />
    </svg>
  </Tile>
);

export const MessagesIcon = () => (
  <Tile className="bg-gradient-to-b from-[#6CF47F] to-[#0CBD2A]">
    <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
      <path
        d="M50 22c-19.9 0-36 12.8-36 28.6 0 9 5.3 17.1 13.6 22.3-.6 4.4-2.9 8.6-6.4 11.5 6.8.3 13.2-2.1 17.8-6.4 3.5.8 7.2 1.2 11 1.2 19.9 0 36-12.8 36-28.6S69.9 22 50 22z"
        fill="#fff"
      />
    </svg>
  </Tile>
);

export const WebsiteIcon = () => (
  <Tile className="bg-gradient-to-b from-white to-slate-200">
    <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
      <defs>
        <radialGradient id="tt-web-face" cx="50%" cy="38%" r="62%">
          <stop offset="0" stopColor="#72DEFF" />
          <stop offset="1" stopColor="#2F5BFF" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="36" fill="url(#tt-web-face)" />
      {Array.from({ length: 24 }).map((_, i) => (
        <line key={i} x1="50" y1="17" x2="50" y2={i % 2 ? 21 : 24} stroke="#fff" strokeOpacity=".75" strokeWidth="1.4" transform={`rotate(${i * 15} 50 50)`} />
      ))}
      <path d="M50 50 64 30 54 54z" fill="#FF3B30" />
      <path d="M50 50 36 70 46 46z" fill="#fff" />
    </svg>
  </Tile>
);

/** Browser app — an original compass-style dial (drawn here, not Apple artwork). */
export const SafariIcon = () => (
  <Tile className="bg-gradient-to-b from-white to-[#e4e8ee]">
    <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
      <defs>
        <radialGradient id="tt-safari-face" cx="50%" cy="30%" r="75%">
          <stop offset="0" stopColor="#5fd4ff" />
          <stop offset=".55" stopColor="#1f8bff" />
          <stop offset="1" stopColor="#1453e0" />
        </radialGradient>
        <linearGradient id="tt-safari-rim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#c9d0da" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="40" fill="url(#tt-safari-rim)" />
      <circle cx="50" cy="50" r="37" fill="url(#tt-safari-face)" />
      {Array.from({ length: 48 }).map((_, i) => (
        <line key={i} x1="50" y1="15.5" x2="50" y2={i % 4 === 0 ? 21 : 18.5} stroke="#fff" strokeOpacity={i % 4 === 0 ? 0.95 : 0.6} strokeWidth={i % 4 === 0 ? 1.4 : 0.9} strokeLinecap="round" transform={`rotate(${i * 7.5} 50 50)`} />
      ))}
      <g transform="rotate(45 50 50)">
        <path d="M50 24 55 50H45z" fill="#ff3b30" />
        <path d="M50 76 45 50h10z" fill="#f4f6f9" />
        <path d="M50 24 50 50H45z" fill="#000" opacity=".12" />
        <path d="M50 76 50 50h5z" fill="#000" opacity=".12" />
      </g>
      <circle cx="50" cy="50" r="2.6" fill="#fff" stroke="#9aa6b5" strokeWidth=".8" />
    </svg>
  </Tile>
);

export const MailIcon = () => (
  <Tile className="bg-gradient-to-b from-[#4FC3FF] to-[#1E6BFF]">
    <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
      <rect x="20" y="30" width="60" height="42" rx="6" fill="#fff" />
      <path d="M22 33 50 54 78 33" fill="none" stroke="#7FB6FF" strokeWidth="4" strokeLinejoin="round" />
    </svg>
  </Tile>
);

export const ProjectsIcon = () => (
  <Tile className="bg-gradient-to-b from-[#3a4256] to-[#141824]">
    <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" strokeLinejoin="round">
      <path d="M0 30h100M0 50h100M0 70h100M30 0v100M50 0v100M70 0v100" stroke="#5B8CFF" strokeOpacity=".18" strokeWidth="1" />
      <path d="M50 58 20 44l30-14 30 14z" fill="#38B6FF" opacity=".55" transform="translate(0 16)" />
      <path d="M50 58 20 44l30-14 30 14z" fill="#5373FF" opacity=".8" transform="translate(0 8)" />
      <path d="M50 58 20 44l30-14 30 14z" fill="#fff" />
    </svg>
  </Tile>
);

// ── Social shortcuts (brand-colour tiles) ──
export const LinkedInIcon = () => (
  <Tile className="bg-[#0A66C2]">
    <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" fill="#fff">
      <rect x="24" y="41" width="12" height="36" rx="1.5" />
      <circle cx="30" cy="28" r="7" />
      <path d="M45 41h11.5v5c2.4-3.8 6.7-6 12-6C77 40 80 45.5 80 54v23H68V56.5c0-4.6-1.6-7.3-5.6-7.3-4.3 0-6.4 3-6.4 7.6V77H45z" />
    </svg>
  </Tile>
);

export const YouTubeIcon = () => (
  <Tile className="bg-white">
    <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
      <rect x="15" y="28" width="70" height="46" rx="14" fill="#FF0000" />
      <path d="M44 40v22l19-11z" fill="#fff" />
    </svg>
  </Tile>
);

export const FacebookIcon = () => (
  <Tile className="bg-gradient-to-b from-[#18ACFE] to-[#0163E0]">
    <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" fill="#fff">
      <path d="M55 92V60h11l2-13H55v-8c0-3.8 1.9-7 7.4-7H68V20.6S63.5 20 59.3 20C50 20 43 25.7 43 36.6V47H32v13h11v32z" />
    </svg>
  </Tile>
);

export const XIcon = () => (
  <Tile className="bg-black">
    <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" fill="#fff">
      <path d="M26 24h14.5l11.2 15.6L65.3 24H73L55.3 44.5 76 76H61.5L49.3 59 34.4 76h-7.8l19.2-21.8zm9.3 4.5 30.6 43h5L40.4 28.5z" />
    </svg>
  </Tile>
);

export const MojIcon = () => (
  <Tile style={{ background: 'linear-gradient(135deg, #FFC738 0%, #FF6A3D 50%, #E6007E 100%)' }}>
    <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <text x="50" y="61" textAnchor="middle" fontSize="34" fontWeight="900" fontStyle="italic" fill="#fff" fontFamily="Inter, system-ui, sans-serif">moj</text>
    </svg>
  </Tile>
);

export const CoursesIcon = () => (
  <Tile className="bg-gradient-to-br from-[#5373FF] via-[#38B6FF] to-[#72DEFF]">
    <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" fill="none" stroke="#fff" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">
      <path d="M50 26 14 42l36 16 36-16-36-16z" fill="rgba(255,255,255,.2)" />
      <path d="M30 51v15c0 5 9 10 20 10s20-5 20-10V51" />
      <path d="M86 42v20" />
    </svg>
  </Tile>
);

// Uploaded artwork (public/academy/icons/app-store.png), shown as-is in the standard tile shape.
export const AppStoreIcon = () => (
  <Tile className="bg-[#1c9cf6]">
    <img src="/academy/icons/app-store.png" alt="" draggable="false" className="absolute inset-0 h-full w-full object-cover" />
  </Tile>
);

export const FolderIcon =({ tint = '#38B6FF' }) => (
  <svg viewBox="0 0 100 80" className="h-full w-full drop-shadow-[0_4px_6px_rgba(0,0,0,.25)]">
    <path d="M6 14a8 8 0 0 1 8-8h22l8 8h42a8 8 0 0 1 8 8v4H6z" fill={tint} opacity=".75" />
    <rect x="6" y="20" width="88" height="56" rx="8" fill={tint} />
    <rect x="6" y="20" width="88" height="8" rx="4" fill="#fff" opacity=".25" />
  </svg>
);
