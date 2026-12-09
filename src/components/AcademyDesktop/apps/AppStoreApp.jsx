import { forwardRef, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import { STORE_CATEGORIES, STORE_COURSES } from '../academyData';
import { FadeImage, Glyph } from '../ui';

const catById = Object.fromEntries(STORE_CATEGORIES.map((c) => [c.id, c]));
const countFor = (id) => (id === 'all' ? STORE_COURSES.length : STORE_COURSES.filter((c) => c.category === id).length);
const EASE = [0.22, 1, 0.36, 1];

const external = (course) => ({
  href: course.href,
  target: '_blank',
  rel: 'noopener noreferrer',
  'aria-label': `${course.title} — view course (opens in a new tab)`,
});

function Price({ course, size = 'text-[15px]' }) {
  const numeric = /₹/.test(course.price);
  return (
    <span className="flex min-w-0 flex-wrap items-baseline gap-x-1.5">
      <span className={`${numeric ? size : 'text-[12px] leading-tight'} font-bold text-white`}>{course.price}</span>
      {course.was && <span className="text-[12px] text-white/40 line-through">{course.was}</span>}
    </span>
  );
}

function ViewButton({ className = '' }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 rounded-full bg-[#0a84ff] px-3.5 py-1.5 text-[12px] font-bold text-white shadow-[0_4px_12px_-4px_rgba(10,132,255,.7)] transition group-hover:bg-[#3395ff] ${className}`}>
      View Course <Glyph name="ext" size={12} strokeWidth={2.4} />
    </span>
  );
}

/** Large banner for the first course, like the App Store's "Today" story card. */
function Featured({ course, wide }) {
  return (
    <motion.a {...external(course)}
      initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }}
      whileHover={{ y: -3 }}
      className="group relative mb-7 block overflow-hidden rounded-2xl border border-white/10 shadow-[0_24px_50px_-20px_rgba(0,0,0,.8)]">
      {/* sized by the window, not the screen: a tall card in narrow windows, a wide banner otherwise */}
      <FadeImage src={course.image} alt="" loading="eager" className={`w-full ${wide ? 'aspect-[21/8]' : 'aspect-[4/5]'}`} imgClassName="transition-transform duration-700 group-hover:scale-[1.04]" />
      <span className={`absolute inset-0 ${wide ? 'bg-gradient-to-r from-black/90 via-black/55 to-black/0' : 'bg-gradient-to-t from-black/95 via-black/55 to-black/0'}`} />
      <span className={`absolute flex flex-col gap-2 ${wide ? 'inset-y-0 left-0 max-w-[58%] justify-end p-7' : 'inset-x-0 bottom-0 p-5'}`}>
        <span className="text-[11px] font-bold uppercase tracking-[.14em] text-sky-300">Featured · {course.badge}</span>
        <span className={`font-bold leading-tight text-white ${wide ? 'text-[26px]' : 'text-xl'}`}>{course.title}</span>
        <span className="line-clamp-2 text-[13px] leading-relaxed text-white/75">{course.summary}</span>
        <span className="mt-1 flex flex-wrap items-center gap-3">
          <Price course={course} size="text-lg" />
          <span className="text-[12px] text-white/55">{course.duration} · {course.format}</span>
          <ViewButton />
        </span>
      </span>
    </motion.a>
  );
}

// forwardRef: AnimatePresence's popLayout mode measures each card through a ref.
const CourseCard = forwardRef(function CourseCard({ course, root, index }, ref) {
  return (
    <motion.li ref={ref} layout className="list-none"
      initial={{ opacity: 0, y: 22, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.18 } }}
      viewport={{ root, once: true, amount: 0.15 }}
      transition={{ duration: 0.45, ease: EASE, delay: (index % 3) * 0.06 }}>
      <motion.a {...external(course)} whileHover={{ y: -4 }} transition={{ type: 'spring', stiffness: 400, damping: 28 }}
        className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/[.08] bg-white/[.05] shadow-[0_10px_30px_-18px_rgba(0,0,0,.9)] transition-colors hover:border-white/20 hover:bg-white/[.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400">
        <span className="relative block">
          <FadeImage src={course.image} alt={course.title} loading="eager" className="aspect-[16/9] w-full" imgClassName="transition-transform duration-500 group-hover:scale-[1.06]" />
          <span className="absolute left-2.5 top-2.5 rounded-full bg-black/55 px-2.5 py-1 text-[10.5px] font-semibold text-white backdrop-blur-md">{course.badge}</span>
        </span>
        <span className="flex flex-1 flex-col gap-1.5 p-4">
          <span className="text-[10.5px] font-bold uppercase tracking-[.12em] text-sky-400">{catById[course.category].label}</span>
          <span className="line-clamp-2 text-[15px] font-semibold leading-snug text-white">{course.title}</span>
          <span className="line-clamp-2 text-[12.5px] leading-relaxed text-white/55">{course.summary}</span>
          <span className="mt-0.5 flex items-center gap-1.5 truncate text-[11.5px] text-white/45">
            <Glyph name="clock" size={12} /> <span className="truncate">{course.duration} · {course.format}</span>
          </span>
          <span className="mt-auto flex flex-wrap items-end justify-between gap-2 border-t border-white/[.07] pt-3">
            <span className="min-w-0">
              <Price course={course} />
              {course.note && <span className="block truncate text-[10.5px] text-white/40">{course.note}</span>}
            </span>
            <ViewButton />
          </span>
        </span>
      </motion.a>
    </motion.li>
  );
});

