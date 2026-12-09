import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import { PHOTOS, ALBUMS } from '../academyData';
import { FadeImage, Glyph } from '../ui';

const ALBUM_GLYPH = { 'All Photos': 'photo', Favorites: 'heart', Workshops: 'folder', Creative: 'star', People: 'person' };

function Lightbox({ photos, index, onIndex, onClose, favorites, toggleFav }) {
  const photo = photos[index];
  const [dir, setDir] = useState(0);
  const go = useCallback(
    (d) => {
      setDir(d);
      onIndex((index + d + photos.length) % photos.length);
    },
    [index, photos.length, onIndex],
  );

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, onClose]);

  const fav = favorites.has(photo.id);

  return (
    <motion.div
      className="absolute inset-0 z-30 flex flex-col bg-black/95"
      initial={{ backgroundColor: 'rgba(0,0,0,0)' }}
      animate={{ backgroundColor: 'rgba(0,0,0,0.95)' }}
      exit={{ backgroundColor: 'rgba(0,0,0,0)', transition: { duration: 0.25 } }}
      role="dialog"
      aria-label={`Photo: ${photo.title}`}
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { delay: 0.1 } }}
        exit={{ opacity: 0, transition: { duration: 0.12 } }}
        className="relative z-10 flex items-center justify-between gap-2 px-3 py-2 text-white"
      >
        <button type="button" onClick={onClose} aria-label="Close photo" className="grid h-9 w-9 place-items-center rounded-full bg-white/10 transition hover:bg-white/20">
          <Glyph name="close" />
        </button>
        <div className="min-w-0 text-center">
          <p className="truncate text-sm font-semibold">{photo.title}</p>
          <p className="text-[11px] text-white/60">{index + 1} of {photos.length}{photo.date ? ` · ${photo.date}` : ''}</p>
        </div>
        <button type="button" onClick={() => toggleFav(photo.id)} aria-pressed={fav} aria-label={fav ? 'Remove from favorites' : 'Add to favorites'}
          className="grid h-9 w-9 place-items-center rounded-full bg-white/10 transition hover:bg-white/20">
          <motion.span key={String(fav)} initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 20 }}
            className={fav ? 'text-rose-500' : 'text-white'}>
            <Glyph name="heart" filled={fav} />
          </motion.span>
        </button>
      </motion.div>

      <div className="relative min-h-0 flex-1 overflow-hidden">
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.div
            key={photo.id}
            custom={dir}
            className="absolute inset-0 flex items-center justify-center p-2 sm:p-6"
            variants={{
              enter: (d) => ({ x: d === 0 ? 0 : d > 0 ? '30%' : '-30%', opacity: d === 0 ? 1 : 0 }),
              center: { x: 0, opacity: 1 },
              leave: (d) => ({ x: d > 0 ? '-30%' : '30%', opacity: 0 }),
            }}
            initial="enter"
            animate="center"
            exit="leave"
            transition={{ type: 'spring', stiffness: 300, damping: 34 }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.5}
            onDragEnd={(_, info) => {
              if (info.offset.x < -70 || info.velocity.x < -400) go(1);
              else if (info.offset.x > 70 || info.velocity.x > 400) go(-1);
            }}
          >
            <motion.img
              layoutId={dir === 0 ? `photo-${photo.id}` : undefined}
              src={photo.src}
              alt={photo.title}
              draggable="false"
              className="max-h-full max-w-full select-none rounded-lg object-contain shadow-2xl"
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            />
          </motion.div>
        </AnimatePresence>

        {photos.length > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="Previous photo"
              className="absolute left-2 top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/25 sm:left-4">
              <Glyph name="left" />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next photo"
              className="absolute right-2 top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/25 sm:right-4">
              <Glyph name="right" />
            </button>
          </>
        )}
      </div>

      {/* filmstrip */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.12 } }} exit={{ opacity: 0 }}
        className="flex shrink-0 justify-center gap-1.5 overflow-x-auto px-3 py-3">
        {photos.map((ph, i) => (
          <button key={ph.id} type="button" onClick={() => { setDir(i > index ? 1 : -1); onIndex(i); }} aria-label={`Show ${ph.title}`}
            className={`h-10 w-10 shrink-0 overflow-hidden rounded-md transition ${i === index ? 'opacity-100 ring-2 ring-white' : 'opacity-50 hover:opacity-80'}`}>
            <img src={ph.thumb} alt="" className="h-full w-full object-cover" loading="lazy" />
          </button>
        ))}
      </motion.div>
    </motion.div>
  );
}

