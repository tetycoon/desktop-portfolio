import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BRAND } from '../academyData';
import { Glyph } from '../ui';

// ── Sites offered in the address-bar suggestions and on the start page ──
const SITES = [
  {
    id: 'main',
    title: 'Tech Tycoon Academy',
    url: 'https://course.techtycoon.in/',
    label: 'course.techtycoon.in',
    favicon: <img src={BRAND.logo} alt="" draggable="false" className="h-full w-full object-contain p-[3px]" />,
    tile: 'bg-white',
  },
  {
    id: 'ai-bundle',
    title: 'AI Bundle',
    url: 'https://course.techtycoon.in/ai-bundle/',
    label: 'https://course.techtycoon.in/ai-bundle/',
    favicon: <Glyph name="spark" size={15} strokeWidth={2.4} />,
    tile: 'bg-gradient-to-br from-[#5373FF] to-[#38B6FF] text-white',
  },
  {
    id: 'claude',
    title: 'Claude Resources',
    url: 'https://course.techtycoon.in/claude_resources/',
    label: 'https://course.techtycoon.in/claude_resources/',
    favicon: <Glyph name="book" size={14} strokeWidth={2.2} />,
    tile: 'bg-gradient-to-br from-[#F59E0B] to-[#EA580C] text-white',
  },
];

// Pages on these hosts allow embedding, so they open inside the window; anything else opens a new tab.
const EMBEDDABLE = /(^|\.)techtycoon\.in$/i;
const SLOW_MS = 10000;
const INK = '#1d1d1f';

const hostOf = (url) => {
  try { return new URL(url).host.replace(/^www\./, ''); } catch { return url; }
};
const openTab = (url) => window.open(url, '_blank', 'noopener,noreferrer');

/** Turn what the user typed into a URL, or null when it reads as a search. */
function toUrl(text) {
  const t = text.trim();
  if (!t || /\s/.test(t)) return null;
  if (/^https?:\/\//i.test(t)) return t;
  if (/^[\w-]+(\.[\w-]+)+(:\d+)?(\/\S*)?$/.test(t)) return `https://${t}`;
  return null;
}

function Favicon({ site, size = 28 }) {
  return (
    <span className={`flex shrink-0 items-center justify-center overflow-hidden rounded-[7px] shadow-[0_0_0_.5px_rgba(0,0,0,.12),0_1px_2px_rgba(0,0,0,.08)] ${site.tile}`} style={{ width: size, height: size }}>
      {site.favicon}
    </span>
  );
}

function ToolButton({ label, onClick, disabled, children, className = '' }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={`flex h-7 w-8 shrink-0 items-center justify-center rounded-md text-[#5f6368] transition-colors hover:bg-black/[.06] active:bg-black/[.1] disabled:pointer-events-none disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0a84ff]/50 ${className}`}
    >
      {children}
    </button>
  );
}

const Chevron = ({ dir }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={dir === 'left' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} />
  </svg>
);
const ReloadGlyph = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 12a8 8 0 1 1-2.4-5.7M20 4v5h-5" />
  </svg>
);
const SidebarGlyph = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" rx="3" /><path d="M9 5v14" />
  </svg>
);
const TabsGlyph = () => (
  <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
    <rect x="7" y="7" width="13" height="13" rx="2.5" /><path d="M4 16V6.5A2.5 2.5 0 0 1 6.5 4H16" />
  </svg>
);
const LockGlyph = () => (
  <svg viewBox="0 0 24 24" width="11" height="11" fill="currentColor" aria-hidden="true">
    <path d="M7 10V8a5 5 0 0 1 10 0v2h.5A1.5 1.5 0 0 1 19 11.5v8a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19.5v-8A1.5 1.5 0 0 1 6.5 10zm2 0h6V8a3 3 0 0 0-6 0z" />
  </svg>
);