/** Mac App Store–style catalog of every Tech Tycoon course. Cards open the course page in a new tab. */
export default function AppStoreApp({ width }) {
  const [cat, setCat] = useState('all');
  const [query, setQuery] = useState('');
  const scroller = useRef(null);
  const wide = width >= 700;

  const q = query.trim().toLowerCase();
  const list = useMemo(
    () => STORE_COURSES.filter((c) => (cat === 'all' || c.category === cat)
      && (!q || `${c.title} ${c.summary} ${c.badge} ${c.format}`.toLowerCase().includes(q))),
    [cat, q],
  );
  const showFeatured = cat === 'all' && !q;
  const grid = showFeatured ? list.slice(1) : list;
  const current = catById[cat];

  const pick = (id) => {
    setCat(id);
    scroller.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const search = (
    <label className="flex items-center gap-2 rounded-lg bg-white/[.08] px-2.5 py-1.5 text-white/45 ring-1 ring-white/[.06] focus-within:ring-sky-400/60">
      <Glyph name="search" size={14} />
      <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search courses"
        aria-label="Search courses" className="w-full min-w-0 bg-transparent text-[13px] text-white outline-none placeholder:text-white/40" />
    </label>
  );

  return (
    <LayoutGroup id="appstore">
      <div className={`flex h-full text-white ${wide ? '' : 'flex-col'}`}>
        {wide ? (
          <nav aria-label="Categories" className="flex w-52 shrink-0 flex-col gap-3 border-r border-white/5 bg-white/[.03] p-3">
            {search}
            <ul className="space-y-0.5">
              {STORE_CATEGORIES.map((c) => (
                <li key={c.id}>
                  <button type="button" onClick={() => pick(c.id)} aria-current={cat === c.id ? 'true' : undefined}
                    className={`relative flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-[13px] font-medium transition-colors ${cat === c.id ? 'text-white' : 'text-white/60 hover:bg-white/5 hover:text-white/85'}`}>
                    {cat === c.id && <motion.span layoutId="store-cat" className="absolute inset-0 rounded-lg bg-white/10" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
                    <span className="relative text-sky-400"><Glyph name={c.glyph} size={16} /></span>
                    <span className="relative flex-1">{c.label}</span>
                    <span className="relative text-[11px] text-white/35">{countFor(c.id)}</span>
                  </button>
                </li>
              ))}
            </ul>
            <a href="https://course.techtycoon.in/" target="_blank" rel="noopener noreferrer"
              className="mt-auto flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12px] text-white/45 transition hover:bg-white/5 hover:text-white/80">
              <Glyph name="globe" size={14} /> course.techtycoon.in
            </a>
          </nav>
        ) : (
          <div className="shrink-0 space-y-2 border-b border-white/5 px-3 pb-2.5 pt-2">
            {search}
            <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-0.5">
              {STORE_CATEGORIES.map((c) => (
                <button key={c.id} type="button" onClick={() => pick(c.id)} aria-current={cat === c.id ? 'true' : undefined}
                  className={`relative whitespace-nowrap rounded-full px-3 py-1.5 text-[12px] font-semibold transition-colors ${cat === c.id ? 'text-white' : 'text-white/55'}`}>
                  {cat === c.id && <motion.span layoutId="store-chip" className="absolute inset-0 rounded-full bg-[#0a84ff]" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
                  <span className="relative">{c.label} <span className="opacity-60">{countFor(c.id)}</span></span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div ref={scroller} className={`relative min-h-0 flex-1 overflow-y-auto overscroll-contain scroll-smooth pb-8 pt-4 ${wide ? 'px-6' : 'px-4'}`}>
          <motion.header key={cat + q} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE }} className="mb-5">
            <h2 className={`font-bold tracking-tight ${wide ? 'text-[30px]' : 'text-[26px]'}`}>{q ? 'Search results' : cat === 'all' ? 'Discover' : current.label}</h2>
            <p className="text-[13px] text-white/50">
              {list.length} {list.length === 1 ? 'course' : 'courses'}
              {q ? ` for “${query.trim()}”` : current.sub ? ` · ${current.sub}` : cat === 'all' ? ' · live workshops, bootcamps, self-paced courses and mentorship' : ''}
            </p>
          </motion.header>

          {showFeatured && list[0] && <Featured course={list[0]} wide={wide} />}
          {showFeatured && <h3 className="mb-3 text-lg font-bold">All programs</h3>}

          {list.length === 0 ? (
            <div className="grid h-48 place-items-center text-center text-sm text-white/50">
              <div><Glyph name="search" size={28} className="mx-auto mb-2 opacity-50" />No courses match “{query.trim()}”.</div>
            </div>
          ) : (
            <ul className="grid gap-4" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${wide ? 260 : 230}px, 1fr))` }}>
              <AnimatePresence mode="popLayout">
                {grid.map((c, i) => <CourseCard key={c.id} course={c} root={scroller} index={i} />)}
              </AnimatePresence>
            </ul>
          )}
        </div>
      </div>
    </LayoutGroup>
  );
}
