import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { INSTAGRAM } from '../academyData';
import { FadeImage, Glyph } from '../ui';

// Instagram dark palette
const C = {
  bg: '#000000',
  text: '#f5f5f5',
  muted: '#a8a8a8',
  line: '#262626',
  btn: '#363636',
  btnHover: '#262626',
  blue: '#0095f6',
  blueHover: '#1877f2',
  link: '#e0f1ff',
};
const RING = 'conic-gradient(from 200deg, #feda75, #fa7e1e, #d62976, #962fbf, #4f5bd5, #feda75)';
const byCode = Object.fromEntries(INSTAGRAM.items.map((p) => [p.code, p]));
const fmtDate = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
const openTab = (url) => window.open(url, '_blank', 'noopener,noreferrer');

// ── Small pieces ─────────────────────────────────────────────
function Verified({ size = 14 }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-label="Verified" role="img" className="shrink-0">
      <path fill={C.blue} d="M19.998 3.094 14.638 0l-2.972 5.15H5.432v6.354L0 14.64 3.094 20 0 25.359l5.432 3.137v5.905h5.975L14.638 40l5.36-3.094L25.358 40l3.232-5.6h6.162v-6.01L40 25.359 36.905 20 40 14.641l-5.248-3.03v-6.46h-6.419L25.358 0l-5.36 3.094Zm7.415 11.225 2.254 2.287-11.43 11.5-6.835-6.93 2.244-2.258 4.587 4.581 9.18-9.18Z" />
    </svg>
  );
}

function Avatar({ size = 86, ring = true }) {
  return (
    <span className="grid shrink-0 place-items-center rounded-full" style={{ width: size, height: size, padding: ring ? Math.max(2, size * 0.035) : 0, background: ring ? RING : 'transparent' }}>
      <span className="grid h-full w-full place-items-center overflow-hidden rounded-full" style={{ padding: ring ? Math.max(2, size * 0.03) : 0, background: C.bg }}>
        <img src={INSTAGRAM.avatar} alt={`${INSTAGRAM.handle}'s profile picture`} draggable="false" className="h-full w-full rounded-full object-cover" />
      </span>
    </span>
  );
}

