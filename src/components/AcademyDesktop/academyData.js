// ─────────────────────────────────────────────────────────────
//  Tech Tycoon Academy Desktop — content configuration
//  Edit this file to change what every app window shows.
//  Asset paths are relative to the site's /public folder.
// ─────────────────────────────────────────────────────────────

export const BRAND = {
  name: 'Tech Tycoon',
  product: 'Tech Tycoon Academy',
  logo: '/academy/logo-mark.png',
  site: 'https://www.techtycoon.in',
  academyUrl: 'https://academy.techtycoon.in',
  liveUrl: 'https://course.techtycoon.in',
  email: 'supportechtycoon@gmail.com',
  phone: '+91 75581 33039',
  phoneHref: 'tel:+917558133039',
  contactPerson: 'Antony Praveen',
};

// Courses — mirrors the existing "Training & Workshops" cards on the homepage.
export const COURSES = [
  {
    id: 'ai-secrets',
    title: 'Unlock AI Secrets',
    short: 'AI Secrets',
    tag: 'Certified session',
    price: '₹99',
    summary: 'Are you ready to unlock the secrets of AI? A certified session for everyone.',
    points: [
      'The history, future and massive influence of AI',
      '50+ hidden AI tools',
      'AI prompts (prompt engineering)',
      'Secret tips to master the use of AI',
    ],
    accent: 'from-sky-400 to-blue-600',
  },
  {
    id: 'claude-masterclass',
    title: 'Claude Masterclass',
    short: 'Claude Masterclass',
    href: 'https://course.techtycoon.in/claude_masterclass/', // opens in a new tab wherever the course is shown
    tag: 'Live · Online',
    price: '₹4,999',
    summary: 'Turn your free time into a future-ready skill with our Artificial Intelligence Summer Bootcamp.',
    points: [
      'For ages 13 and above',
      'Ideal for school and college students',
      'Live online sessions, Monday to Friday',
      '9:00 AM – 11:00 AM',
    ],
    accent: 'from-indigo-400 to-violet-600',
  },
  {
    id: 'community',
    title: 'AI Tycoon Community',
    short: 'Community',
    tag: 'Lifetime membership',
    price: '₹2,999',
    summary: 'Join our exclusive AI Tycoon Community for continuous learning and growth.',
    points: [
      'Daily 15–20 min live sessions: one AI tool + one tech news',
      '50% off all future sessions',
      'Recordings if you miss a session',
      'Free AI learning materials',
    ],
    accent: 'from-cyan-300 to-sky-600',
  },
];

// Course/resource links listed under the programs in the Academy app's course catalog.
// Kept apart from COURSES (which also feeds the desktop widgets and the Projects catalog).
export const COURSE_LINKS = [
  { id: 'ai-bundle', title: 'AI Bundle', summary: '10+ advanced AI courses in one platform.', href: 'https://course.techtycoon.in/ai-bundle/', icon: 'grid', accent: 'from-indigo-400 to-blue-600' },
  { id: 'ai-filmmaking', title: 'AI Filmmaking', summary: 'Learn AI filmmaking with Tech Tycoon.', href: 'https://course.techtycoon.in/ai_filmmaking', icon: 'film', accent: 'from-fuchsia-400 to-purple-600' },
  { id: 'claude-resources', title: 'Claude Resources', summary: '250+ ready-made Claude skills and 2,500+ prompts.', href: 'https://course.techtycoon.in/claude_resources/', icon: 'book', accent: 'from-amber-300 to-orange-600' },
  { id: 'ai-workshop', title: 'AI Workshop', summary: 'Hands-on AI workshop with the Tech Tycoon team.', href: 'https://course.techtycoon.in/ai_bgm', icon: 'spark', accent: 'from-cyan-300 to-sky-600' },
];

// Shortcuts shown in the Academy app. Internal routes stay in the SPA.
export const SHORTCUTS = [
  { label: 'Self-paced courses', sub: 'academy.techtycoon.in', href: 'https://academy.techtycoon.in', external: true, icon: 'play' },
  { label: 'Live classes', sub: 'course.techtycoon.in', href: 'https://course.techtycoon.in', external: true, icon: 'live' },
  { label: 'Workshops', sub: 'course.techtycoon.in/ai_bgm', href: 'https://course.techtycoon.in/ai_bgm', external: true, icon: 'spark' },
  { label: 'AI Filmmaking', sub: 'course.techtycoon.in/ai_filmmaking', href: 'https://course.techtycoon.in/ai_filmmaking', external: true, icon: 'film' },
  { label: 'Claude Resources', sub: 'course.techtycoon.in/claude_resources', href: 'https://course.techtycoon.in/claude_resources/', external: true, icon: 'book' },
  { label: 'AI Bundle', sub: 'course.techtycoon.in/ai-bundle', href: 'https://course.techtycoon.in/ai-bundle/', external: true, icon: 'grid' },
];

