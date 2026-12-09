import { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from 'framer-motion';

// Values taken from the reference macOS dock.
const BASE = 50; // icon size at rest
const MAX = 85; // icon size directly under the cursor
const RANGE = 150; // cursor distance (px) that still magnifies
const SPRING = { mass: 0.1, stiffness: 150, damping: 12 };

function DockIcon({ item, mouseX, magnify, base, running, hovered, setHovered, onActivate, registerRef }) {
  const ref = useRef(null);
  const distance = useTransform(mouseX, (x) => {
    const r = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return x - r.x - r.width / 2;
  });
  const widthRaw = useTransform(distance, [-RANGE, 0, RANGE], [base, MAX, base]);
  const width = useSpring(widthRaw, SPRING);

  return (
    <motion.li ref={(el) => { ref.current = el; registerRef?.(item.id, el); }} style={{ width: magnify ? width : base }} className="relative flex aspect-square list-none items-center justify-center">
      <motion.button
        type="button"
        aria-label={item.href ? `${item.name} (opens in a new tab)` : `Open ${item.name}`}
        onClick={() => onActivate(item)}
        onHoverStart={() => setHovered(item.id)}
        onHoverEnd={() => setHovered(null)}
        onFocus={() => setHovered(item.id)}
        onBlur={() => setHovered(null)}
        whileTap={{ scale: 0.85 }}
        className="group relative h-full w-full rounded-[22.5%] outline-none focus-visible:ring-2 focus-visible:ring-white/70"
      >
        <span className="absolute inset-[4%] block drop-shadow-lg">
          <item.Icon />
        </span>
        {/* reflection */}
        <span className="pointer-events-none absolute -bottom-2 left-0 right-0 h-4 scale-y-[-1] rounded-full bg-gradient-to-b from-white/20 to-transparent opacity-0 blur-sm transition-opacity group-hover:opacity-40" />
      </motion.button>

      {running && <span aria-hidden="true" className="absolute -bottom-2 h-1 w-1 rounded-full bg-white/80 shadow-[0_0_5px_rgba(255,255,255,0.8)]" />}

      <AnimatePresence>
        {hovered === item.id && (
          <motion.span
            role="tooltip"
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: -15, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.9, transition: { duration: 0.1 } }}
            className="pointer-events-none absolute -top-10 left-1/2 z-50 whitespace-nowrap rounded-lg border border-white/10 px-3 py-1 text-xs font-medium text-white shadow-xl backdrop-blur-md"
            style={{ background: 'var(--tt-tooltip)', x: '-50%' }}
          >
            {item.name}
            <span className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 border-b border-r border-white/10" style={{ background: 'var(--tt-tooltip)' }} />
          </motion.span>
        )}
      </AnimatePresence>
    </motion.li>
  );
}

/**
 * macOS dock. `items` with an `href` open a new tab; the rest call `onLaunch(id)`.
 * Items with group 'links' sit after the divider, like the reference's social links.
 */
export default function Dock({ items, runningIds, onLaunch, registerRef, magnify, compact, hidden }) {
  const mouseX = useMotionValue(Infinity);
  const [hovered, setHovered] = useState(null);
  const base = compact ? 42 : BASE;
  const groups = [items.filter((a) => a.group !== 'links'), items.filter((a) => a.group === 'links')].filter((g) => g.length);

  const activate = (item) => {
    if (item.href) window.open(item.href, '_blank', 'noopener,noreferrer');
    else onLaunch(item.id);
  };

  return (
    <div
      className={`absolute bottom-4 left-0 right-0 z-[9999] flex justify-center transition-all duration-500 ease-out ${
        hidden ? 'pointer-events-none translate-y-24 opacity-0' : 'translate-y-0 opacity-100'
      }`}
    >
      <motion.nav
        layout
        transition={{ layout: { duration: 0.15, ease: 'easeOut' } }}
        aria-label="Dock"
        onMouseMove={(e) => mouseX.set(e.clientX)}
        onMouseLeave={() => mouseX.set(Infinity)}
        className={`flex items-end rounded-[24px] backdrop-blur-3xl ${compact ? 'gap-1.5 px-3 pb-2' : 'gap-2 px-4 pb-2'}`}
        style={{
          background: 'var(--tt-dock)',
          border: '1px solid var(--tt-dock-border)',
          boxShadow: '0 0 0 1px rgba(0, 0, 0, 0.05), 0 20px 50px rgba(0, 0, 0, 0.3), inset 0 0 20px rgba(255, 255, 255, 0.1)',
          height: compact ? 60 : 68,
          willChange: 'width',
        }}
      >
        {groups.map((group, gi) => (
          <ul key={gi} className={`flex items-end ${compact ? 'gap-1.5' : 'gap-2'}`}>
            {gi > 0 && <li aria-hidden="true" className="mx-1 h-10 w-px list-none self-center bg-white/20" />}
            {group.map((item) => (
              <DockIcon
                key={item.id}
                item={item}
                mouseX={mouseX}
                magnify={magnify}
                base={base}
                running={runningIds.includes(item.id)}
                hovered={hovered}
                setHovered={setHovered}
                onActivate={activate}
                registerRef={registerRef}
              />
            ))}
          </ul>
        ))}
      </motion.nav>
    </div>
  );
}
