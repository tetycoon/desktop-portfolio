// ─────────────────────────────────────────────────────────────
//  Desktop theme — the ONLY place colours live.
//  Layout, sizes, blur, shadows and motion match the reference
//  macOS desktop; swap the values below to re-theme everything.
// ─────────────────────────────────────────────────────────────

export const FONT = 'Inter, -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", system-ui, sans-serif';

export const THEME = {
  // 'dark' → apps render with their dark styles (reference look). 'light' → light styles.
  appearance: 'dark',

  // Wallpaper: dark, high-contrast "night" composition — deep centre, light
  // sources rising from both lower sides, vignette towards the edges.
  wallpaper: {
    base: '#04060d',
    sky: '#070b18', // top-centre depth
    glowLeft: '#2f6bff', // big light source, lower-left
    glowRight: '#38b6ff', // big light source, lower-right
    glowCentre: '#72deff', // narrow light column in the middle
    haze: '#5373ff', // soft floor haze
    image: null, // optional photo URL; it is shown in greyscale and tinted with the colours above
  },

  // Glass surfaces (values are the reference's own)
  menuBar: 'rgba(0, 0, 0, 0.2)',
  menuBarLine: 'rgba(255, 255, 255, 0.05)',
  dock: 'rgba(40, 70, 150, 0.22)', // blue-tinted glass dock
  dockBorder: 'rgba(130, 180, 255, 0.28)',
  window: 'rgba(30, 30, 30, 0.95)', // #1e1e1e/95
  widget: 'rgba(8, 18, 44, 0.55)', // navy glass – live time + calendar
  widgetStrong: 'rgba(8, 18, 44, 0.65)',
  glassBorder: 'rgba(96, 165, 255, 0.32)', // thin blue edge on the glass panels
  glow: 'rgba(40, 120, 255, 0.45)', // soft blue glow around the panels
  tooltip: 'rgba(30, 30, 30, 0.8)',

  // Accent colours
  accent: '#38b6ff', // event bars, highlights
  accentAlt: '#5373ff',
  hover: '#ff3b30', // reference uses system red for calendar hover

};

/** CSS custom properties for the desktop root. Components read var(--tt-*). */
export function themeVars(t = THEME) {
  return {
    '--tt-menubar': t.menuBar,
    '--tt-menubar-line': t.menuBarLine,
    '--tt-dock': t.dock,
    '--tt-dock-border': t.dockBorder,
    '--tt-window': t.window,
    '--tt-widget': t.widget,
    '--tt-widget-strong': t.widgetStrong,
    '--tt-glass-border': t.glassBorder,
    '--tt-glow': t.glow,
    '--tt-tooltip': t.tooltip,
    '--tt-accent': t.accent,
    '--tt-accent-alt': t.accentAlt,
    '--tt-hover': t.hover,
  };
}