// Photos — add your own images to public/academy/photos/originals/,
// run `node scripts/prepare-assets.mjs`, then list them here.
// `album` drives the filter tabs in the Photos app.
const p = (id, album, title, extra = {}) => ({
  id,
  album,
  title,
  src: `/academy/photos/${id}.webp`,
  thumb: `/academy/photos/${id}-thumb.webp`,
  ...extra,
});

// Uploaded originals are served untouched (full quality); only the grid thumb is generated.
const orig = (id, album, title, extra = {}) =>
  p(id, album, title, { src: `/academy/photos/originals/${id}.jpg`, ...extra });

export const PHOTOS = [
  p('antony', 'People', 'Antony Praveen', { favorite: true, date: 'Founder' }),
  orig('retro-wall', 'People', 'Retro Wall', { favorite: true, date: 'Portrait' }),
  orig('macaw', 'People', 'With the Macaw', { favorite: true, date: 'Portrait' }),
  orig('golden-steps', 'People', 'Golden Hour Steps', { date: 'Portrait' }),
  orig('doorway', 'People', 'Doorway', { date: 'Portrait' }),
  orig('night-garage', 'People', 'Night Garage', { date: 'Portrait' }),
  orig('poolside', 'People', 'Poolside', { date: 'Portrait' }),
  orig('morning-light', 'People', 'Morning Light', { date: 'Portrait' }),
  orig('jaime-red', 'Creative', "J'aime Red", { favorite: true, date: 'Creative' }),
  orig('then-and-now', 'Creative', 'Then & Now — 2003 / 2026', { date: 'Creative' }),
  orig('on-the-strings', 'Creative', 'On the Strings', { date: 'Creative' }),
  orig('creator-chair', 'Creative', 'Creator Chair', { date: 'Creative' }),
  orig('social-shield', 'Creative', 'Social Shield', { date: 'Creative' }),
  orig('ws-ai-marketing', 'Workshops', 'AI-Powered Marketing', { favorite: true, date: 'Workshop' }),
  orig('ws-hall-session', 'Workshops', 'Hands-on AI Session', { date: 'Workshop' }),
  orig('ws-lab-talk', 'Workshops', 'Computer Lab Talk', { date: 'Workshop' }),
  orig('ws-round-table', 'Workshops', 'Round-table Session', { date: 'Workshop' }),
  orig('ws-group-photo', 'Workshops', 'Group Photo', { favorite: true, date: 'Workshop' }),
  orig('ws-mma-hands-on', 'Workshops', 'Hands-on Lab — Madras Management Association', { date: 'Workshop' }),
  orig('ws-student-lab', 'Workshops', 'Student Lab Session', { date: 'Workshop' }),
  orig('ws-community-hall', 'Workshops', 'Community Hall Talk', { date: 'Workshop' }),
  orig('ws-corporate-team', 'Workshops', 'Corporate Team Photo', { date: 'Workshop' }),
  orig('ws-walking-the-room', 'Workshops', 'Walking the Room', { date: 'Workshop' }),
  orig('ws-corporate-lab', 'Workshops', 'Corporate Training Lab', { date: 'Workshop' }),
  orig('ws-lab-session', 'Workshops', 'Computer Lab Session', { date: 'Workshop' }),
  orig('ws-college-batch', 'Workshops', 'College Batch Photo', { date: 'Workshop' }),
];

export const ALBUMS = ['All Photos', 'Favorites', 'Workshops', 'Creative', 'People'];

// Instagram — @amiable_antony. Everything below was read from the public profile page
// on 2026-11-27 (no API key, no invented numbers). Update by hand when the account changes.
//   - followers / following: as shown on the profile. The post count is not public
//     without logging in, so it is left null and hidden.
//   - items: the 12 most recent posts, in profile order (the first three are pinned).
//     `thumb` is the real cover saved in /public/academy/instagram/<code>.webp, or
//     null when Instagram refused the image (the tile then shows a "view on Instagram" card).
//   - Captions, likes and comments are not public without logging in, so the post viewer
//     shows them through Instagram's own embed instead of copying them here.
const IG = '/academy/instagram';
const igPost = (code, type, date, thumb = true) => ({
  code,
  type, // 'reel' | 'carousel'
  date,
  url: `https://www.instagram.com/${type === 'reel' ? 'reel' : 'p'}/${code}/`,
  thumb: thumb ? `${IG}/${code}.webp` : null,
});

