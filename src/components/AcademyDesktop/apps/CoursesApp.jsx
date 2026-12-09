import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BRAND, COURSES } from '../academyData';
import { Glyph, openInNewTab } from '../ui';

const GLYPHS = ['spark', 'live', 'users', 'cap', 'film'];
const glyphFor = (c) => GLYPHS[COURSES.indexOf(c) % GLYPHS.length];

function CourseTile({ course, size = 'h-14 w-14' }) {
  return (
    <span className={`grid shrink-0 place-items-center rounded-[22.5%] bg-gradient-to-br text-white shadow-[0_6px_14px_-4px_rgba(0,0,0,.5)] ${course.accent} ${size}`}>
      <Glyph name={glyphFor(course)} size={24} strokeWidth={2} />
    </span>
  );
}

function PriceButton({ course, onClick, label }) {
  return (
    <button type="button" onClick={onClick}
      className="shrink-0 rounded-full bg-white/10 px-4 py-1 text-[13px] font-bold text-sky-400 transition hover:bg-white/20">
      {label ?? course.price}
    </button>
  );
}

function Detail({ course, onBack, enroll }) {
  return (
    <motion.div key={course.id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 24 }} transition={{ type: 'spring', stiffness: 400, damping: 36 }}
      className="absolute inset-0 overflow-y-auto px-6 pb-8 pt-3">
      <button type="button" onClick={onBack} className="mb-4 flex items-center gap-1 text-sm font-medium text-sky-400 hover:text-sky-300">
        <Glyph name="left" size={16} strokeWidth={2.2} /> Discover
      </button>
      <div className="flex items-start gap-5">
        <CourseTile course={course} size="h-24 w-24" />
        <div className="min-w-0 flex-1">
          <h2 className="text-2xl font-bold tracking-tight text-white">{course.title}</h2>
          <p className="mt-0.5 text-sm text-white/50">{course.tag} · {BRAND.product}</p>
          <div className="mt-4 flex items-center gap-3">
            <button type="button" onClick={enroll} className="rounded-full bg-[#0a84ff] px-5 py-1.5 text-sm font-bold text-white transition hover:bg-[#3395ff]">Enroll · {course.price}</button>
            <span className="text-xs text-white/40">Talk to us in Messages</span>
          </div>
        </div>
      </div>
      <div className="my-6 h-px bg-white/10" />
      <p className="mb-5 text-[15px] leading-relaxed text-white/80">{course.summary}</p>
      <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-white/40">What you get</h3>
      <ul className="space-y-2.5">
        {course.points.map((pt) => (
          <li key={pt} className="flex items-start gap-3 text-[14px] text-white/85">
            <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#0a84ff]/20 text-sky-400"><Glyph name="check" size={13} strokeWidth={2.4} /></span>
            {pt}
          </li>
        ))}
      </ul>
    </motion.div>
  );
}

/** Mac App Store–style course browser. */
export default function CoursesApp({ params, launch, width }) {
  const [openId, setOpenId] = useState(params?.course ?? null);
  useEffect(() => { if (params?.course) setOpenId(params.course); }, [params]);
  const open = COURSES.find((c) => c.id === openId);
  const featured = COURSES[1] ?? COURSES[0];
  const wide = width >= 640;
  const enroll = () => launch('messages');
  // Courses with their own page (e.g. Claude Masterclass) open it in a new tab instead of the detail view
  const openCourse = (c) => (c.href ? openInNewTab(c.href) : setOpenId(c.id));
  const newTab = (c) => (c.href ? `${c.title} (opens in a new tab)` : undefined);

  return (
    <div className="flex h-full text-white">
      {wide && (
        <nav aria-label="Sections" className="w-48 shrink-0 space-y-0.5 border-r border-white/5 bg-white/[.03] p-3">
          {[['Discover', 'star', null], ...COURSES.map((c) => [c.short ?? c.title, glyphFor(c), c.id, c])].map(([label, g, id, c]) => {
            const active = (id ?? null) === (openId ?? null);
            return (
              <button key={label} type="button" onClick={() => (c ? openCourse(c) : setOpenId(null))} aria-label={c && newTab(c)}
                className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-sm font-medium transition-colors ${active ? 'bg-white/10 text-white' : 'text-white/60 hover:bg-white/5'}`}>
                <span className="text-sky-400"><Glyph name={g} size={16} /></span>{label}
              </button>
            );
          })}
        </nav>
      )}

      <div className="relative min-w-0 flex-1 overflow-hidden">
        <AnimatePresence initial={false} mode="wait">
          {open ? (
            <Detail key="detail" course={open} onBack={() => setOpenId(null)} enroll={enroll} />
          ) : (
            <motion.div key="list" initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ type: 'spring', stiffness: 400, damping: 36 }}
              className="absolute inset-0 overflow-y-auto px-6 pb-8 pt-2">
              <h2 className="mb-4 text-[28px] font-bold tracking-tight">Discover</h2>
              {featured && (
                <button type="button" onClick={() => openCourse(featured)} aria-label={newTab(featured)}
                  className={`group relative mb-7 block w-full overflow-hidden rounded-2xl bg-gradient-to-br p-6 text-left shadow-xl ${featured.accent}`}>
                  <span className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-white/20 blur-3xl" />
                  <span className="relative block text-xs font-bold uppercase tracking-wider text-white/75">Featured · {featured.tag}</span>
                  <span className="relative mt-1 block text-2xl font-bold">{featured.title}</span>
                  <span className="relative mt-2 block max-w-md text-sm text-white/85">{featured.summary}</span>
                  <span className="relative mt-4 inline-block rounded-full bg-white/25 px-4 py-1 text-sm font-bold backdrop-blur transition group-hover:bg-white/35">{featured.price}</span>
                </button>
              )}
              <h3 className="mb-2 text-lg font-bold">All programs</h3>
              <ul className="divide-y divide-white/5">
                {COURSES.map((c) => (
                  <li key={c.id} className="flex items-center gap-4 py-3">
                    <button type="button" onClick={() => openCourse(c)} aria-label={newTab(c)} className="flex min-w-0 flex-1 items-center gap-4 text-left">
                      <CourseTile course={c} />
                      <span className="min-w-0">
                        <span className="block truncate text-[15px] font-semibold">{c.title}</span>
                        <span className="block truncate text-[13px] text-white/50">{c.tag}</span>
                      </span>
                    </button>
                    <PriceButton course={c} onClick={() => openCourse(c)} />
                  </li>
                ))}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
