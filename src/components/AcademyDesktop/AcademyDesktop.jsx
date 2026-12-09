import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import Dock from './Dock';
import Window from './Window';
import {
  AcademyIcon, PhotosIcon, InstagramIcon, MessagesIcon, CoursesIcon, ProjectsIcon,
  LinkedInIcon, YouTubeIcon, FacebookIcon, XIcon, MojIcon, SafariIcon, AppStoreIcon,
} from './AppIcons';
import SafariApp from './apps/SafariApp';
import AcademyApp from './apps/AcademyApp';
import PhotosApp from './apps/PhotosApp';
import InstagramApp from './apps/InstagramApp';
import MessagesApp from './apps/MessagesApp';
import CoursesApp from './apps/CoursesApp';
import ProjectsApp from './apps/ProjectsApp';
import AppStoreApp from './apps/AppStoreApp';
import { BRAND, INTRO, SOCIAL } from './academyData';
import CalendarWidget from './Calendar';
import { FONT, THEME, themeVars } from './theme';
import { Glyph, useClock } from './ui';

// ── App registry ──────────────────────────────────────────────
// Every app opens inside the desktop. Items with group 'links' sit after the dock divider.
const APPS = [
  { id: 'academy', name: 'Tech Tycoon Academy', Icon: AcademyIcon, Component: AcademyApp, size: [780, 520] },
  { id: 'instagram', name: 'Instagram', title: '@amiable_antony', Icon: InstagramIcon, Component: InstagramApp, size: [440, 620] },
  { id: 'photos', name: 'Photos', Icon: PhotosIcon, Component: PhotosApp, size: [840, 540] },
  // Content swapped: the Courses icon opens the Finder-style links browser (Workshop, AI Filmmaking,
  // Claude Resources, AI Bundle…); the Projects/Portfolio icon opens the App Store-style course catalog.
  { id: 'courses', name: 'Courses', Icon: CoursesIcon, Component: ProjectsApp, size: [720, 480] },
  { id: 'projects', name: 'Projects', Icon: ProjectsIcon, Component: CoursesApp, size: [760, 520] },
  // App Store: every course from course.techtycoon.in; cards open each course page in a new tab.
  { id: 'appstore', name: 'App Store', Icon: AppStoreIcon, Component: AppStoreApp, size: [1000, 660] },
  { id: 'messages', name: 'Messages', title: 'Messages — Tech Tycoon', Icon: MessagesIcon, Component: MessagesApp, size: [400, 540] },
  // Safari draws its own toolbar (chrome: 'custom') on a light window.
  { id: 'safari', name: 'Safari', Icon: SafariIcon, Component: SafariApp, size: [980, 640], chrome: 'custom', appearance: 'light', background: 'rgba(255, 255, 255, 0.98)' },
];
const appById = Object.fromEntries(APPS.map((a) => [a.id, a]));

// Social shortcuts sit after the dock divider (like the reference) and open profiles in a new tab.
const SOCIAL_ICONS = { linkedin: LinkedInIcon, youtube: YouTubeIcon, facebook: FacebookIcon, x: XIcon, moj: MojIcon };
const LINKS = SOCIAL.filter((s) => s.href && SOCIAL_ICONS[s.id]).map((s) => ({ ...s, Icon: SOCIAL_ICONS[s.id], group: 'links' }));
const DOCK_ITEMS = [...APPS, ...LINKS];
// Phones: the reference shows a home-screen grid of every app plus a short dock.
const MOBILE_DOCK = ['academy', 'instagram', 'photos', 'courses', 'projects', 'safari'].map((id) => appById[id]);