export const INSTAGRAM = {
  handle: 'amiable_antony',
  url: 'https://www.instagram.com/amiable_antony/',
  avatar: `${IG}/profile.webp`,
  verified: true,
  displayName: 'Tech Tycoon Digital Solutions',
  category: 'Education',
  bio: ['AI Marketing & Strategic Business Growth', 'AI training · Workshops · Bootcamps'],
  website: { label: 'techtycoon.in', href: 'https://www.techtycoon.in' },
  postCount: null, // not visible without logging in
  followers: '135K',
  following: '1',
  items: [
    igPost('DcGky5ASI-2', 'reel', '2026-08-16'),
    igPost('DZbtJubqR-O', 'reel', '2026-06-10'),
    igPost('DTxMWeAEiea', 'reel', '2026-01-21'),
    igPost('DgNRQ66qzId', 'reel', '2026-11-26'),
    igPost('DgM1fHQGD20', 'carousel', '2026-11-26'),
    igPost('DgHP69sqogt', 'reel', '2026-11-23'),
    igPost('DgKjsnyqVTq', 'reel', '2026-11-25'),
    igPost('DgKUgWXBlQy', 'reel', '2026-11-25'),
    igPost('DgFVedYp2mw', 'reel', '2026-11-23'),
    igPost('DgH-j6hqCWo', 'reel', '2026-11-24'),
    igPost('DgHwfctq6RS', 'reel', '2026-11-24'),
    igPost('DgHr90DmKtL', 'carousel', '2026-11-24', false),
  ],
  // Highlights are built from the account's own posts (by code): each opens a story viewer
  // and every frame links to its real post. The cover is the first frame.
  highlights: [
    { label: 'Courses', items: ['DgHwfctq6RS', 'DgKjsnyqVTq', 'DgFVedYp2mw'] },
    { label: 'Bootcamp', items: ['DcGky5ASI-2', 'DZbtJubqR-O'] },
    { label: 'Community', items: ['DgKUgWXBlQy', 'DgNRQ66qzId', 'DgH-j6hqCWo'] },
    { label: 'Founder', items: ['DTxMWeAEiea', 'DgHP69sqogt', 'DgM1fHQGD20'] },
  ],
};

export const photoById = (id) => PHOTOS.find((ph) => ph.id === id);

// Finder-style links browser — opened from the Courses dock icon (ProjectsApp). Each item can link to a site page (internal route)
// or an external URL. `photo` (optional) is a PHOTOS id used as its preview; without one the item shows a folder icon.
export const PROJECTS = [
  { id: 'workshops', title: 'Workshop', kind: 'Training', photo: 'ws-walking-the-room', summary: 'Hands-on AI workshop with the Tech Tycoon team.', href: 'https://course.techtycoon.in/ai_bgm', external: true },
  { id: 'ai-filmmaking', title: 'AI Filmmaking', kind: 'Studio', summary: 'Learn AI filmmaking with Tech Tycoon.', href: 'https://course.techtycoon.in/ai_filmmaking', external: true },
  { id: 'claude-resources', title: 'Claude Resources', kind: 'Resources', summary: '250+ ready-made Claude skills and 2,500+ prompts for real work.', href: 'https://course.techtycoon.in/claude_resources/', external: true },
  { id: 'ai-bundle', title: 'AI Bundle', kind: 'Bundle', summary: '10+ advanced AI courses in one platform.', href: 'https://course.techtycoon.in/ai-bundle/', external: true },
  { id: 'self-paced', title: 'Self-paced Courses', kind: 'Platform', summary: 'Learn at your own pace on the Tech Tycoon Academy platform.', href: 'https://academy.techtycoon.in', external: true },
  { id: 'live-classes', title: 'Live Classes', kind: 'Platform', summary: 'Join live online classes with the Tech Tycoon team.', href: 'https://course.techtycoon.in', external: true },
];

