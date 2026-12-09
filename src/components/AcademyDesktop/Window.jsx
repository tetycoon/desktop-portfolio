import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

// Motion values from the reference desktop.
const SPRING = { type: 'spring', stiffness: 350, damping: 30 };
const HIDDEN = { opacity: 0, scale: 0.8, filter: 'blur(10px)' };
const SHOWN = { opacity: 1, scale: 1, filter: 'blur(0px)' };
const EDGES = [
  ['w', 'left-0 top-0 h-full w-2 cursor-w-resize'],
  ['e', 'right-0 top-0 h-full w-2 cursor-e-resize'],
  ['n', 'left-0 top-0 h-2 w-full cursor-n-resize'],
  ['s', 'bottom-0 left-0 h-2 w-full cursor-s-resize'],
  ['nw', 'left-0 top-0 h-4 w-4 cursor-nw-resize'],
  ['ne', 'right-0 top-0 h-4 w-4 cursor-ne-resize'],
  ['sw', 'bottom-0 left-0 h-4 w-4 cursor-sw-resize'],
  ['se', 'bottom-0 right-0 h-4 w-4 cursor-se-resize'],
];

const LIGHTS = [
  { key: 'close', label: 'Close window', bg: 'bg-[#ff5f57] hover:bg-[#ff4136]', ink: '#4a0000', path: 'M3 3l6 6M9 3l-6 6' },
  { key: 'minimize', label: 'Minimize window', bg: 'bg-[#ffbd2e] hover:bg-[#ffaa00]', ink: '#4a3000', path: 'M2.5 6h7' },
  { key: 'maximize', label: 'Enter full screen', bg: 'bg-[#28c840] hover:bg-[#1fb134]', ink: '#004a15', path: 'M3.5 8.5 8.5 3.5M5 3.5h3.5V7M7 8.5H3.5V5' },
];

function TrafficLights({ focused, actions }) {
  const [hover, setHover] = useState(null);
  return (
    <div className="flex items-center space-x-2" style={{ opacity: focused ? 1 : 0.6 }} onPointerDown={(e) => e.stopPropagation()}>
      {LIGHTS.map((l) => (
        <button
          key={l.key}
          type="button"
          aria-label={l.label}
          onMouseEnter={() => setHover(l.key)}
          onMouseLeave={() => setHover(null)}
          onClick={actions[l.key]}
          disabled={!actions[l.key]}
          className={`flex h-3 w-3 items-center justify-center rounded-full shadow-inner transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 disabled:opacity-50 ${l.bg}`}
        >
          {hover === l.key && focused && (
            <svg viewBox="0 0 12 12" className="h-2 w-2" fill="none" stroke={l.ink} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={l.path} />
            </svg>
          )}
        </button>
      ))}
    </div>
  );
}

/**
 * A desktop window. Geometry lives in the parent (AcademyDesktop); this component
 * reports drags/resizes through onGeometry(id, { x, y, w, h }).
 */