const ReelGlyph = ({ size = 18 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" aria-hidden="true">
    <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
    <path d="M2.5 8h19M8.5 2.5l3 5.5M14.5 2.5l3 5.5" />
    <path d="M10 11.3v6.4l5.3-3.2z" fill="currentColor" stroke="none" />
  </svg>
);
const CarouselGlyph = ({ size = 18 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
    <path d="M7 3h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" />
    <path d="M3 7v12a2 2 0 0 0 2 2h12" fill="none" stroke="currentColor" strokeWidth="2" />
  </svg>
);
const TaggedGlyph = ({ size = 18 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" aria-hidden="true">
    <path d="M10.2 18.5 12 21l1.8-2.5H19a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v11.5a2 2 0 0 0 2 2z" />
    <circle cx="12" cy="9.5" r="2.8" />
    <path d="M7 16a5.5 5.5 0 0 1 10 0" />
  </svg>
);
const IgGlyph = ({ size = 22 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4.2" />
    <circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" />
  </svg>
);

function Button({ children, onClick, primary, className = '', ...rest }) {
  const [hover, setHover] = useState(false);
  const bg = primary ? (hover ? C.blueHover : C.blue) : hover ? C.btnHover : C.btn;
  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className={`flex h-8 items-center justify-center gap-1 rounded-lg px-4 text-[14px] font-semibold text-white transition-colors duration-150 active:scale-[.98] ${className}`}
      style={{ background: bg }}
      {...rest}
    >
      {children}
    </button>
  );
}

/** Keyboard handling for the overlays (Escape / arrows). The desktop skips nested dialogs. */
function useKeys(map) {
  const ref = useRef(map);
  ref.current = map;
  useEffect(() => {
    const on = (e) => {
      const fn = ref.current[e.key];
      if (!fn) return;
      e.preventDefault();
      fn();
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, []);
}

// ── Story viewer (highlights) ────────────────────────────────
const STORY_MS = 5000;

function StoryViewer({ highlight, onClose, wide }) {
  const frames = highlight.items.map((c) => byCode[c]).filter((p) => p?.thumb);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const next = useCallback(() => (i < frames.length - 1 ? setI(i + 1) : onClose()), [i, frames.length, onClose]);
  const prev = () => setI((n) => Math.max(0, n - 1));
  useKeys({ Escape: onClose, ArrowRight: next, ArrowLeft: prev });
  const frame = frames[i];

  return (
    <motion.div
      role="dialog"
      aria-label={`${highlight.label} highlight`}
      className="absolute inset-0 z-40 flex items-center justify-center bg-[#1a1a1a]"
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.92 }}
      transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
    >
      <style>{'@keyframes tt-story{from{transform:scaleX(0)}to{transform:scaleX(1)}}'}</style>
      <div className={`relative overflow-hidden bg-black ${wide ? 'aspect-[9/16] h-[calc(100%-24px)] rounded-xl' : 'h-full w-full'}`}
        onPointerDown={() => setPaused(true)} onPointerUp={() => setPaused(false)} onPointerLeave={() => setPaused(false)}>
        <AnimatePresence initial={false} mode="popLayout">
          <motion.img
            key={frame.code}
            src={frame.thumb}
            alt={`${highlight.label}: ${frame.type} from ${fmtDate(frame.date)}`}
            draggable="false"
            className="absolute inset-0 h-full w-full object-contain"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          />
        </AnimatePresence>
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/60 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/60 to-transparent" />

        {/* progress */}
        <div className="absolute inset-x-2 top-2 z-10 flex gap-1">
          {frames.map((f, n) => (
            <span key={f.code} className="h-[2px] flex-1 overflow-hidden rounded-full bg-white/35">
              {n < i && <span className="block h-full w-full bg-white" />}
              {n === i && (
                <span
                  key={`${f.code}-${i}`}
                  className="block h-full origin-left bg-white"
                  style={{ animation: `tt-story ${STORY_MS}ms linear forwards`, animationPlayState: paused ? 'paused' : 'running' }}
                  onAnimationEnd={next}
                />
              )}
            </span>
          ))}
        </div>

        {/* header */}
        <div className="absolute inset-x-3 top-5 z-10 flex items-center gap-2 text-white">
          <Avatar size={32} ring={false} />
          <span className="text-[13px] font-semibold">{highlight.label}</span>
          <span className="text-[13px] text-white/70">{fmtDate(frame.date).replace(/, \d{4}$/, '')}</span>
          <button type="button" aria-label="Close story" onClick={onClose} className="ml-auto grid h-8 w-8 place-items-center rounded-full transition hover:bg-white/10">
            <Glyph name="close" size={22} strokeWidth={2} />
          </button>
        </div>

        {/* tap zones */}
        <button type="button" aria-label="Previous story" onClick={prev} className="absolute bottom-16 left-0 top-16 z-[5] w-1/3 cursor-w-resize" />
        <button type="button" aria-label="Next story" onClick={next} className="absolute bottom-16 right-0 top-16 z-[5] w-2/3 cursor-e-resize" />

        {/* footer */}
        <a href={frame.url} target="_blank" rel="noopener noreferrer"
          className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-white/15 px-4 py-2 text-[13px] font-semibold text-white backdrop-blur-md transition hover:bg-white/25">
          {frame.type === 'reel' ? <ReelGlyph size={16} /> : <CarouselGlyph size={15} />}
          {frame.type === 'reel' ? 'Watch reel' : 'View post'} <Glyph name="ext" size={13} strokeWidth={2} />
        </a>
      </div>

      {/* desktop side arrows */}
      {i > 0 && (
        <button type="button" aria-label="Previous" onClick={prev} className={`absolute left-3 top-1/2 z-10 h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-black shadow transition hover:bg-white ${wide ? 'grid' : 'hidden'}`}>
          <Glyph name="left" size={16} strokeWidth={2.6} />
        </button>
      )}
      <button type="button" aria-label="Next" onClick={next} className={`absolute right-3 top-1/2 z-10 h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-black shadow transition hover:bg-white ${wide ? 'grid' : 'hidden'}`}>
        <Glyph name="right" size={16} strokeWidth={2.6} />
      </button>
    </motion.div>
  );
}

// ── Post viewer ──────────────────────────────────────────────
function PostViewer({ list, index, setIndex, onClose, liked, toggleLike, wide }) {
  const post = list[index];
  const [playing, setPlaying] = useState(false);
  const [burst, setBurst] = useState(0);
  const [copied, setCopied] = useState(false);
  const isLiked = liked.has(post.code);
  const prev = () => index > 0 && setIndex(index - 1);
  const next = () => index < list.length - 1 && setIndex(index + 1);
  useKeys({ Escape: onClose, ArrowLeft: prev, ArrowRight: next });
  useEffect(() => { setPlaying(false); setCopied(false); }, [post.code]);

  const like = () => {
    if (!isLiked) toggleLike(post.code);
    setBurst((b) => b + 1);
  };
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ url: post.url, title: `@${INSTAGRAM.handle} on Instagram` });
      else { await navigator.clipboard.writeText(post.url); setCopied(true); setTimeout(() => setCopied(false), 1600); }
    } catch { /* share sheet dismissed */ }
  };
  const embed = `https://www.instagram.com/${post.type === 'reel' ? 'reel' : 'p'}/${post.code}/embed/captioned/`;

  const media = (
    <div className="relative h-full w-full select-none bg-black" onDoubleClick={like}>
      {playing ? (
        <iframe
          title={`Instagram ${post.type} by ${INSTAGRAM.handle}`}
          src={embed}
          allow="autoplay; encrypted-media; picture-in-picture; clipboard-write"
          className="absolute inset-0 h-full w-full border-0 bg-white"
        />
      ) : (
        <>
          {post.thumb ? (
            <FadeImage src={post.thumb} alt={`${post.type === 'reel' ? 'Reel' : 'Post'} by ${INSTAGRAM.handle} on ${fmtDate(post.date)}`} className="h-full w-full bg-black" imgClassName="!object-contain" />
          ) : (
            <div className="grid h-full w-full place-items-center text-center" style={{ color: C.muted }}>
              <span className="flex flex-col items-center gap-2"><IgGlyph size={40} /><span className="text-[13px]">Preview not available</span></span>
            </div>
          )}
          <button type="button" onClick={() => setPlaying(true)} aria-label={post.type === 'reel' ? 'Play reel' : 'Open post'}
            className="group absolute inset-0 grid place-items-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-black/45 text-white backdrop-blur-sm transition duration-200 group-hover:scale-110 group-hover:bg-black/60">
              {post.type === 'reel'
                ? <Glyph name="play" size={30} filled strokeWidth={0} className="ml-1" />
                : <CarouselGlyph size={26} />}
            </span>
          </button>
        </>
      )}
      <AnimatePresence>
        {burst > 0 && (
          <motion.span
            key={burst}
            className="pointer-events-none absolute inset-0 z-10 grid place-items-center text-white drop-shadow-2xl"
            initial={{ scale: 0.3, opacity: 0 }}
            animate={{ scale: [0.3, 1.15, 1], opacity: [0, 1, 1] }}
            exit={{ scale: 1.3, opacity: 0 }}
            transition={{ duration: 0.45 }}
            onAnimationComplete={() => setTimeout(() => setBurst(0), 250)}
          >
            <Glyph name="heart" size={96} filled />
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );

  const details = (
    <div className="flex min-h-0 flex-col" style={{ background: C.bg }}>
      <div className="flex shrink-0 items-center gap-3 border-b px-4 py-3" style={{ borderColor: C.line }}>
        <Avatar size={32} ring={false} />
        <a href={INSTAGRAM.url} target="_blank" rel="noopener noreferrer" className="flex min-w-0 items-center gap-1 text-[14px] font-semibold hover:opacity-70">
          <span className="truncate">{INSTAGRAM.handle}</span>{INSTAGRAM.verified && <Verified size={12} />}
        </a>
      </div>
      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto px-4 py-3 text-[14px] leading-snug">
        <p style={{ color: C.muted }}>
          {post.type === 'reel' ? 'Reel' : 'Carousel post'} · {fmtDate(post.date)}
        </p>
        <p style={{ color: C.muted }}>
          {playing
            ? 'Caption, likes and comments are shown in the post above, straight from Instagram.'
            : `${post.type === 'reel' ? 'Play the reel' : 'Open the post'} to see its caption, likes and comments from Instagram.`}
        </p>
      </div>
      <div className="shrink-0 border-t px-4 pb-3 pt-2" style={{ borderColor: C.line }}>
        <div className="flex items-center gap-4">
          <button type="button" onClick={() => toggleLike(post.code)} aria-pressed={isLiked} aria-label={isLiked ? 'Unlike' : 'Like'} className="transition hover:opacity-60 active:scale-90">
            <motion.span key={String(isLiked)} initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 600, damping: 14 }}
              className="block" style={{ color: isLiked ? '#ff3040' : C.text }}>
              <Glyph name="heart" size={24} filled={isLiked} />
            </motion.span>
          </button>
          <a href={post.url} target="_blank" rel="noopener noreferrer" aria-label="Comment on Instagram" className="transition hover:opacity-60"><Glyph name="comment" size={24} /></a>
          <button type="button" onClick={share} aria-label="Share" className="transition hover:opacity-60"><Glyph name="share" size={22} /></button>
          <AnimatePresence>
            {copied && <motion.span initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="text-[12px]" style={{ color: C.muted }}>Link copied</motion.span>}
          </AnimatePresence>
          <a href={post.url} target="_blank" rel="noopener noreferrer" aria-label="Open on Instagram" className="ml-auto transition hover:opacity-60"><Glyph name="ext" size={20} /></a>
        </div>
        <a href={post.url} target="_blank" rel="noopener noreferrer" className="mt-2 block text-[12px] hover:underline" style={{ color: C.muted }}>
          View likes and comments on Instagram
        </a>
      </div>
    </div>
  );

  return (
    <motion.div
      role="dialog"
      aria-label="Instagram post"
      className="absolute inset-0 z-30 flex items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
    >
      <button type="button" aria-label="Close post" onClick={onClose} className="absolute inset-0 cursor-default bg-black/70" />
      <button type="button" aria-label="Close" onClick={onClose} className="absolute right-2 top-2 z-20 grid h-9 w-9 place-items-center rounded-full text-white transition hover:bg-white/10">
        <Glyph name="close" size={22} strokeWidth={2} />
      </button>

      <motion.div
        key={post.code}
        className={`relative z-10 flex overflow-hidden shadow-2xl ${wide ? 'h-[calc(100%-48px)] w-[calc(100%-112px)] max-w-[900px] flex-row rounded-[4px]' : 'h-full w-full flex-col'}`}
        style={{ background: C.bg, color: C.text }}
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
      >
        {!wide && (
          <div className="flex shrink-0 items-center gap-2 border-b px-2 py-2" style={{ borderColor: C.line }}>
            <button type="button" onClick={onClose} aria-label="Back to profile" className="grid h-8 w-8 place-items-center rounded-full transition hover:bg-white/10"><Glyph name="left" /></button>
            <span className="text-[15px] font-semibold">{post.type === 'reel' ? 'Reel' : 'Post'}</span>
          </div>
        )}
        <div className={wide ? 'relative min-w-0 flex-[1.35]' : 'relative min-h-0 flex-1'}>{media}</div>
        <div className={wide ? 'flex w-[300px] shrink-0 flex-col border-l' : 'flex max-h-[42%] shrink-0 flex-col'} style={{ borderColor: C.line }}>{details}</div>
      </motion.div>

      {/* prev / next */}
      {index > 0 && (
        <button type="button" aria-label="Previous post" onClick={prev}
          className={`absolute top-1/2 z-20 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-black shadow transition hover:bg-white ${wide ? 'left-4' : 'left-2'}`}>
          <Glyph name="left" size={16} strokeWidth={2.6} />
        </button>
      )}
      {index < list.length - 1 && (
        <button type="button" aria-label="Next post" onClick={next}
          className={`absolute top-1/2 z-20 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-black shadow transition hover:bg-white ${wide ? 'right-4' : 'right-2'}`}>
          <Glyph name="right" size={16} strokeWidth={2.6} />
        </button>
      )}
    </motion.div>
  );
}