/** Safari-style start page: a Favourites grid of the academy's sites. */
function StartPage({ onOpen }) {
  return (
    <div className="h-full overflow-y-auto" style={{ background: 'linear-gradient(180deg, #fbfbfd 0%, #eef0f4 100%)' }}>
      <div className="mx-auto max-w-[620px] px-6 py-10 sm:py-14">
        <h2 className="mb-5 text-[19px] font-bold tracking-tight" style={{ color: INK }}>Favourites</h2>
        <ul className="grid grid-cols-3 gap-x-4 gap-y-6 sm:grid-cols-4">
          {SITES.map((s) => (
            <li key={s.id} className="list-none">
              <button type="button" onClick={() => onOpen(s.url)} className="group flex w-full flex-col items-center space-y-2 rounded-xl p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0a84ff]/50">
                <span className="flex h-[64px] w-[64px] items-center justify-center rounded-[14px] bg-white shadow-[0_1px_3px_rgba(0,0,0,.12),0_0_0_.5px_rgba(0,0,0,.08)] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:shadow-[0_6px_14px_rgba(0,0,0,.12),0_0_0_.5px_rgba(0,0,0,.08)] group-active:scale-95">
                  <Favicon site={s} size={44} />
                </span>
                <span className="max-w-full truncate text-center text-[12px] font-medium text-[#3c3c43]">{s.title}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-10 text-[12px] text-[#86868b]">Tip: click the address bar for suggestions, or type a website name.</p>
      </div>
    </div>
  );
}

/**
 * Safari-style browser. Draws its own toolbar (traffic lights + navigation + address bar)
 * via the `chrome` object the Window passes in.
 */
export default function SafariApp({ chrome, width = 960, params }) {
  const [history, setHistory] = useState({ list: [params?.url ?? null], idx: 0 });
  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(Boolean(params?.url));
  const [slow, setSlow] = useState(false);

  const [focused, setFocused] = useState(false);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [edited, setEdited] = useState(false);
  const [active, setActive] = useState(0);

  const inputRef = useRef(null);
  const barRef = useRef(null);
  const selectOnMouseUp = useRef(false);

  const current = history.list[history.idx];
  const narrow = width < 600;
  const tiny = width < 430;

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!edited || !q) return SITES;
    return SITES.filter((s) => `${s.title} ${s.url}`.toLowerCase().includes(q.replace(/^https?:\/\//, '')));
  }, [query, edited]);

  // ── navigation ──
  const navigate = (url) => {
    setHistory((h) => {
      if (h.list[h.idx] === url) return h;
      return { list: [...h.list.slice(0, h.idx + 1), url], idx: h.idx + 1 };
    });
    setReloadKey((k) => k + 1);
    setLoading(true);
  };
  const go = (delta) => {
    const idx = history.idx + delta;
    if (idx < 0 || idx >= history.list.length) return;
    setHistory({ ...history, idx });
    setLoading(Boolean(history.list[idx]));
    setReloadKey((k) => k + 1);
  };
  const reload = () => {
    if (!current) return;
    setReloadKey((k) => k + 1);
    setLoading(true);
  };

  // Open a URL inside the window when the site allows embedding, else in a new tab.
  const openUrl = (url) => {
    closeBar();
    if (EMBEDDABLE.test(hostOf(url))) navigate(url);
    else openTab(url);
  };

  // A page that has not loaded after SLOW_MS gets a quiet "open in new tab" hint.
  useEffect(() => {
    setSlow(false);
    if (!loading) return undefined;
    const t = setTimeout(() => setSlow(true), SLOW_MS);
    return () => clearTimeout(t);
  }, [loading, reloadKey]);

  // ── address bar ──
  const openBar = () => {
    setQuery(current ?? '');
    setEdited(false);
    const at = SITES.findIndex((s) => s.url === current);
    setActive(at >= 0 ? at : 0);
    setOpen(true);
  };
  function closeBar() {
    setOpen(false);
    setFocused(false);
    setEdited(false);
    inputRef.current?.blur();
  }

  // Clicking anywhere outside the address bar + suggestions closes them.
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (!barRef.current?.contains(e.target)) closeBar(); };
    const onBlurWindow = () => closeBar(); // focus moved into the page iframe
    document.addEventListener('pointerdown', onDown, true);
    window.addEventListener('blur', onBlurWindow);
    return () => {
      document.removeEventListener('pointerdown', onDown, true);
      window.removeEventListener('blur', onBlurWindow);
    };
  }, [open]);

  const submit = () => {
    const pick = open && suggestions[active];
    if (pick) return openUrl(pick.url);
    const url = toUrl(query);
    if (url) return openUrl(url);
    if (query.trim()) {
      closeBar();
      openTab(`https://www.google.com/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      // handled here so the desktop does not also minimize the window
      e.preventDefault();
      e.stopPropagation();
      closeBar();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      submit();
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) { openBar(); return; }
      const n = suggestions.length;
      if (!n) return;
      setActive((a) => (a + (e.key === 'ArrowDown' ? 1 : -1) + n) % n);
    }
  };

  const display = current ? hostOf(current) : '';

  return (
    <div className="flex h-full min-h-0 flex-col" style={{ color: INK }}>
      <style>{'.tt-safari-input::selection{background:rgba(60,60,67,.16);color:#1d1d1f}'}</style>

      {/* ── Toolbar ── */}
      <div
        {...chrome?.dragProps}
        className="relative z-20 flex h-[52px] shrink-0 select-none items-center gap-1 border-b border-black/[.08] px-3 sm:px-4"
        style={{ ...chrome?.dragProps?.style, background: 'rgba(246,246,248,.86)', backdropFilter: 'saturate(180%) blur(20px)', WebkitBackdropFilter: 'saturate(180%) blur(20px)' }}
      >
        <div className="mr-2 shrink-0 sm:mr-3">{chrome?.lights}</div>
        {!narrow && <ToolButton label="Show sidebar"><SidebarGlyph /></ToolButton>}
        <div className="flex shrink-0 items-center">
          <ToolButton label="Back" onClick={() => go(-1)} disabled={history.idx === 0}><Chevron dir="left" /></ToolButton>
          {!tiny && <ToolButton label="Forward" onClick={() => go(1)} disabled={history.idx >= history.list.length - 1}><Chevron dir="right" /></ToolButton>}
        </div>

        {/* Address / search field */}
        <div className="flex min-w-0 flex-1 justify-center px-1 sm:px-3">
          <div ref={barRef} data-no-drag="" className={`relative w-full transition-[max-width] duration-300 ease-out ${focused ? 'max-w-[640px]' : 'max-w-[520px]'}`}>
            <div
              className={`relative flex h-[32px] items-center rounded-[9px] transition-[background-color,box-shadow] duration-200 ${
                focused
                  ? 'bg-white shadow-[0_0_0_3.5px_rgba(10,132,255,.28),0_0_0_1px_rgba(10,132,255,.55),0_1px_2px_rgba(0,0,0,.06)]'
                  : 'bg-black/[.055] hover:bg-black/[.075]'
              }`}
            >
              {/* search / lock glyph */}
              <span className={`pointer-events-none absolute left-2.5 text-[#86868b] transition-opacity duration-150 ${!focused && current ? 'opacity-0' : 'opacity-100'}`}>
                <Glyph name="search" size={13} strokeWidth={2.4} />
              </span>
              <input
                ref={inputRef}
                type="text"
                inputMode="url"
                spellCheck={false}
                autoComplete="off"
                autoCapitalize="off"
                aria-label="Address and search bar"
                aria-expanded={open}
                aria-controls="tt-safari-suggestions"
                aria-activedescendant={open && suggestions[active] ? `tt-sugg-${suggestions[active].id}` : undefined}
                role="combobox"
                placeholder="Search or enter website name"
                value={focused ? query : display}
                onChange={(e) => { setQuery(e.target.value); setEdited(true); setActive(0); if (!open) setOpen(true); }}
                onFocus={() => {
                  setFocused(true);
                  openBar();
                  selectOnMouseUp.current = true;
                  requestAnimationFrame(() => inputRef.current?.select());
                }}
                onMouseUp={(e) => {
                  // keep the select-all from the first click instead of placing a caret
                  if (selectOnMouseUp.current) { e.preventDefault(); selectOnMouseUp.current = false; }
                }}
                onClick={() => { if (!open) openBar(); }}
                onKeyDown={onKeyDown}
                className={`tt-safari-input h-full w-full min-w-0 bg-transparent text-[13px] outline-none placeholder:text-[#8e8e93] ${
                  focused ? 'pl-8 pr-3 text-left' : 'px-8 text-center'
                }`}
                style={{ color: !focused && current ? 'transparent' : INK }}
              />
              {/* centered lock + host, like Safari's compact field (the input underneath takes the click) */}
              {!focused && current && (
                <span className="pointer-events-none absolute inset-x-8 inset-y-0 flex items-center justify-center gap-1.5 text-[13px] font-medium">
                  <span className="text-[#86868b]"><LockGlyph /></span>
                  <span className="truncate">{display}</span>
                </span>
              )}
              {!focused && current && (
                <button type="button" aria-label="Reload page" title="Reload page" onClick={reload}
                  className="absolute right-1 flex h-6 w-6 items-center justify-center rounded-md text-[#5f6368] transition-colors hover:bg-black/[.07]">
                  <motion.span key={reloadKey} initial={{ rotate: -120 }} animate={{ rotate: 0 }} transition={{ duration: 0.35, ease: 'easeOut' }} className="flex"><ReloadGlyph /></motion.span>
                </button>
              )}
              {/* load progress along the bottom of the field */}
              <AnimatePresence>
                {loading && current && !focused && (
                  <motion.span
                    aria-hidden="true"
                    className="absolute bottom-0 left-[6px] right-[6px] h-[2px] origin-left rounded-full bg-[#0a84ff]"
                    initial={{ scaleX: 0, opacity: 1 }}
                    animate={{ scaleX: 0.85, transition: { duration: 6, ease: [0.1, 0.6, 0.3, 1] } }}
                    exit={{ scaleX: 1, opacity: 0, transition: { scaleX: { duration: 0.2 }, opacity: { delay: 0.2, duration: 0.25 } } }}
                  />
                )}
              </AnimatePresence>
            </div>

            {/* Suggestions */}
            <AnimatePresence>
              {open && (
                <motion.div
                  id="tt-safari-suggestions"
                  role="listbox"
                  aria-label="Suggestions"
                  initial={{ opacity: 0, y: -6, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.985, transition: { duration: 0.12 } }}
                  transition={{ duration: 0.18, ease: [0.2, 0.8, 0.2, 1] }}
                  className="absolute left-1/2 top-[calc(100%+8px)] z-[70] w-[max(100%,300px)] max-w-[calc(100vw-24px)] origin-top overflow-hidden rounded-[12px] border border-black/[.08] p-1.5"
                  style={{
                    x: '-50%',
                    background: 'rgba(255,255,255,.95)',
                    backdropFilter: 'saturate(180%) blur(24px)',
                    WebkitBackdropFilter: 'saturate(180%) blur(24px)',
                    boxShadow: '0 12px 32px rgba(0,0,0,.16), 0 2px 6px rgba(0,0,0,.06)',
                  }}
                >
                  {suggestions.length > 0 ? (
                    <>
                      <div className="px-2.5 pb-1 pt-1 text-[11px] font-semibold text-[#86868b]">Tech Tycoon Suggestions</div>
                      <ul>
                        {suggestions.map((s, i) => (
                          <li key={s.id} className="list-none">
                            <button
                              id={`tt-sugg-${s.id}`}
                              type="button"
                              role="option"
                              aria-selected={i === active}
                              onMouseEnter={() => setActive(i)}
                              onMouseDown={(e) => e.preventDefault()} // keep input focus until click
                              onClick={() => openUrl(s.url)}
                              className={`flex w-full items-center gap-3 rounded-[8px] px-2.5 py-2 text-left transition-colors duration-100 ${i === active ? 'bg-black/[.06]' : ''}`}
                            >
                              <Favicon site={s} />
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-[13px] font-medium" style={{ color: INK }}>{s.title}</span>
                                <span className="block truncate text-[11.5px] text-[#86868b]">{s.label}</span>
                              </span>
                              <span className={`text-[#86868b] transition-all duration-150 ${i === active ? 'translate-x-0 opacity-100' : '-translate-x-1 opacity-0'}`}>
                                <Glyph name="chev" size={14} strokeWidth={2.2} />
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={submit}
                      className="flex w-full items-center gap-3 rounded-[8px] bg-black/[.06] px-2.5 py-2 text-left">
                      <span className="flex h-7 w-7 items-center justify-center rounded-[7px] bg-black/[.06] text-[#5f6368]">
                        <Glyph name={toUrl(query) ? 'globe' : 'search'} size={14} strokeWidth={2.2} />
                      </span>
                      <span className="min-w-0 flex-1 truncate text-[13px]" style={{ color: INK }}>
                        {toUrl(query) ? `Go to ${hostOf(toUrl(query))}` : `Search for “${query.trim()}”`}
                      </span>
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {!narrow && (
          <div className="flex shrink-0 items-center">
            <ToolButton label={current ? 'Open page in a new tab' : 'Share'} onClick={() => current && openTab(current)} disabled={!current}><Glyph name="ext" size={15} strokeWidth={2} /></ToolButton>
            <ToolButton label="Start page" onClick={() => { if (current) { setHistory((h) => ({ list: [...h.list.slice(0, h.idx + 1), null], idx: h.idx + 1 })); setLoading(false); } }}><Glyph name="plus" size={17} strokeWidth={2} /></ToolButton>
            <ToolButton label="Tab overview"><TabsGlyph /></ToolButton>
          </div>
        )}
        {narrow && current && (
          <ToolButton label="Open page in a new tab" onClick={() => openTab(current)}><Glyph name="ext" size={15} strokeWidth={2} /></ToolButton>
        )}
      </div>

      {/* ── Page ── */}
      <div className="relative z-0 min-h-0 flex-1 bg-white">
        {current ? (
          <iframe
            key={`${current}#${reloadKey}`}
            src={current}
            title={`${hostOf(current)} — Safari`}
            onLoad={() => setLoading(false)}
            allow="fullscreen; payment; clipboard-write"
            referrerPolicy="strict-origin-when-cross-origin"
            className="absolute inset-0 h-full w-full border-0 bg-white"
          />
        ) : (
          <StartPage onOpen={openUrl} />
        )}

        {/* while suggestions are open, a click on the page closes them (iframes swallow clicks) */}
        {open && <div aria-hidden="true" className="absolute inset-0 z-10" onPointerDown={closeBar} />}

        <AnimatePresence>
          {slow && loading && current && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="absolute bottom-4 left-1/2 z-20 flex items-center gap-3 whitespace-nowrap rounded-full border border-black/[.08] bg-white/90 py-1.5 pl-4 pr-1.5 text-[12px] shadow-lg backdrop-blur-xl"
              style={{ x: '-50%' }}
            >
              <span className="text-[#3c3c43]">Page taking a while?</span>
              <button type="button" onClick={() => openTab(current)} className="rounded-full bg-[#0a84ff] px-3 py-1 font-medium text-white transition-opacity hover:opacity-90">Open in new tab</button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