// Social profiles shown in the dock (after the divider). They open in a new tab.
export const SOCIAL = [
  { id: 'linkedin', name: 'LinkedIn', href: 'https://www.linkedin.com/in/antony-praveen-techtycoon/' },
  { id: 'youtube', name: 'YouTube', href: 'https://www.youtube.com/@techtycoon_digitalsolutions' },
  { id: 'facebook', name: 'Facebook', href: 'https://www.facebook.com/amiableantonypraveen/' },
  { id: 'x', name: 'X', href: 'https://x.com/amiable_antony' },
  { id: 'moj', name: 'Moj', href: 'https://mojapp.in/@amiableantony?referrer=Vc9uFBG-1N3fLjp' },
];

// App Store — every program listed on https://course.techtycoon.in/ ("All 14 Programs In One Place"),
// copied from the live site on 2026-11-28: names, descriptions, prices, links and card images
// (saved in /public/academy/courses/). `category` follows the site's own filter groups.
// Update by hand when the course site changes.
export const STORE_CATEGORIES = [
  { id: 'all', label: 'All Courses', glyph: 'grid' },
  { id: 'online', label: 'Online Live', glyph: 'live' },
  { id: 'workshop', label: 'Workshops', sub: 'In-person · Chennai', glyph: 'users' },
  { id: 'bootcamp', label: 'Bootcamps', sub: '30-day programs', glyph: 'cap' },
  { id: 'academy', label: 'AI Academy', sub: 'Academy & self-paced', glyph: 'play' },
  { id: 'mentorship', label: '1-on-1', sub: 'Private mentorship', glyph: 'person' },
];

const CS = 'https://course.techtycoon.in';
const sc = (id, category, fields) => ({ id, category, image: `/academy/courses/${id}.webp`, ...fields });