// ── Grid tile ────────────────────────────────────────────────
function Tile({ post, onOpen, aspect, showType = true, liked }) {
  return (
    <button type="button" onClick={onOpen}
      aria-label={`Open ${post.type === 'reel' ? 'reel' : 'post'} from ${fmtDate(post.date)}`}
      className={`group relative block w-full overflow-hidden ${aspect}`} style={{ background: '#121212' }}>
      {post.thumb ? (
        <FadeImage src={post.thumb} alt="" className="h-full w-full" imgClassName="transition-transform duration-500 group-hover:scale-[1.03]" />
      ) : (
        <span className="flex h-full w-full flex-col items-center justify-center gap-2 px-2 text-center" style={{ color: C.muted }}>
          <IgGlyph size={28} />
          <span className="text-[11px] leading-tight">View on Instagram</span>
        </span>
      )}
      {showType && (
        <span className="pointer-events-none absolute right-2 top-2 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,.6)]">
          {post.type === 'reel' ? <ReelGlyph size={18} /> : <CarouselGlyph size={17} />}
        </span>
      )}
      {/* hover: engagement isn't public, so show what the item is and when it was posted */}
      <span className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-black/0 text-white opacity-0 transition duration-200 group-hover:bg-black/40 group-hover:opacity-100">
        <span className="flex items-center gap-1.5 text-[13px] font-semibold">
          {liked ? <Glyph name="heart" size={16} filled /> : post.type === 'reel' ? <Glyph name="play" size={15} filled strokeWidth={0} /> : <CarouselGlyph size={15} />}
          {post.type === 'reel' ? 'Reel' : 'Post'}
        </span>
        <span className="text-[11px] text-white/80">{fmtDate(post.date).replace(/, \d{4}$/, '')}</span>
      </span>
    </button>
  );
}

