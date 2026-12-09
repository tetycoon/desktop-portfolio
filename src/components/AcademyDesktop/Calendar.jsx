import { useState } from 'react';
import { Glyph } from './ui';

// Month calendar widget — sits under the live clock on the right of the desktop.
const CAL_H = 320;

export default function CalendarWidget({ now }) {
  const [offset, setOffset] = useState(0);
  const view = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const y = view.getFullYear();
  const m = view.getMonth();
  const lead = view.getDay();
  const days = new Date(y, m + 1, 0).getDate();
  const prevDays = new Date(y, m, 0).getDate();
  const cells = [
    ...Array.from({ length: lead }, (_, i) => ({ d: prevDays - lead + 1 + i, muted: true })),
    ...Array.from({ length: days }, (_, i) => ({ d: i + 1 })),
  ];
  const isToday = (d) => offset === 0 && d === now.getDate();

  return (
    <div className="tt-glass flex w-full max-w-[340px] select-none flex-col overflow-hidden rounded-[22px] pb-4 font-sans"
      style={{ minHeight: CAL_H }}>
      <div className="flex items-center justify-between px-5 pb-2 pt-5">
        <h2 className="text-xl font-bold tracking-tight text-white">{view.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h2>
        <div className="flex items-center space-x-1">
          <button type="button" aria-label="Previous month" onClick={() => setOffset((o) => o - 1)} className="rounded-full p-1.5 text-white/75 transition-colors hover:bg-white/10"><Glyph name="left" size={16} strokeWidth={2.5} /></button>
          <button type="button" aria-label="Next month" onClick={() => setOffset((o) => o + 1)} className="rounded-full p-1.5 text-white/75 transition-colors hover:bg-white/10"><Glyph name="right" size={16} strokeWidth={2.5} /></button>
        </div>
      </div>
      <div className="mb-1 grid grid-cols-7 px-4">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
          <div key={i} className="text-center text-[10px] font-bold uppercase tracking-wider text-gray-500">{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 content-start gap-y-1 px-4">
        {cells.map((c, i) => (
          <div key={i} className="relative flex h-9 flex-col items-center justify-center">
            <span className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full text-[13px] font-medium transition-all duration-200 ${
              c.muted ? 'text-gray-700' : isToday(c.d) ? 'scale-105 bg-gradient-to-b from-[#2f9bff] to-[#1663f5] font-bold text-white shadow-[0_0_0_2px_rgba(120,190,255,.45),0_0_18px_rgba(56,150,255,.9)]' : 'text-gray-100 hover:bg-white/10'
            }`}>{c.d}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

