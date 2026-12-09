import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BRAND, COURSES, COURSE_LINKS, SHORTCUTS } from '../academyData';
import { SmartLink, Glyph, openInNewTab } from '../ui';

const PANES = [
  { id: 'overview', label: 'Overview', glyph: 'home' },
  { id: 'courses', label: 'Courses', glyph: 'cap' },
  { id: 'shortcuts', label: 'Shortcuts', glyph: 'grid' },
  { id: 'contact', label: 'Contact', glyph: 'phone' },
];
// The sidebar tab that shows the course catalog (swapped into "Shortcuts").
const CATALOG_PANE = 'shortcuts';

const fade = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] } },
  exit: { opacity: 0, y: -6, transition: { duration: 0.16 } },
};

function Overview({ go }) {
  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#5373FF] via-[#38B6FF] to-[#72DEFF] p-6 text-white shadow-lg">
        <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-white/15 blur-2xl" />
        <div className="relative flex items-center gap-4">
          <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-white shadow-md">
            <img src={BRAND.logo} alt="Tech Tycoon logo" className="h-12 w-12 object-contain" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.18em] text-white/80">Welcome to</p>
            <h3 className="font-display text-2xl font-bold leading-tight">{BRAND.product}</h3>
          </div>
        </div>
        <p className="relative mt-4 max-w-md text-sm text-white/90">
          Practical AI and digital-marketing education — self-paced courses, live cohorts, workshops and a
          community that learns something new every day.
        </p>
        <div className="relative mt-5 flex flex-wrap gap-2">
          <button type="button" onClick={() => go(CATALOG_PANE)}
            className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-blue-700 shadow transition hover:-translate-y-0.5 hover:shadow-md">
            Explore courses
          </button>
          <SmartLink href={BRAND.academyUrl} external
            className="rounded-full bg-white/20 px-4 py-2 text-sm font-semibold text-white ring-1 ring-white/40 backdrop-blur transition hover:bg-white/30">
            Open academy.techtycoon.in ↗
          </SmartLink>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { t: 'Self-paced', d: 'On-demand video modules, tutorials and certifications.', href: BRAND.academyUrl, s: 'academy.techtycoon.in', g: 'play' },
          { t: 'Live online', d: 'Cohort bootcamps, workshops and masterclasses.', href: BRAND.liveUrl, s: 'course.techtycoon.in', g: 'live' },
          { t: 'Community', d: 'Daily live sessions: one AI tool and one tech news.', action: () => go(CATALOG_PANE), s: 'AI Tycoon Community', g: 'users' },
        ].map((c) => {
          const inner = (
            <>
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-300"><Glyph name={c.g} /></span>
              <p className="mt-3 font-semibold text-slate-800 dark:text-white">{c.t}</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{c.d}</p>
              <p className="mt-2 text-[11px] font-medium text-sky-600 dark:text-sky-300">{c.s}</p>
            </>
          );
          const cls = 'block rounded-xl border border-slate-200/80 bg-white/70 p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md dark:border-white/10 dark:bg-white/5';
          return c.href ? (
            <SmartLink key={c.t} href={c.href} external className={cls}>{inner}</SmartLink>
          ) : (
            <button key={c.t} type="button" onClick={c.action} className={cls}>{inner}</button>
          );
        })}
      </div>
    </div>
  );
}

function Courses({ focusId, launch }) {
  const [open, setOpen] = useState(focusId ?? COURSES[0].id);
  useEffect(() => { if (focusId) setOpen(focusId); }, [focusId]);
  return (
    <div className="space-y-3">
      {COURSES.map((c, i) => {
        const isOpen = open === c.id;
        return (
          <motion.article
            key={c.id}
            layout
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0, transition: { delay: i * 0.05 } }}
            className={`overflow-hidden rounded-2xl border transition-colors ${
              isOpen ? 'border-sky-300/70 bg-white shadow-md dark:border-sky-400/30 dark:bg-white/[.07]' : 'border-slate-200/80 bg-white/60 dark:border-white/10 dark:bg-white/[.03]'
            }`}
          >
            <button type="button" aria-expanded={c.href ? undefined : isOpen} aria-label={c.href ? `${c.title} (opens in a new tab)` : undefined}
              onClick={() => (c.href ? openInNewTab(c.href) : setOpen(isOpen ? null : c.id))} className="flex w-full items-center gap-3 p-4 text-left">
              <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${c.accent} text-white shadow`}><Glyph name="cap" /></span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-slate-800 dark:text-white">{c.title}</span>
                <span className="block text-xs text-slate-500 dark:text-slate-400">{c.tag}</span>
              </span>
              <span className="font-display text-lg font-bold text-blue-600 dark:text-sky-300">{c.price}</span>
              {c.href
                ? <span className="text-slate-400"><Glyph name="ext" size={16} /></span>
                : <motion.span animate={{ rotate: isOpen ? 90 : 0 }} className="text-slate-400"><Glyph name="chev" /></motion.span>}
            </button>
            <AnimatePresence initial={false}>
              {isOpen && !c.href && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="px-4 pb-4">
                    <p className="text-sm text-slate-600 dark:text-slate-300">{c.summary}</p>
                    <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                      {c.points.map((pt) => (
                        <li key={pt} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
                          <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-blue-500 text-white"><Glyph name="check" size={10} /></span>
                          {pt}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <SmartLink href={BRAND.academyUrl} external className="rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow transition hover:bg-blue-700">
                        Enroll on the Academy ↗
                      </SmartLink>
                      <button type="button" onClick={() => launch('messages', { topic: c.title })}
                        className="rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-200 dark:bg-white/10 dark:text-slate-100 dark:hover:bg-white/15">
                        Ask a question
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.article>
        );
      })}
      {/* Course & resource links: same card shell as the programs above; the whole card opens the site in a new tab. */}
      {COURSE_LINKS.map((c, i) => (
        <motion.article
          key={c.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0, transition: { delay: (COURSES.length + i) * 0.05 } }}
          className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/60 transition hover:-translate-y-0.5 hover:border-sky-300/70 hover:shadow-md dark:border-white/10 dark:bg-white/[.03] dark:hover:border-sky-400/30 dark:hover:bg-white/[.07]"
        >
          <a href={c.href} target="_blank" rel="noopener noreferrer" aria-label={`${c.title} (opens in a new tab)`} className="group flex w-full items-center gap-3 p-4 text-left">
            <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${c.accent} text-white shadow transition group-hover:scale-105`}><Glyph name={c.icon} /></span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold text-slate-800 dark:text-white">{c.title}</span>
              <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{c.summary}</span>
            </span>
            <span className="shrink-0 rounded-full bg-blue-600 px-3 py-1 text-xs font-semibold text-white shadow transition group-hover:bg-blue-700">Open ↗</span>
          </a>
        </motion.article>
      ))}
    </div>
  );
}

