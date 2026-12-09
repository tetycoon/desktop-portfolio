import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BRAND } from '../academyData';
import { Glyph } from '../ui';

const GREETING = [
  'Hi there 👋 Welcome to Tech Tycoon Academy.',
  'I can point you to the right course, or put you in touch with our team. What would you like to do?',
];

// Each quick reply adds the user's bubble, then our reply (text + optional action links).
const REPLIES = {
  courses: {
    label: 'Explore courses',
    answer: 'We offer self-paced courses on academy.techtycoon.in and live cohorts on course.techtycoon.in. Want to see the full course list?',
    actions: [
      { label: 'Show courses', launch: ['academy', { pane: 'shortcuts' }] }, // the Academy course catalog lives in the "Shortcuts" tab
      { label: 'academy.techtycoon.in ↗', href: BRAND.academyUrl, external: true },
    ],
  },
  corporate: {
    label: 'Corporate / institution training',
    answer: 'We run customised programs for institutions, corporate teams and one-on-one sessions. The quickest way is a call or an email.',
    actions: [
      { label: `Call ${BRAND.phone}`, href: BRAND.phoneHref },
      { label: 'Email us', href: `mailto:${BRAND.email}?subject=${encodeURIComponent('Corporate training enquiry')}` },
    ],
  },
  call: {
    label: `Talk to ${BRAND.contactPerson.split(' ')[0]}`,
    answer: `You can reach ${BRAND.contactPerson} directly on ${BRAND.phone}.`,
    actions: [{ label: 'Call now', href: BRAND.phoneHref }],
  },
  email: {
    label: 'Email the team',
    answer: `Write to us at ${BRAND.email} — or type your message below and press send to open it in your email app.`,
    actions: [{ label: 'Open email', href: `mailto:${BRAND.email}` }],
  },
};

function Bubble({ from, children }) {
  const me = from === 'me';
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
      className={`flex ${me ? 'justify-end' : 'justify-start'}`}
      style={{ originX: me ? 1 : 0 }}
    >
      <div
        className={`max-w-[80%] rounded-[18px] px-3.5 py-2 text-sm leading-relaxed ${
          me ? 'rounded-br-md bg-[#0A84FF] text-white' : 'rounded-bl-md bg-slate-200/80 text-slate-900 dark:bg-slate-700/80 dark:text-white'
        }`}
      >
        {children}
      </div>
    </motion.div>
  );
}

function Typing() {
  return (
    <motion.div layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex">
      <div className="flex gap-1 rounded-[18px] rounded-bl-md bg-slate-200/80 px-3.5 py-3 dark:bg-slate-700/80" aria-label="Typing">
        {[0, 1, 2].map((i) => (
          <motion.span key={i} className="h-1.5 w-1.5 rounded-full bg-slate-500 dark:bg-slate-300"
            animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity, delay: i * 0.18 }} />
        ))}
      </div>
    </motion.div>
  );
}

export default function MessagesApp({ params, launch }) {
  const [log, setLog] = useState([]);
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState('');
  const scroller = useRef(null);
  const timers = useRef([]);

  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // Greeting, typed out one bubble at a time
  useEffect(() => {
    setTyping(true);
    later(() => setLog([{ from: 'them', text: GREETING[0] }]), 650);
    later(() => setLog((l) => [...l, { from: 'them', text: GREETING[1] }]), 1400);
    later(() => setTyping(false), 1400);
  }, []);

  // Opened from a course's "Ask a question" button
  useEffect(() => {
    if (params?.topic) setDraft(`Hi! I have a question about "${params.topic}": `);
  }, [params]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' });
  }, [log, typing]);

  const choose = (key) => {
    const r = REPLIES[key];
    setLog((l) => [...l, { from: 'me', text: r.label }]);
    setTyping(true);
    later(() => {
      setTyping(false);
      setLog((l) => [...l, { from: 'them', text: r.answer, actions: r.actions }]);
    }, 800);
  };

  const send = (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setLog((l) => [...l, { from: 'me', text }]);
    setDraft('');
    const href = `mailto:${BRAND.email}?subject=${encodeURIComponent('Academy enquiry')}&body=${encodeURIComponent(text)}`;
    setTyping(true);
    later(() => {
      setTyping(false);
      setLog((l) => [...l, { from: 'them', text: 'Thanks! Your email app is opening with this message — just press send and we’ll reply soon.', actions: [{ label: 'Open again', href }] }]);
      window.location.href = href;
    }, 700);
  };

  return (
    <div className="flex h-full flex-col bg-white dark:bg-slate-950">
      <div className="flex shrink-0 flex-col items-center gap-1 border-b border-black/5 py-3 dark:border-white/10">
        <span className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-b from-slate-100 to-slate-200 shadow-inner dark:from-slate-700 dark:to-slate-800">
          <img src={BRAND.logo} alt="" className="h-8 w-8 object-contain" />
        </span>
        <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">{BRAND.product}</p>
      </div>

      <div ref={scroller} className="min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain px-3 py-4" aria-live="polite">
        {log.map((m, i) => (
          <Bubble key={i} from={m.from}>
            {m.text}
            {m.actions && (
              <span className="mt-2 flex flex-wrap gap-1.5">
                {m.actions.map((a) => a.launch ? (
                  <button key={a.label} type="button" onClick={() => launch(...a.launch)}
                    className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-blue-600 shadow-sm transition hover:bg-white dark:bg-slate-900/80 dark:text-sky-300">
                    {a.label}
                  </button>
                ) : (
                  <a key={a.label} href={a.href} target={a.external ? '_blank' : undefined} rel={a.external ? 'noopener noreferrer' : undefined}
                    className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-blue-600 shadow-sm transition hover:bg-white dark:bg-slate-900/80 dark:text-sky-300">
                    {a.label}
                  </a>
                ))}
              </span>
            )}
          </Bubble>
        ))}
        <AnimatePresence>{typing && <Typing />}</AnimatePresence>
        {!typing && log.length >= 2 && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap justify-end gap-1.5 pt-2">
            {Object.entries(REPLIES).map(([k, r]) => (
              <button key={k} type="button" onClick={() => choose(k)}
                className="rounded-full border border-[#0A84FF]/40 px-3 py-1.5 text-xs font-semibold text-[#0A84FF] transition hover:bg-[#0A84FF] hover:text-white">
                {r.label}
              </button>
            ))}
          </motion.div>
        )}
      </div>

      <form onSubmit={send} className="flex shrink-0 items-center gap-2 border-t border-black/5 p-2.5 dark:border-white/10">
        <label className="sr-only" htmlFor="tt-msg">Message</label>
        <input id="tt-msg" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Message Tech Tycoon…"
          className="min-w-0 flex-1 rounded-full border border-slate-300/80 bg-transparent px-4 py-2 text-sm text-slate-900 outline-none transition focus:border-[#0A84FF] dark:border-white/15 dark:text-white" />
        <button type="submit" disabled={!draft.trim()} aria-label="Send message"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#0A84FF] text-white transition enabled:hover:scale-105 disabled:opacity-40">
          <Glyph name="send" size={16} />
        </button>
      </form>
    </div>
  );
}