function HomeGrid({ items, onOpen }) {
  return (
    <ul className="grid grid-cols-4 gap-x-3 gap-y-5" aria-label="Apps">
      {items.map((item) => (
        <li key={item.id} className="list-none">
          <button type="button" onClick={() => onOpen(item)} className="flex w-full flex-col items-center space-y-2 transition-transform active:scale-90"
            aria-label={item.href ? `${item.name} (opens in a new tab)` : `Open ${item.name}`}>
            <span className="relative block h-[60px] w-[60px] max-w-full drop-shadow-lg"><item.Icon /></span>
            <span className="max-w-[70px] truncate text-center text-[11px] font-medium leading-tight text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">{item.name}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

// Menu bar items (reference: plain text buttons that open apps)
const MENU = [
  { label: 'Academy', appId: 'academy' },
  { label: 'Projects', appId: 'projects' },
  { label: 'Workshops', appId: 'photos', params: { album: 'Workshops' } },
  { label: 'Instagram', appId: 'instagram' },
  { label: 'Contact', appId: 'messages' },
];

const MENU_H = 32; // h-8
const DOCK_SPACE = 100; // windows stay above this
const MIN_W = 360;
const MIN_H = 300;

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

function useSize(ref) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    if (!ref.current) return undefined;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

function useFinePointer() {
  const q = '(hover: hover) and (pointer: fine)';
  const [fine, setFine] = useState(() => typeof window !== 'undefined' && window.matchMedia?.(q).matches);
  useEffect(() => {
    const m = window.matchMedia(q);
    const on = () => setFine(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return fine;
}


// ── Menu bar ──────────────────────────────────────────────────
function MenuBar({ frontApp, frontParams, now, compact, hidden, launch }) {
  // An item is active when its app is in front; items sharing an app also need matching params.
  const isActive = (m) => {
    if (frontApp !== m.appId) return false;
    const siblings = MENU.filter((x) => x.appId === m.appId);
    if (siblings.length === 1) return true;
    const key = Object.keys(m.params ?? {})[0];
    return Boolean(key) && frontParams?.[key] === m.params[key];
  };
  const stamp = now.toLocaleTimeString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true });
  return (
    <div
      className={`absolute left-0 right-0 top-0 z-[10000] flex h-8 items-center justify-between px-4 text-[13px] font-medium text-white/90 transition-all duration-300 ${
        hidden ? '-translate-y-full opacity-0' : 'translate-y-0 opacity-100'
      }`}
      style={{ background: 'var(--tt-menubar)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', boxShadow: '0 1px 0 var(--tt-menubar-line)' }}
    >
      <div className="flex min-w-0 items-center space-x-6">
        <div className="cursor-default text-[17px] transition-opacity hover:opacity-80" style={{ fontFamily: '"Caesar Dressing", cursive' }} aria-label={BRAND.name}>
          <span>T</span>
          <span className="ml-[2px]">T</span>
        </div>
        {!compact && (
          <nav className="hidden items-center space-x-5 md:flex" aria-label="Menu">
            {MENU.map((m) => (
              <button key={m.label} type="button" onClick={() => launch(m.appId, m.params)}
                className={`transition-colors hover:text-white ${isActive(m) ? 'text-white' : 'text-white/70'}`}>
                {m.label}
              </button>
            ))}
          </nav>
        )}
      </div>
      <div className="flex shrink-0 items-center space-x-4">
        <div className="flex items-center space-x-3 opacity-80" aria-hidden="true">
          <Glyph name="battery" size={18} strokeWidth={1.5}>
            {/* 100% charge: the full cell, inset from the outline */}
            <rect x="4" y="8" width="12" height="8" rx="1" fill="#34c759" stroke="none" />
          </Glyph>
          <Glyph name="wifi" size={16} strokeWidth={2} />
          {!compact && (
            <>
              <Glyph name="search" size={14} strokeWidth={2.5} />
              <div className="mx-1 h-3 w-px bg-white/20" />
              <Glyph name="user" size={14} strokeWidth={2.5} />
            </>
          )}
        </div>
        <span className="ml-2 text-sm font-medium tracking-wide tabular-nums">
          {compact ? now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : stamp}
        </span>
      </div>
    </div>
  );
}

// ── Wallpaper ─────────────────────────────────────────────────
const GRAIN = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.5'/%3E%3C/svg%3E\")";

function Wallpaper({ theme }) {
  const w = theme.wallpaper;
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden" style={{ background: w.base }}>
      {w.image ? (
        <>
          <img src={w.image} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ filter: 'grayscale(1) contrast(1.15) brightness(.8)' }} />
          <div className="absolute inset-0" style={{ background: `linear-gradient(115deg, ${w.glowLeft}, ${w.sky} 50%, ${w.glowRight})`, mixBlendMode: 'color' }} />
        </>
      ) : (
        <>
          {/* deep centre sky */}
          <div className="absolute inset-0" style={{ background: `radial-gradient(60% 55% at 50% 0%, ${w.sky} 0%, transparent 70%)` }} />
          {/* light sources rising from both sides */}
          <div className="absolute inset-0" style={{ background: `radial-gradient(42% 60% at 6% 78%, ${w.glowLeft}cc 0%, ${w.glowLeft}33 38%, transparent 70%)` }} />
          <div className="absolute inset-0" style={{ background: `radial-gradient(40% 62% at 95% 64%, ${w.glowRight}bb 0%, ${w.glowRight}2e 40%, transparent 72%)` }} />
          {/* narrow centre column of light */}
          <div className="absolute bottom-[12%] left-1/2 top-[22%] w-[5%] -translate-x-1/2 blur-[18px]" style={{ background: `linear-gradient(to bottom, transparent, ${w.glowCentre}55 30%, ${w.glowCentre}99 70%, ${w.glowCentre}22)` }} />
          {/* floor haze */}
          <div className="absolute inset-0" style={{ background: `radial-gradient(90% 38% at 50% 105%, ${w.haze}66 0%, transparent 70%)` }} />
          {/* tall side forms (buildings) catching the light */}
          <div className="absolute inset-y-0 left-0 w-[34%]" style={{ background: `repeating-linear-gradient(90deg, transparent 0 46px, rgba(255,255,255,.025) 46px 48px)`, maskImage: 'linear-gradient(90deg, #000, transparent)', WebkitMaskImage: 'linear-gradient(90deg, #000, transparent)' }} />
          <div className="absolute inset-y-0 right-0 w-[34%]" style={{ background: `repeating-linear-gradient(90deg, transparent 0 46px, rgba(255,255,255,.025) 46px 48px)`, maskImage: 'linear-gradient(270deg, #000, transparent)', WebkitMaskImage: 'linear-gradient(270deg, #000, transparent)' }} />
        </>
      )}
      {/* electric-blue haze behind the centre */}
      <div className="absolute inset-0" style={{ background: 'radial-gradient(38% 46% at 52% 50%, rgba(30,100,255,.26) 0%, rgba(30,100,255,.08) 55%, transparent 75%), radial-gradient(30% 40% at 72% 58%, rgba(56,182,255,.16) 0%, transparent 70%)' }} />
      {/* light arcs: the lower edge of a wide ellipse, so they rise from the bottom corners */}
      <div className="absolute" style={{ left: '-42%', right: '-42%', top: '-70%', bottom: '7%', borderRadius: '50%', borderBottom: '2px solid rgba(120,190,255,.75)', boxShadow: '0 14px 34px -6px rgba(56,140,255,.55), inset 0 -14px 30px -10px rgba(56,140,255,.45)', maskImage: 'linear-gradient(90deg, #000 0%, #000 22%, transparent 36%, transparent 64%, #000 78%, #000 100%)', WebkitMaskImage: 'linear-gradient(90deg, #000 0%, #000 22%, transparent 36%, transparent 64%, #000 78%, #000 100%)' }} />
      <div className="absolute" style={{ left: '-30%', right: '-55%', top: '-80%', bottom: '14%', borderRadius: '50%', borderBottom: '1.5px solid rgba(120,190,255,.45)', boxShadow: '0 10px 26px -8px rgba(56,140,255,.4)', maskImage: 'linear-gradient(90deg, transparent 0%, transparent 62%, #000 80%, #000 100%)', WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, transparent 62%, #000 80%, #000 100%)' }} />
      {/* film grain */}
      <div className="absolute inset-0 opacity-[.18] mix-blend-overlay" style={{ backgroundImage: GRAIN }} />
      {/* reference vignette */}
      <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(120% 120% at 50% 30%, rgba(0,0,0,0) 0%, rgba(0,0,0,0.25) 100%)' }} />
    </div>
  );
}

// ── Centre portrait ───────────────────────────────────────────
const PORTRAIT = {
  src: '/academy/portrait/antony-1672.webp',
  srcSet: '/academy/portrait/antony-960.webp 960w, /academy/portrait/antony-1672.webp 1672w',
  alt: 'Antony Praveen speaking into a microphone on stage',
  ratio: 1672 / 941,
};
// Feathered edges so the photo melts into the wallpaper instead of sitting in a box.
// Only the outer smoke fades; the face and hands stay fully opaque.
const PORTRAIT_MASK = {
  maskImage: 'linear-gradient(90deg, transparent 0, #000 20%, #000 80%, transparent 100%), linear-gradient(180deg, transparent 0, #000 7%, #000 78%, transparent 100%)',
  WebkitMaskImage: 'linear-gradient(90deg, transparent 0, #000 20%, #000 80%, transparent 100%), linear-gradient(180deg, transparent 0, #000 7%, #000 78%, transparent 100%)',
  maskComposite: 'intersect',
  WebkitMaskComposite: 'source-in',
};

const INTRO_BAND = 112; // mid-size screens: centred name card just above the dock

/**
 * Hero layout for wide desktops (reference: intro on the left, portrait in the
 * centre resting on the dock, live time + calendar stacked on the right).
 * All sizes scale with the screen so nothing overlaps from laptop to large monitors.
 */
function heroLayout(W, H) {
  const dockTop = H - DOCK_SPACE;
  const free = dockTop - MENU_H; // height between menu bar and dock
  const introLeft = clamp(W * 0.04, 32, 72);
  const introW = clamp(W * 0.3, 340, 500);
  const k = clamp(Math.min(introW / 480, (free - 48) / 560), 0.6, 1.08); // intro type scale
  const colW = 320;
  const colRight = clamp(W * 0.025, 24, 44);
  const showCalendar = H >= 640;
  // Portrait: its middle half stays between the intro text and the widgets; the
  // feathered outer edges may slide under them. It rests on the dock like the reference.
  const L = introLeft + introW * 0.8;
  const R = W - colRight - colW - 10;
  const bottom = dockTop + 26;
  const width = Math.max(0, Math.min((R - L) / 0.5, (bottom - MENU_H - 28) * PORTRAIT.ratio * 0.88, 1500));
  const height = width / PORTRAIT.ratio;
  const portrait = { width, height, left: (L + R) / 2 - width / 2, top: bottom - height };
  return { introLeft, introW, k, colW, colRight, showCalendar, portrait, free };
}

/** Mid-size and small (non-phone) screens: portrait centred above the name band. */
function portraitBox(W, H) {
  const top = MENU_H + 20;
  const above = H - DOCK_SPACE - 12 - INTRO_BAND;
  const fit = (x0, y0, x1, y1) => {
    const width = Math.max(0, Math.min((x1 - x0) / 0.6, x1 - x0 + 200, (y1 - y0) * PORTRAIT.ratio, 1120, W - 32));
    const height = width / PORTRAIT.ratio;
    return { width, height, left: (x0 + x1) / 2 - width / 2, top: (y0 + y1) / 2 - height / 2 };
  };
  if (W < 720 && H >= 420) return fit(24, 56 + 150, W - 24, above); // clock centred at the top
  return fit(24, top, W - 24, above);
}

const fadeUp = (i) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay: 0.2 + i * 0.1, ease: [0.22, 1, 0.36, 1] },
});
const DISPLAY = 'Outfit, Inter, sans-serif';
// "Antony Praveen" only: Aveton, set in title case with tight tracking like the logo reference.
const NAME_FONT = "'Aveton', Outfit, Inter, sans-serif";
const BLUE_TEXT = { backgroundImage: 'linear-gradient(180deg, #8fd8ff 0%, #38b6ff 45%, #2f7bff 100%)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' };

function HeroButton({ primary, icon, children, onClick, k = 1 }) {
  return (
    <button type="button" onClick={onClick}
      className={`pointer-events-auto group inline-flex items-center rounded-full font-semibold text-white transition duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 ${primary
        ? 'bg-gradient-to-b from-[#2f8cff] to-[#1660f5] shadow-[0_10px_30px_-8px_rgba(30,110,255,.9),inset_0_1px_0_rgba(255,255,255,.35)] hover:shadow-[0_14px_36px_-8px_rgba(56,150,255,1),inset_0_1px_0_rgba(255,255,255,.35)]'
        : 'border border-sky-300/35 bg-[rgba(10,24,60,.45)] shadow-[0_0_24px_-6px_rgba(56,140,255,.6)] backdrop-blur-md hover:border-sky-300/70 hover:bg-[rgba(20,44,100,.55)]'}`}
      style={{ gap: 9 * k, padding: `${10 * k}px ${18 * k}px ${10 * k}px ${10 * k}px`, fontSize: 13.5 * k, whiteSpace: 'nowrap' }}>
      <span className={`grid shrink-0 place-items-center rounded-full ${primary ? 'bg-[#071433] text-white' : 'text-white'}`} style={{ width: 30 * k, height: 30 * k }}>
        {icon}
      </span>
      {children}
    </button>
  );
}

/**
 * Founder introduction.
 *  side    — wide desktops: the reference's left column (badge, name, tagline, bio, buttons).
 *  default — narrower screens: a compact centred version.
 */
function Intro({ side = false, k = 1, launch, className = '', style }) {
  if (!side) {
    return (
      <div className={`select-none text-center ${className}`} style={style}>
        <motion.h3 {...fadeUp(0)} className="text-[30px] font-bold leading-none tracking-[-.015em] text-white sm:text-[36px]" style={{ fontFamily: NAME_FONT }}>
          {INTRO.first}<span style={BLUE_TEXT}>{INTRO.last}</span>
        </motion.h3>
        <motion.p {...fadeUp(1)} className="mt-2 text-[13px] font-semibold text-white sm:text-sm">
          {INTRO.tagline[0]} <span className="text-[#38b6ff]">{INTRO.tagline[1]}</span>
        </motion.p>
        <motion.p {...fadeUp(2)} className="mt-1 text-[12.5px] text-white/60 sm:text-[13px]">{INTRO.role}</motion.p>
      </div>
    );
  }
  return (
    <div className={`pointer-events-none select-none ${className}`} style={style}>
      <motion.span {...fadeUp(0)}
        className="inline-flex items-center rounded-full border border-sky-300/30 bg-[rgba(10,26,64,.55)] font-semibold text-white/90 shadow-[0_0_22px_-6px_rgba(56,140,255,.7)] backdrop-blur-md"
        style={{ gap: 10 * k, padding: `${8 * k}px ${16 * k}px ${8 * k}px ${12 * k}px`, fontSize: 14.5 * k }}>
        <span className="rounded-full bg-[#2f8cff] shadow-[0_0_10px_rgba(56,160,255,1)]" style={{ width: 14 * k, height: 14 * k }} />
        {INTRO.badge}
      </motion.span>
      <motion.h3 {...fadeUp(1)} className="font-bold text-white drop-shadow-[0_6px_30px_rgba(0,0,0,.5)]"
        style={{ fontFamily: NAME_FONT, fontSize: 88 * k, lineHeight: 0.95, letterSpacing: '-.015em', marginTop: 30 * k }}>
        <span className="block">{INTRO.first}</span>
        <span className="block" style={BLUE_TEXT}>{INTRO.last}</span>
      </motion.h3>
      <motion.p {...fadeUp(2)} className="font-bold text-white" style={{ fontSize: 21 * k, marginTop: 26 * k, letterSpacing: '-.005em' }}>
        {INTRO.tagline[0]} <span className="text-[#38b6ff]">{INTRO.tagline[1]}</span>
      </motion.p>
      <motion.span {...fadeUp(3)} aria-hidden="true" className="block h-[2px] rounded-full"
        style={{ width: 170 * k, marginTop: 24 * k, background: 'linear-gradient(90deg, #38b6ff, rgba(56,182,255,0))' }} />
      <motion.p {...fadeUp(4)} className="text-white/75" style={{ fontSize: 17.5 * k, lineHeight: 1.62, marginTop: 22 * k, maxWidth: 360 * k }}>
        <span className="block text-white/85">{INTRO.role}</span>
        {INTRO.blurb}
      </motion.p>
      <motion.div {...fadeUp(5)} className="flex flex-wrap" style={{ gap: 16 * k, marginTop: 44 * k }}>
        <HeroButton primary k={k} onClick={() => launch(INTRO.primary.app)} icon={<Glyph name="play" size={15 * k} filled strokeWidth={0} className="ml-0.5" />}>
          {INTRO.primary.label}
        </HeroButton>
        <HeroButton k={k} onClick={() => launch(INTRO.secondary.app)} icon={<Glyph name="cap" size={20 * k} strokeWidth={1.9} />}>
          {INTRO.secondary.label}
        </HeroButton>
      </motion.div>
    </div>
  );
}

/** Thin glowing ring behind the head (reference). Drawn over the photo with
 *  'screen' blending and masked where the hair and shoulders are, so it reads as behind him. */
function PortraitRing() {
  const mask = 'linear-gradient(90deg, rgba(0,0,0,.4) 0%, rgba(0,0,0,.4) 27%, transparent 33%, transparent 66%, #000 73%, #000 100%), linear-gradient(180deg, #000 0%, #000 52%, transparent 72%)';
  return (
    <div aria-hidden="true" className="pointer-events-none absolute rounded-full"
      style={{
        left: '49%', top: '6%', width: '43.5%', aspectRatio: '1', transform: 'translateX(-50%)',
        border: '2px solid rgba(80, 175, 255, .9)',
        boxShadow: '0 0 18px rgba(56,150,255,.85), 0 0 60px rgba(40,120,255,.45), inset 0 0 26px rgba(56,150,255,.5)',
        mixBlendMode: 'screen',
        maskImage: mask, WebkitMaskImage: mask, maskComposite: 'intersect', WebkitMaskComposite: 'source-in',
      }} />
  );
}

function Portrait({ className = '', style, sizes, ring = false }) {
  return (
    <div className={`tt-portrait group relative ${className}`} style={style}>
      {/* CSS fade-in, so the photo can never get stuck invisible if JS animation stalls */}
      <style>{'@keyframes tt-portrait-in{from{opacity:0;transform:scale(.97)}to{opacity:1;transform:none}}.tt-portrait{animation:tt-portrait-in .9s cubic-bezier(.22,1,.36,1) .15s both}@media (prefers-reduced-motion:reduce){.tt-portrait{animation:none}}'}</style>
      {/* soft glow in the theme accent, behind the photo */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-[8%_14%] rounded-full opacity-50 blur-[60px] transition-opacity duration-500 group-hover:opacity-70" style={{ background: 'var(--tt-accent)' }} />
      <img
        src={PORTRAIT.src}
        srcSet={PORTRAIT.srcSet}
        sizes={sizes}
        alt={PORTRAIT.alt}
        draggable="false"
        fetchpriority="high"
        className="relative block h-full w-full object-contain transition-transform duration-700 ease-out group-hover:scale-[1.015]"
        style={PORTRAIT_MASK}
      />
      {ring && <PortraitRing />}
    </div>
  );
}

// ── Widgets (live time + calendar on the right) ──
function ClockWidget({ now }) {
  return (
    <div className="tt-glass min-w-[280px] rounded-[22px] px-6 pb-5 pt-5">
      <div className="mb-2 flex items-center justify-between">
        <span className="flex items-center gap-2.5 text-[13px] font-bold uppercase tracking-wide text-white">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inset-0 animate-ping rounded-full bg-[#30d158] opacity-60 motion-reduce:animate-none" />
            <span className="relative h-2.5 w-2.5 rounded-full bg-[#30d158] shadow-[0_0_8px_rgba(48,209,88,.9)]" />
          </span>
          Live Time
        </span>
        <span className="text-white/80"><Glyph name="clock" size={22} strokeWidth={1.7} /></span>
      </div>
      <div className="text-[52px] font-bold leading-[1.1] tracking-tight tabular-nums text-white">{now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}</div>
      <div className="mt-1 text-[15px] font-medium text-white/80">{now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</div>
    </div>
  );
}

// ── Main component ───────────────────────────────────────────
/**
 * <AcademyDesktop /> — a macOS-style desktop with a magnifying dock and app windows.
 * Props:
 *   LinkComponent  optional router link (e.g. react-router-dom's Link) for internal routes
 *   className      extra classes for the outer frame
 *   theme          optional theme override (see theme.js)
 */
export default function AcademyDesktop({ LinkComponent, className = '', theme = THEME }) {
  const frameRef = useRef(null);
  const { w: W, h: H } = useSize(frameRef);
  const finePointer = useFinePointer();
  const now = useClock();
  const compact = W > 0 && W < 640;

  const [wins, setWins] = useState({}); // id -> { id, x, y, w, h, z, minimized, maximized, closing, params }
  const [order, setOrder] = useState([]); // focus order (last = front)
  const zTop = useRef(10);
  const dockRefs = useRef({});
  const registerDockRef = useCallback((id, el) => { dockRefs.current[id] = el; }, []);

  const area = { left: 0, top: MENU_H, w: Math.max(0, W), h: Math.max(0, H - MENU_H - DOCK_SPACE) };
  // Full screen = maximized (green button) or immersive (e.g. the Photos viewer)
  const isFull = (win) => win.immersive || (win.maximized && !compact);

  const frameFor = (win) => {
    if (isFull(win)) return { left: 0, top: 0, width: W, height: H };
    if (compact) return { left: 6, top: MENU_H + 6, width: W - 12, height: H - MENU_H - 84 };
    const width = Math.min(win.w, area.w);
    const height = Math.min(win.h, area.h);
    return { left: clamp(win.x, 0, W - width), top: clamp(win.y, MENU_H, MENU_H + area.h - height), width, height };
  };

  const focus = useCallback((id) => {
    setOrder((o) => (o[o.length - 1] === id ? o : [...o.filter((x) => x !== id), id]));
    setWins((ws) => (!ws[id] || ws[id].z === zTop.current ? ws : { ...ws, [id]: { ...ws[id], z: ++zTop.current } }));
  }, []);

  const launch = useCallback(
    (id, params) => {
      const app = appById[id];
      if (!app) return;
      setWins((ws) => {
        const existing = ws[id];
        if (existing) return { ...ws, [id]: { ...existing, minimized: false, closing: false, z: ++zTop.current, params: params ?? existing.params } };
        const n = Object.keys(ws).length % 4;
        const [w, h] = app.size;
        const cw = Math.min(w, area.w);
        const ch = Math.min(h, area.h);
        const x = (area.w - cw) / 2 + n * 28 - 42;
        const y = MENU_H + Math.max(0, (area.h - ch) / 2) + n * 22 - 14;
        return { ...ws, [id]: { id, x, y, w, h, z: ++zTop.current, minimized: false, maximized: false, params } };
      });
      setOrder((o) => [...o.filter((x) => x !== id), id]);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [W, H],
  );

  const close = (id) => {
    setWins((ws) => (ws[id] ? { ...ws, [id]: { ...ws[id], closing: true, maximized: false, immersive: false, dock: null } } : ws));
    setOrder((o) => o.filter((x) => x !== id));
  };
  const removeWin = useCallback((id) => {
    setWins((ws) => {
      if (!ws[id]?.closing) return ws;
      const next = { ...ws };
      delete next[id];
      return next;
    });
  }, []);
  // Minimize: the window shrinks, blurs and travels into its dock icon.
  const minimize = (id) => {
    const icon = dockRefs.current[id]?.getBoundingClientRect();
    const fr = frameRef.current?.getBoundingClientRect();
    setWins((ws) => {
      const win = ws[id];
      if (!win) return ws;
      const f = frameFor(win);
      const dock = icon && fr
        ? { x: icon.left - fr.left + icon.width / 2 - (f.left + f.width / 2), y: icon.top - fr.top + icon.height / 2 - (f.top + f.height / 2) }
        : null;
      return { ...ws, [id]: { ...win, minimized: true, immersive: false, dock } };
    });
    setOrder((o) => o.filter((x) => x !== id));
  };
  const toggleMax = (id) => setWins((ws) => ({ ...ws, [id]: { ...ws[id], maximized: !ws[id].maximized } }));
  const setImmersive = useCallback((id, on) => {
    setWins((ws) => (ws[id] && Boolean(ws[id].immersive) !== on ? { ...ws, [id]: { ...ws[id], immersive: on } } : ws));
  }, []);

  // Drag / resize — same limits as the reference: stay below the menu bar and above the dock.
  const setGeometry = (id, { x, y, w, h, edge = '' }) => {
    const maxW = W;
    const maxH = H - MENU_H - DOCK_SPACE;
    const right = x + w;
    const bottom = y + h;
    let nw = clamp(w, MIN_W, maxW);
    let nh = clamp(h, MIN_H, maxH);
    let nx = edge.includes('w') ? right - nw : x;
    let ny = edge.includes('n') ? bottom - nh : y;
    if (edge.includes('w') && nx < 0) { nx = 0; nw = Math.max(MIN_W, right); }
    if (edge.includes('n') && ny < MENU_H) { ny = MENU_H; nh = Math.max(MIN_H, bottom - MENU_H); }
    if (edge.includes('e')) nw = Math.min(nw, W - nx);
    if (edge.includes('s')) nh = Math.min(nh, H - DOCK_SPACE - ny);
    nx = clamp(nx, 0, W - nw);
    ny = clamp(ny, MENU_H, H - DOCK_SPACE - nh);
    setWins((ws) => ({ ...ws, [id]: { ...ws[id], x: nx, y: ny, w: nw, h: nh } }));
  };

  // Dock click: open / restore / focus — or minimize if it's already the front window
  const onDockLaunch = (id) => {
    const front = order[order.length - 1];
    if (wins[id] && !wins[id].minimized && !wins[id].closing && front === id) minimize(id);
    else launch(id);
  };

  const frontId = order.length ? order[order.length - 1] : null;
  const anyFullscreen = Object.values(wins).some((w) => isFull(w) && !w.minimized && !w.closing);

  // Escape minimizes the front window (the photo lightbox handles Escape itself first)
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape' || !frontId || e.defaultPrevented) return;
      if (!frameRef.current?.contains(document.activeElement)) return;
      if (document.querySelector('[data-academy-desktop] [role="dialog"] [role="dialog"]')) return;
      minimize(frontId);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={frameRef}
        data-academy-desktop=""
        className={`${theme.appearance === 'dark' ? 'dark' : ''} relative isolate h-full w-full select-none overflow-hidden bg-black text-white ${className}`}
        style={{ ...themeVars(theme), fontFamily: FONT }}
      >
        {/* thin, dark macOS-style scrollbars inside the desktop */}
        <style>{'[data-academy-desktop] *{scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.18) transparent}'}</style>
        <Wallpaper theme={theme} />

        {/* Shared glass style for the hero widgets */}
        <style>{'[data-academy-desktop] .tt-glass{background:var(--tt-widget);border:1px solid var(--tt-glass-border);box-shadow:0 0 0 1px rgba(255,255,255,.03) inset,0 0 34px -6px var(--tt-glow),0 24px 50px -24px rgba(0,0,0,.8);backdrop-filter:blur(22px) saturate(140%);-webkit-backdrop-filter:blur(22px) saturate(140%)}'}</style>

        {/* Wide desktops: intro left, portrait centre, live time + calendar right */}
        {W >= 1000 && H >= 600 && (() => {
          const L = heroLayout(W, H);
          return (
            <>
              {L.portrait.width >= 300 && (
                <Portrait ring className="absolute" style={L.portrait} sizes={`${Math.round(L.portrait.width)}px`} />
              )}
              <div className="absolute flex items-center" style={{ left: L.introLeft, width: L.introW, top: MENU_H, height: L.free }}>
                <Intro side k={L.k} launch={launch} />
              </div>
              <div className="absolute flex flex-col justify-center gap-7" style={{ right: L.colRight, width: L.colW, top: MENU_H, height: L.free - 24 }}>
                <ClockWidget now={now} />
                {L.showCalendar && <CalendarWidget now={now} />}
              </div>
            </>
          );
        })()}

        {/* Narrower (non-phone) screens */}
        {W > 0 && !compact && !(W >= 1000 && H >= 600) && (() => {
          const box = portraitBox(W, H);
          return box.width >= 200 && (
            <Portrait className="absolute" style={box} sizes={`${Math.round(box.width)}px`} />
          );
        })()}
        {W > 0 && W < 720 && !compact && (
          <div className="absolute inset-x-0 top-14 flex justify-center px-4">
            <ClockWidget now={now} />
          </div>
        )}
        {W > 0 && !compact && !(W >= 1000 && H >= 600) && (
          <Intro className="pointer-events-none absolute inset-x-0 px-6" style={{ bottom: DOCK_SPACE + 12, height: INTRO_BAND - 12 }} />
        )}
        {compact && (
          <div className="absolute inset-x-0 bottom-[92px] top-8 overflow-y-auto px-4 pb-4 pt-6">
            <div className="mx-auto max-w-md space-y-6">
              <ClockWidget now={now} />
              <Portrait className="mx-auto aspect-[1672/941] w-full" sizes="(max-width: 480px) 100vw, 448px" />
              <Intro className="-mt-2" />
              <HomeGrid items={DOCK_ITEMS} onOpen={(item) => (item.href ? window.open(item.href, '_blank', 'noopener,noreferrer') : launch(item.id))} />
            </div>
          </div>
        )}

        {/* Windows */}
        <div className="pointer-events-none absolute inset-0 isolate z-50">
          {W > 0 &&
            Object.values(wins).map((win) => {
              const app = appById[win.id];
              const fr = frameFor(win);
              const { Component } = app;
              return (
                <Window
                  key={win.id}
                  win={win}
                  app={app}
                  frame={fr}
                  full={isFull(win)}
                  focused={frontId === win.id}
                  compact={compact}
                  onFocus={focus}
                  onClose={close}
                  onMinimize={minimize}
                  onToggleMaximize={toggleMax}
                  onGeometry={setGeometry}
                  onRemoved={removeWin}
                >
                  {app.chrome === 'custom'
                    ? (chrome) => <Component chrome={chrome} params={win.params} launch={launch} width={fr.width} LinkComponent={LinkComponent} setFullscreen={(on) => setImmersive(win.id, on)} />
                    : <Component params={win.params} launch={launch} width={fr.width} LinkComponent={LinkComponent} setFullscreen={(on) => setImmersive(win.id, on)} />}
                </Window>
              );
            })}
        </div>

        <MenuBar frontApp={frontId} frontParams={frontId ? wins[frontId]?.params : null} now={now} compact={compact} hidden={anyFullscreen} launch={launch} />

        <Dock
          items={compact ? MOBILE_DOCK : DOCK_ITEMS}
          registerRef={registerDockRef}
          runningIds={Object.values(wins).filter((w) => !w.closing).map((w) => w.id)}
          onLaunch={onDockLaunch}
          magnify={finePointer && !compact}
          compact={compact}
          hidden={anyFullscreen}
        />
      </div>
    </MotionConfig>
  );
}
