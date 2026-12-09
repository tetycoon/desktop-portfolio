import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BRAND, PROJECTS, photoById } from '../academyData';
import { FadeImage, Glyph, SmartLink } from '../ui';

const KIND_GLYPH = { Training: 'spark', Studio: 'film', Resources: 'book', Bundle: 'grid', Platform: 'play' };

function QuickLook({ project, onClose, LinkComponent }) {
  const photo = photoById(project.photo);
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' || e.key === ' ') { e.preventDefault(); onClose(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <motion.div className="absolute inset-0 z-20 grid place-items-center bg-black/50 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div role="dialog" aria-label={`Quick Look: ${project.title}`} onClick={(e) => e.stopPropagation()}
        initial={{ scale: 0.8, opacity: 0, filter: 'blur(10px)' }} animate={{ scale: 1, opacity: 1, filter: 'blur(0px)' }} exit={{ scale: 0.8, opacity: 0, filter: 'blur(10px)' }}
        transition={{ type: 'spring', stiffness: 350, damping: 30 }}
        className="w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-[#2a2a2a]/95 shadow-[0_30px_60px_rgba(0,0,0,0.5)] backdrop-blur-3xl">
        <div className="flex items-center justify-between px-3 py-2">
          <button type="button" onClick={onClose} aria-label="Close preview" className="grid h-7 w-7 place-items-center rounded-full text-white/60 hover:bg-white/10"><Glyph name="close" size={15} /></button>
          <span className="truncate text-[13px] font-medium text-white/90">{project.title}</span>
          <span className="w-7" />
        </div>
        {photo && <FadeImage src={photo.src} alt={project.title} className="aspect-video w-full" />}
        <div className="space-y-3 p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-white/40">{project.kind}</p>
          <p className="text-[15px] leading-relaxed text-white/85">{project.summary}</p>
          {project.href && (
            <SmartLink href={project.href} external={project.external} LinkComponent={LinkComponent}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0a84ff] px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-[#3395ff]">
              Open {project.external ? 'website' : 'page'} <Glyph name="ext" size={14} strokeWidth={2} />
            </SmartLink>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

// This browser opens from the Courses dock icon, so its labels say "Courses".
const SECTION = 'Courses';
const ALL = 'All Courses';

/** Finder-style browser for Tech Tycoon courses and resources. */
export default function ProjectsApp({ width, LinkComponent }) {
  const kinds = useMemo(() => [ALL, ...new Set(PROJECTS.map((p) => p.kind))], []);
  const [kind, setKind] = useState(ALL);
  const [selected, setSelected] = useState(null);
  const [preview, setPreview] = useState(null);
  const items = kind === ALL ? PROJECTS : PROJECTS.filter((p) => p.kind === kind);
  const wide = width >= 600;
  const touch = width < 500;

  // Space opens Quick Look on the selected item, like Finder
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === ' ' && selected && !preview && document.activeElement?.closest('[data-projects]')) {
        e.preventDefault();
        setPreview(PROJECTS.find((p) => p.id === selected));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected, preview]);

  return (
    <div data-projects="" className="relative flex h-full flex-col text-white">
      <div className="flex min-h-0 flex-1">
        {wide && (
          <nav aria-label="Sidebar" className="w-44 shrink-0 border-r border-white/5 bg-white/[.03] p-3">
            <p className="px-2 pb-1.5 text-[11px] font-semibold text-white/35">Favorites</p>
            {kinds.map((k) => (
              <button key={k} type="button" onClick={() => { setKind(k); setSelected(null); }}
                className={`flex w-full items-center gap-2 rounded-md px-2 py-1 text-left text-[13px] transition-colors ${kind === k ? 'bg-white/10 text-white' : 'text-white/70 hover:bg-white/5'}`}>
                <span className="text-sky-400"><Glyph name={KIND_GLYPH[k] ?? 'folder'} size={15} /></span>{k}
              </button>
            ))}
          </nav>
        )}

        <div className="min-w-0 flex-1 overflow-y-auto p-4" onClick={() => setSelected(null)}>
          {!wide && (
            <div className="-mx-1 mb-3 flex gap-1.5 overflow-x-auto pb-1">
              {kinds.map((k) => (
                <button key={k} type="button" onClick={(e) => { e.stopPropagation(); setKind(k); }}
                  className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${kind === k ? 'bg-white/15 text-white' : 'text-white/60'}`}>{k}</button>
              ))}
            </div>
          )}
          <ul className="grid gap-x-2 gap-y-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(112px, 1fr))' }}>
            {items.map((p) => {
              const photo = photoById(p.photo);
              const sel = selected === p.id;
              return (
                <li key={p.id} className="list-none">
                  <button type="button"
                    onClick={(e) => { e.stopPropagation(); setSelected(p.id); if (touch) setPreview(p); }}
                    onDoubleClick={() => setPreview(p)}
                    className="group flex w-full flex-col items-center gap-1.5 outline-none">
                    <span className={`relative block aspect-[4/3] w-[92px] rounded-md p-1 transition-colors ${sel ? 'bg-white/15' : ''}`}>
                      {photo ? (
                        <FadeImage src={photo.thumb} alt="" className="h-full w-full rounded-[3px] border-2 border-white shadow-[0_3px_8px_rgba(0,0,0,.45)]" />
                      ) : (
                        <span className="relative grid h-full w-full place-items-center text-sky-400 drop-shadow-[0_3px_6px_rgba(0,0,0,.4)]">
                          <Glyph name="folder" size={64} filled strokeWidth={1.2} />
                          <span className="absolute left-1/2 top-[56%] -translate-x-1/2 -translate-y-1/2 text-sky-800/70"><Glyph name={KIND_GLYPH[p.kind] ?? 'folder'} size={18} strokeWidth={2} /></span>
                        </span>
                      )}
                    </span>
                    <span className={`max-w-full truncate rounded px-1.5 text-[12px] leading-5 ${sel ? 'bg-[#0a84ff] text-white' : 'text-white/85'}`}>{p.title}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Path bar */}
      <div className="flex h-7 shrink-0 items-center justify-between border-t border-white/5 px-3 text-[11px] text-white/45">
        <span className="flex items-center gap-1 truncate"><Glyph name="folder" size={12} /> {BRAND.name} <Glyph name="chev" size={10} /> {SECTION} <Glyph name="chev" size={10} /> {kind}</span>
        <span>{items.length} items{!touch ? ' · double-click to preview' : ''}</span>
      </div>

      <AnimatePresence>{preview && <QuickLook project={preview} onClose={() => setPreview(null)} LinkComponent={LinkComponent} />}</AnimatePresence>
    </div>
  );
}