export default function Window({
  win, app, frame, full, focused, compact,
  onFocus, onClose, onMinimize, onToggleMaximize, onGeometry, onRemoved, children,
}) {
  const [dragging, setDragging] = useState(false);
  const drag = useRef(null);
  const { left, top, width, height } = frame;
  const gone = win.minimized || win.closing;
  // Minimized windows shrink into their dock icon; closed windows fade in place (reference).
  const intoDock = win.minimized && win.dock;
  const target = gone
    ? { ...HIDDEN, ...(intoDock ? { x: win.dock.x, y: win.dock.y, scale: 0.12 } : {}) }
    : { ...SHOWN, x: 0, y: 0 };

  const start = (e, edge) => {
    if (e.button !== 0 || compact || full) return;
    e.preventDefault();
    e.stopPropagation();
    onFocus(win.id);
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { edge, sx: e.clientX, sy: e.clientY, x: left, y: top, w: width, h: height };
    setDragging(true);
  };
  const move = (e) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (d.edge === 'move') return onGeometry(win.id, { x: d.x + dx, y: d.y + dy, w: d.w, h: d.h });
    let { x, y, w, h } = d;
    if (d.edge.includes('e')) w = d.w + dx;
    if (d.edge.includes('s')) h = d.h + dy;
    if (d.edge.includes('w')) { w = d.w - dx; x = d.x + dx; }
    if (d.edge.includes('n')) { h = d.h - dy; y = d.y + dy; }
    return onGeometry(win.id, { x, y, w, h, edge: d.edge });
  };
  const end = () => {
    drag.current = null;
    setDragging(false);
  };
  const dragHandlers = { onPointerMove: move, onPointerUp: end, onPointerCancel: end };

  // Closed windows are removed after their exit animation (timeout is a safety net).
  useEffect(() => {
    if (!win.closing) return undefined;
    const t = setTimeout(() => onRemoved(win.id), 450);
    return () => clearTimeout(t);
  }, [win.closing, win.id, onRemoved]);

  const geom = dragging ? { duration: 0 } : SPRING;

  const lights = (
    <TrafficLights
      focused={focused}
      actions={{
        close: () => onClose(win.id),
        minimize: () => onMinimize(win.id),
        maximize: compact ? null : () => onToggleMaximize(win.id),
      }}
    />
  );
  // Apps with `chrome: 'custom'` (e.g. Safari) draw their own toolbar; they get the lights
  // and drag handlers. Presses on controls inside the toolbar never start a drag.
  const onControl = (e) => e.target.closest?.('button, input, a, [data-no-drag]');
  const chrome = {
    lights,
    focused,
    dragProps: {
      onPointerDown: (e) => { if (!onControl(e)) start(e, 'move'); },
      onDoubleClick: (e) => { if (!onControl(e) && !compact) onToggleMaximize(win.id); },
      ...dragHandlers,
      style: { touchAction: 'none' },
    },
  };
  const light = app.appearance === 'light';

  return (
    <motion.section
      role="dialog"
      aria-label={app.name}
      aria-hidden={gone || undefined}
      onPointerDown={() => onFocus(win.id)}
      initial={{ left, top, width, height, ...HIDDEN }}
      animate={{ left, top, width, height, borderRadius: full ? 0 : 16, ...target }}
      transition={
        intoDock
          ? { default: { duration: 0.45, ease: [0.4, 0, 0.2, 1] }, opacity: { duration: 0.45, ease: [0.7, 0, 1, 1] } }
          : { ...SPRING, left: geom, top: geom, width: geom, height: geom }
      }
      onAnimationComplete={() => win.closing && onRemoved(win.id)}
      style={{
        zIndex: win.z,
        pointerEvents: gone ? 'none' : 'auto',
        background: app.background ?? 'var(--tt-window)',
        boxShadow: focused && !full ? `0 30px 60px rgba(0,0,0,0.4), 0 0 0 1px ${light ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.1)'}` : 'none',
      }}
      className={`absolute flex flex-col overflow-hidden backdrop-blur-3xl ${full ? 'border-0' : light ? 'border border-black/10' : 'border border-white/10'}`}
    >
      {/* Resize edges */}
      {!compact && !full && EDGES.map(([edge, pos]) => (
        <div key={edge} aria-hidden="true" onPointerDown={(e) => start(e, edge)} {...dragHandlers} className={`absolute z-50 ${pos}`} style={{ touchAction: 'none' }} />
      ))}

      {/* Title bar */}
      {app.chrome !== 'custom' && (
        <header
          onPointerDown={(e) => start(e, 'move')}
          {...dragHandlers}
          onDoubleClick={() => !compact && onToggleMaximize(win.id)}
          className={`relative z-40 flex h-11 shrink-0 select-none items-center justify-between px-4 transition-all duration-200 ${!compact && !full ? 'cursor-move' : ''}`}
          style={{ background: 'transparent', touchAction: 'none' }}
        >
          {lights}
          <h2
            className="pointer-events-none absolute left-1/2 max-w-[60%] -translate-x-1/2 truncate text-[13px] font-medium tracking-wide transition-colors duration-200"
            style={{ color: focused ? 'rgba(255, 255, 255, 0.9)' : 'rgba(255, 255, 255, 0.4)', textShadow: focused ? '0 1px 2px rgba(0,0,0,0.2)' : 'none' }}
          >
            {app.title ?? app.name}
          </h2>
        </header>
      )}

      {/* Body */}
      <div className={`relative min-h-0 flex-1 overflow-hidden ${app.chrome === 'custom' ? 'flex flex-col' : ''}`}>{typeof children === 'function' ? children(chrome) : children}</div>
    </motion.section>
  );
}