export default function PhotosApp({ params, width, setFullscreen }) {
  const [album, setAlbum] = useState(params?.album ?? 'All Photos');
  const [favorites, setFavorites] = useState(() => new Set(PHOTOS.filter((p) => p.favorite).map((p) => p.id)));
  const [index, setIndex] = useState(null);
  useEffect(() => { if (params?.album) setAlbum(params.album); }, [params]);
  // The photo viewer takes over the whole desktop, like full-screen viewing in Photos.
  const viewing = index !== null;
  useEffect(() => { setFullscreen?.(viewing); }, [viewing]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => setFullscreen?.(false), []); // eslint-disable-line react-hooks/exhaustive-deps

  const photos = useMemo(() => {
    if (album === 'All Photos') return PHOTOS;
    if (album === 'Favorites') return PHOTOS.filter((p) => favorites.has(p.id));
    return PHOTOS.filter((p) => p.album === album);
  }, [album, favorites]);

  const toggleFav = (id) =>
    setFavorites((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  // Keep the open photo stable if it drops out of the Favorites list
  const viewList = index !== null && photos.length === 0 ? PHOTOS : photos;
  const safeIndex = index !== null ? Math.min(index, viewList.length - 1) : null;

  const wide = width >= 640;
  const cols = width >= 820 ? 'grid-cols-5' : width >= 560 ? 'grid-cols-4' : 'grid-cols-3';
  const count = (a) => (a === 'All Photos' ? PHOTOS.length : a === 'Favorites' ? favorites.size : PHOTOS.filter((p) => p.album === a).length);

  return (
    <LayoutGroup id="photos">
      <div className={`flex h-full ${wide ? '' : 'flex-col'}`}>
        <nav aria-label="Albums"
          className={wide
            ? 'w-44 shrink-0 space-y-0.5 border-r border-black/5 bg-slate-100/60 p-3 dark:border-white/5 dark:bg-white/[.03]'
            : 'flex shrink-0 gap-1.5 overflow-x-auto border-b border-black/5 px-3 py-2 dark:border-white/5'}>
          {wide && <p className="px-2 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Library</p>}
          {ALBUMS.map((a) => (
            <button key={a} type="button" onClick={() => setAlbum(a)} aria-current={album === a ? 'true' : undefined}
              className={`relative flex items-center gap-2 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors ${wide ? 'w-full' : 'rounded-full'} ${
                album === a ? 'text-slate-900 dark:text-white' : 'text-slate-500 hover:bg-black/5 dark:text-slate-400 dark:hover:bg-white/5'}`}>
              {album === a && <motion.span layoutId="photos-album" className={`absolute inset-0 bg-black/[.07] dark:bg-white/10 ${wide ? 'rounded-lg' : 'rounded-full'}`} transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
              <span className="relative text-sky-500"><Glyph name={ALBUM_GLYPH[a]} size={15} /></span>
              <span className="relative">{a}</span>
              {wide && <span className="relative ml-auto text-[11px] text-slate-400">{count(a)}</span>}
            </button>
          ))}
        </nav>

        <div className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="sticky top-0 z-10 flex items-end justify-between bg-gradient-to-b from-white/95 to-white/0 px-4 pb-3 pt-3 dark:from-slate-900/95 dark:to-slate-900/0">
            <div>
              <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">{album}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">{photos.length} {photos.length === 1 ? 'item' : 'items'}</p>
            </div>
          </div>
          {photos.length === 0 ? (
            <div className="grid h-48 place-items-center text-center text-sm text-slate-500 dark:text-slate-400">
              <div><Glyph name="heart" size={28} className="mx-auto mb-2 opacity-50" />No favorites yet — tap ♥ on a photo.</div>
            </div>
          ) : (
            <motion.ul key={album} className={`grid ${cols} gap-[3px] px-3 pb-6`}
              initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.035 } } }}>
              {photos.map((ph, i) => (
                <motion.li key={ph.id} className="list-none"
                  variants={{ hidden: { opacity: 0, scale: 0.94 }, show: { opacity: 1, scale: 1, transition: { duration: 0.32, ease: [0.22, 1, 0.36, 1] } } }}>
                  <button type="button" onClick={() => setIndex(i)} aria-label={`Open ${ph.title}`}
                    className="group relative block aspect-square w-full overflow-hidden rounded-[4px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400">
                    <motion.div layoutId={`photo-${ph.id}`} className="h-full w-full">
                      <FadeImage src={ph.thumb} alt={ph.title} className="h-full w-full" imgClassName="group-hover:scale-[1.06]" />
                    </motion.div>
                    {favorites.has(ph.id) && (
                      <span className="absolute bottom-1.5 left-1.5 text-white drop-shadow"><Glyph name="heart" size={14} filled /></span>
                    )}
                  </button>
                </motion.li>
              ))}
            </motion.ul>
          )}
        </div>

        <AnimatePresence>
          {safeIndex !== null && viewList.length > 0 && (
            <Lightbox photos={viewList} index={safeIndex} onIndex={setIndex} onClose={() => setIndex(null)} favorites={favorites} toggleFav={toggleFav} />
          )}
        </AnimatePresence>
      </div>
    </LayoutGroup>
  );
}