// ── App ──────────────────────────────────────────────────────
const TABS = [
  { id: 'posts', label: 'Posts', Icon: () => <Glyph name="grid" size={13} strokeWidth={2} /> },
  { id: 'reels', label: 'Reels', Icon: () => <ReelGlyph size={14} /> },
  { id: 'tagged', label: 'Tagged', Icon: () => <TaggedGlyph size={14} /> },
];

export default function InstagramApp({ launch, width = 440 }) {
  const wide = width >= 640;
  const [tab, setTab] = useState('posts');
  const [following, setFollowing] = useState(false);
  const [viewer, setViewer] = useState(null); // { list, index }
  const [story, setStory] = useState(null);
  const [seen, setSeen] = useState(() => new Set());
  const [liked, setLiked] = useState(() => new Set());
  const toggleLike = (code) =>
    setLiked((prev) => {
      const next = new Set(prev);
      next.has(code) ? next.delete(code) : next.add(code);
      return next;
    });

  const posts = INSTAGRAM.items;
  const reels = posts.filter((p) => p.type === 'reel');
  const list = tab === 'reels' ? reels : posts;

  const stats = [
    INSTAGRAM.postCount != null && { n: INSTAGRAM.postCount, l: 'posts' },
    INSTAGRAM.followers != null && { n: INSTAGRAM.followers, l: 'followers' },
    INSTAGRAM.following != null && { n: INSTAGRAM.following, l: 'following' },
  ].filter(Boolean);

  const followBtn = (
    <Button primary={!following} onClick={() => setFollowing((f) => !f)} aria-pressed={following} className={wide ? '' : 'flex-1'}>
      {following ? <>Following <Glyph name="chev" size={13} strokeWidth={2.4} className="rotate-90" /></> : 'Follow'}
    </Button>
  );
  const messageBtn = <Button onClick={() => launch?.('messages')} className={wide ? '' : 'flex-1'}>Message</Button>;

  const nameBlock = (
    <div className="text-[14px] leading-[18px]">
      <p className="font-semibold">{INSTAGRAM.displayName}</p>
      <p style={{ color: C.muted }}>{INSTAGRAM.category}</p>
      {INSTAGRAM.bio.map((line) => <p key={line}>{line}</p>)}
      <a href={INSTAGRAM.website.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold hover:underline" style={{ color: C.link }}>
        <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></svg>
        {INSTAGRAM.website.label}
      </a>
    </div>
  );

  const statRow = (
    <ul className={`flex ${wide ? 'gap-10' : 'flex-1 justify-around text-center'}`}>
      {stats.map((s) => (
        <li key={s.l} className={`list-none text-[14px] ${wide ? '' : 'flex flex-col'}`}>
          <span className="font-semibold">{s.n}</span>
          <span style={{ color: wide ? C.text : C.muted }} className={wide ? 'ml-1' : 'text-[13px]'}>{s.l}</span>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="relative h-full overflow-hidden" style={{ background: C.bg, color: C.text, fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif' }}>
      <div className="h-full overflow-y-auto overscroll-contain">
        {/* top bar */}
        <div className="sticky top-0 z-20 flex h-11 items-center justify-between border-b px-4 backdrop-blur" style={{ background: 'rgba(0,0,0,.88)', borderColor: C.line }}>
          <p className="flex min-w-0 items-center gap-1.5 text-[16px] font-bold">
            <span className="truncate">{INSTAGRAM.handle}</span>
            {INSTAGRAM.verified && <Verified size={14} />}
          </p>
          <a href={INSTAGRAM.url} target="_blank" rel="noopener noreferrer" aria-label="Open on Instagram" className="grid h-8 w-8 place-items-center rounded-full transition hover:bg-white/10">
            <Glyph name="ext" />
          </a>
        </div>

        <div className={`mx-auto ${wide ? 'max-w-[935px] px-8' : ''}`}>
          {/* Profile header */}
          <motion.header initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.08 }}
            className={wide ? 'flex items-start gap-16 pb-8 pt-8' : 'px-4 pt-4'}>
            {wide ? (
              <>
                <div className="flex w-[180px] shrink-0 justify-center"><Avatar size={150} /></div>
                <div className="min-w-0 flex-1 space-y-4 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="mr-3 flex items-center gap-1.5 text-[20px]">{INSTAGRAM.handle}{INSTAGRAM.verified && <Verified size={18} />}</h2>
                    {followBtn}{messageBtn}
                  </div>
                  {statRow}
                  {nameBlock}
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-5">
                  <Avatar size={86} />
                  {statRow}
                </div>
                <div className="mt-3">{nameBlock}</div>
                <div className="mt-3 flex gap-2">{followBtn}{messageBtn}</div>
              </>
            )}
          </motion.header>

          {/* Highlights */}
          <ul className={`flex overflow-x-auto ${wide ? 'gap-10 px-6 pb-10' : 'gap-4 px-4 py-4'}`} aria-label="Highlights">
            {INSTAGRAM.highlights.map((h) => {
              const cover = byCode[h.items[0]];
              const size = wide ? 77 : 64;
              return (
                <li key={h.label} className="list-none">
                  <button type="button" onClick={() => { setStory(h); setSeen((s) => new Set(s).add(h.label)); }}
                    className="group flex shrink-0 flex-col items-center gap-1.5" style={{ width: size + 8 }} aria-label={`Open ${h.label} highlight`}>
                    <span className="block rounded-full p-[2px] transition-transform duration-200 group-hover:scale-105 group-active:scale-95"
                      style={{ width: size + 8, height: size + 8, background: seen.has(h.label) ? C.btn : C.line }}>
                      <span className="block h-full w-full overflow-hidden rounded-full p-[3px]" style={{ background: C.bg }}>
                        <img src={cover.thumb} alt="" draggable="false" className="h-full w-full rounded-full object-cover" loading="lazy" />
                      </span>
                    </span>
                    <span className="w-full truncate text-center text-[12px] font-semibold">{h.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Tabs */}
          <div role="tablist" aria-label="Profile content" className={`flex border-t ${wide ? 'justify-center gap-14' : ''}`} style={{ borderColor: C.line }}>
            {TABS.map(({ id, label, Icon }) => {
              const on = tab === id;
              return (
                <button key={id} type="button" role="tab" aria-selected={on} onClick={() => setTab(id)}
                  className={`relative flex h-[52px] items-center justify-center gap-1.5 text-[12px] font-semibold uppercase tracking-[1px] transition-colors ${wide ? '' : 'flex-1'}`}
                  style={{ color: on ? C.text : C.muted }}>
                  {on && <motion.span layoutId="ig-tab" className="absolute inset-x-0 -top-px h-px" style={{ background: C.text }} transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
                  <Icon /> {label}
                </button>
              );
            })}
          </div>

          {/* Content */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={tab} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="pb-6">
              {tab === 'tagged' ? (
                <div className="flex flex-col items-center px-6 py-14 text-center">
                  <span className="mb-4 grid h-16 w-16 place-items-center rounded-full border-2" style={{ borderColor: C.text }}><TaggedGlyph size={30} /></span>
                  <p className="text-[24px] font-extrabold">Photos of {INSTAGRAM.handle}</p>
                  <p className="mt-2 max-w-[320px] text-[14px]" style={{ color: C.muted }}>Posts where people tag {INSTAGRAM.handle} appear on Instagram.</p>
                  <a href={`${INSTAGRAM.url}tagged/`} target="_blank" rel="noopener noreferrer" className="mt-4 text-[14px] font-semibold hover:underline" style={{ color: C.blue }}>
                    See tagged posts on Instagram
                  </a>
                </div>
              ) : (
                <motion.ul className={`grid grid-cols-3 ${wide ? 'gap-1' : 'gap-[2px]'}`}
                  initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.03 } } }}>
                  {list.map((post, i) => (
                    <motion.li key={post.code} className="list-none" variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.3 } } }}>
                      <Tile post={post} aspect={tab === 'reels' ? 'aspect-[9/16]' : 'aspect-[3/4]'} showType={tab === 'posts'} liked={liked.has(post.code)}
                        onOpen={() => setViewer({ list, index: i })} />
                    </motion.li>
                  ))}
                </motion.ul>
              )}
            </motion.div>
          </AnimatePresence>

          <a href={INSTAGRAM.url} target="_blank" rel="noopener noreferrer"
            className="mx-auto mb-6 flex w-fit items-center gap-2 rounded-lg px-4 py-2 text-[14px] font-semibold transition hover:bg-white/10" style={{ color: C.text }}>
            <IgGlyph size={18} /> See all posts on Instagram
          </a>
        </div>
      </div>

      <AnimatePresence>
        {viewer && (
          <PostViewer
            list={viewer.list}
            index={viewer.index}
            setIndex={(index) => setViewer((v) => ({ ...v, index }))}
            onClose={() => setViewer(null)}
            liked={liked}
            toggleLike={toggleLike}
            wide={wide}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {story && <StoryViewer key={story.label} highlight={story} onClose={() => setStory(null)} wide={wide} />}
      </AnimatePresence>
    </div>
  );
}