export const STORE_COURSES = [
  sc('claude-masterclass', 'online', {
    title: 'Claude 3.5 AI Masterclass', badge: 'Hot & Trending', duration: '2 Days · 3 hrs/day', format: 'Online Live',
    price: 'From ₹499', note: '₹999 pass adds class recordings', href: `${CS}/claude_masterclass/`,
    summary: 'Master Claude prompt architecture, build custom MCP servers, automate coding with Claude Code CLI and build full websites live — taught in Tamil & English.',
  }),
  sc('ai-secrets', 'online', {
    title: 'AI Secrets Revealed & Business Automation', badge: 'Most Popular', duration: '3 Hours', format: 'Online Live',
    price: '₹99', was: '₹999', note: '₹499 pass adds the complete resource toolkit', href: `${CS}/ai_masterclass`,
    summary: 'A practical 3-hour live workshop on AI tools, prompt frameworks and business automation — cut repetitive work across content, design and client acquisition.',
  }),
  sc('executive-ai-mastery', 'online', {
    title: 'Executive AI Mastery: 3-Day Live Masterclass', badge: 'Executive Advanced', duration: '3 Days · 3 hrs/day', format: 'Online Live (Zoom / Meet)',
    price: '₹4,999', was: '₹14,999', href: `${CS}/advanced_masterclass/`,
    summary: 'For business owners and entrepreneurs: automate growth with the 9-block AI Business Model Canvas, build high-converting websites and create viral AI business videos.',
  }),
  sc('upscale-chennai', 'workshop', {
    title: 'AI Business Generative Model (Advanced) — Chennai', badge: 'In-Person · Chennai', duration: '1 Day · 8 Hours', format: 'Vestin Park Hotel, Egmore',
    price: '₹6,499', was: '₹9,999', href: `${CS}/upscale`,
    summary: 'A full-day executive workshop on the 9 principles of Business Generative Models. Build your complete AI business system live, in 8 intensive hours.',
  }),
  sc('ai-filmmaking', 'online', {
    title: 'AI Filmmaking & Video Generation', badge: 'New', duration: '3 Hours', format: 'Online Live Webinar',
    price: '₹99', was: '₹1,999', note: '₹499 option adds session PDF & material', href: `${CS}/ai_filmmaking`,
    summary: 'Go from beginner to directing 3D AI logo animations, talking AI avatars and cinematic AI videos — no cameras or complex 3D software needed.',
  }),
  sc('working-professionals', 'online', {
    title: 'AI Skills for Working Professionals', badge: 'Career Growth', duration: '3 Hours', format: 'Online Live',
    price: 'From ₹99', note: '₹499 option includes the session document', href: `${CS}/working-professionals/`,
    summary: 'A practical 3-hour session to create content, prepare reports, automate daily tasks and save hours every week with AI. No coding needed.',
  }),
  sc('career-development', 'online', {
    title: 'AI-Powered Career Development', badge: 'Students & Freshers', duration: '2 Days', format: 'Online Live',
    price: 'From ₹99', note: '₹299 option includes the learning document', href: `${CS}/ai-powered-career-development/`,
    summary: 'A 2-day live session for students, fresh graduates and job seekers: practical AI tools, resume and portfolio building with AI, and modern digital skills.',
  }),
  sc('teachers', 'online', {
    title: 'AI Skills for Teachers & Professors', badge: 'For Educators', duration: '1 Live Session', format: 'Online Live · Laptop or Phone',
    price: 'From ₹299', note: '₹799 option adds recorded video & learning document', href: `${CS}/ai-training-for-teachers/`,
    summary: 'For school teachers, college lecturers and professors: use AI to create lesson plans, presentations, question papers and feedback in minutes — with safe, responsible use.',
  }),
  sc('summer-bootcamp', 'bootcamp', {
    title: 'AI Summer Bootcamp', badge: '30-Day Bootcamp', duration: '30 Days · 3 hrs/day', format: 'Live Online (Zoom)',
    price: 'Enquire for cohort pricing', href: `${CS}/bootcamp`,
    summary: 'A 30-day deep-dive into generative AI and agentic workflows for 9th–12th grade students, with expert guest modules and a practitioner credential.',
  }),
  sc('college-bootcamp', 'bootcamp', {
    title: 'AI Mastery Bootcamp for College Students', badge: 'Students & Entrepreneurs', duration: '30 Days · 3 hrs/day', format: 'Live on Zoom',
    price: '₹9,999', was: '₹14,999', note: 'Inclusive of GST', href: `${CS}/college`,
    summary: 'Build real-world AI skills that drive careers and startups in 30 days — designed for college students and young entrepreneurs.',
  }),
  sc('ai-academy', 'academy', {
    title: 'Tech Tycoon AI Academy', badge: 'Pre-Register', duration: 'Lifetime Access', format: 'Online Course Portal',
    price: '₹9,999', note: 'Special offer for existing learners at checkout', href: `${CS}/academy`,
    summary: 'Detailed Claude & AI engineering sessions with lifetime platform access — Claude Sonnet, Claude Code CLI, custom MCP servers and AI agents.',
  }),
  sc('ai-bgm', 'academy', {
    title: 'Advance AI-Business Generative Model (AI-BGM)', badge: 'Executive Self-Paced', duration: '20+ Hours · Lifetime Access', format: 'Self-Paced Video Course',
    price: 'Pricing revealed at registration', href: `${CS}/ai_bgm`,
    summary: 'Orchestrate generative models to build a profitable business: niche picking, 9-core Business Model Canvas, creatives, AI websites, AI videos and automated marketing.',
  }),
  sc('non-tech-professionals', 'academy', {
    title: 'Advance AI for Non-Tech Working Professionals', badge: 'No Coding', duration: '7 Core Modules · Lifetime Access', format: 'Self-Paced Online',
    price: 'Pricing revealed at registration', href: `${CS}/professionals`,
    summary: 'For managers, executives, HR, finance, sales and operations: use Claude, ChatGPT, Perplexity and smart automation to finish reports, presentations and analysis in minutes.',
  }),
  sc('consultation', 'mentorship', {
    title: '1-on-1 AI Strategy & Consultation', badge: 'Private Mentorship', duration: '1 Hour', format: 'Google Meet / Zoom',
    price: '₹2,500', note: '+ 18% GST per 1-hour session', href: `${CS}/consulting`,
    summary: 'A private 60-minute strategy call with Antony Praveen and a customized roadmap for your business operations, revenue goals or career.',
  }),
];

// Name card shown on the desktop next to the portrait.
export const INTRO = {
  badge: 'Founder & AI Educator',
  first: 'Antony',
  last: 'Praveen',
  tagline: ['Creating. Innovating. Empowering', 'with AI.'], // second part is drawn in the accent colour
  role: 'Founder of Tech Tycoon | AI Educator',
  blurb: 'Helping people and businesses learn, create, and grow with practical AI.',
  // Buttons open apps on this desktop
  primary: { label: 'Explore My Work', app: 'photos' },
  secondary: { label: 'Explore Tech Tycoon Academy', app: 'academy' },
};