function Shortcuts({ LinkComponent }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {SHORTCUTS.map((s, i) => (
        <motion.div key={s.label} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1, transition: { delay: i * 0.04 } }}>
          <SmartLink href={s.href} external={s.external} LinkComponent={LinkComponent}
            className="group flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white/70 p-4 transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md dark:border-white/10 dark:bg-white/5 dark:hover:border-sky-400/40">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-[#5373FF] to-[#38B6FF] text-white shadow-sm transition group-hover:scale-105"><Glyph name={s.icon} /></span>
            <span className="mt-3 text-sm font-semibold text-slate-800 dark:text-white">{s.label}</span>
            <span className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">{s.sub}{s.external ? ' ↗' : ''}</span>
          </SmartLink>
        </motion.div>
      ))}
    </div>
  );
}

function Contact({ launch }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white/70 p-5 dark:border-white/10 dark:bg-white/5">
        <img src="/academy/photos/antony-thumb.webp" alt={BRAND.contactPerson} className="h-16 w-16 rounded-full object-cover ring-2 ring-sky-400/60" />
        <div>
          <p className="font-semibold text-slate-800 dark:text-white">{BRAND.contactPerson}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">Customised programs for institutions, corporate training and one-on-one sessions.</p>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <a href={BRAND.phoneHref} className="rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-500 p-4 text-white shadow transition hover:-translate-y-0.5">
          <Glyph name="phone" /><p className="mt-2 text-xs text-white/80">Call</p><p className="font-semibold">{BRAND.phone}</p>
        </a>
        <a href={`mailto:${BRAND.email}`} className="rounded-2xl bg-white/70 p-4 text-slate-800 ring-1 ring-slate-200 transition hover:-translate-y-0.5 dark:bg-white/5 dark:text-white dark:ring-white/10">
          <Glyph name="mail" /><p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Email</p><p className="truncate font-semibold">{BRAND.email}</p>
        </a>
        <button type="button" onClick={() => launch('messages')} className="rounded-2xl bg-white/70 p-4 text-left text-slate-800 ring-1 ring-slate-200 transition hover:-translate-y-0.5 dark:bg-white/5 dark:text-white dark:ring-white/10">
          <Glyph name="chat" /><p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Chat</p><p className="font-semibold">Open Messages</p>
        </button>
      </div>
    </div>
  );
}

export default function AcademyApp({ params, launch, width, LinkComponent }) {
  const [pane, setPane] = useState(params?.pane ?? 'overview');
  useEffect(() => { if (params?.pane) setPane(params.pane); }, [params]);
  const narrow = width < 620;

  return (
    <div className={`flex h-full ${narrow ? 'flex-col' : ''}`}>
      <nav
        aria-label="Academy sections"
        className={
          narrow
            ? 'flex shrink-0 gap-1 overflow-x-auto border-b border-black/5 bg-slate-50/70 px-3 py-2 dark:border-white/5 dark:bg-white/[.02]'
            : 'w-48 shrink-0 space-y-0.5 border-r border-black/5 bg-slate-100/60 p-3 dark:border-white/5 dark:bg-white/[.03]'
        }
      >
        {!narrow && <p className="px-2 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Academy</p>}
        {PANES.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPane(p.id)}
            aria-current={pane === p.id ? 'page' : undefined}
            className={`relative flex items-center gap-2 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors ${
              narrow ? '' : 'w-full'
            } ${pane === p.id ? 'text-white' : 'text-slate-600 hover:bg-black/5 dark:text-slate-300 dark:hover:bg-white/5'}`}
          >
            {pane === p.id && (
              <motion.span layoutId="academy-pane" className="absolute inset-0 rounded-lg bg-blue-500 shadow-sm" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />
            )}
            <span className="relative"><Glyph name={p.glyph} size={16} /></span>
            <span className="relative">{p.label}</span>
          </button>
        ))}
      </nav>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">
        <AnimatePresence mode="wait">
          <motion.div key={pane} {...fade}>
            {pane === 'overview' && <Overview go={setPane} />}
            {/* Content swapped: the Courses tab shows the shortcut links, the Shortcuts tab shows the course catalog. */}
            {pane === 'courses' && <Shortcuts LinkComponent={LinkComponent} />}
            {pane === CATALOG_PANE && <Courses focusId={params?.course} launch={launch} />}
            {pane === 'contact' && <Contact launch={launch} />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
