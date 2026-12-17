/**
 * Versione inglese dei dati di restyleEngine.ts. Stessa forma dei dati italiani:
 * solo i testi, `null` = lascia il valore originale (colori, coordinate, icone, nomi propri).
 * Si fonde con mergeEn() all'avvio.
 */
const N = null;

export const EN_PLACES = {
  vibesout: {
    tag: 'Startup · 2024 → today · On the market',
    h: 'The social layer for real-world events, brought to market at 21.',
    st: [
      'I started working on <b>VibesOut</b> at 19 and at 21 I officially took it to market: see who’s at an event, connect with people before you arrive and live the night instead of scrolling through it.',
      'In October 2026 we were selected for the <b>Web Summit Lisbon Alpha Startup Program</b>, where besides the Mentor Hours I gave a <b>speech on the Startup Showcase stage</b>.'
    ],
    n: [[N, 'app on the market'], [N, 'Alpha Startup · Lisbon']],
    photos: [[N, 'Stage speech · Startup Showcase'], [N, 'Web Summit Lisbon'], [N, 'Alpha Startup Program']],
    csL: 'Open case study'
  },
  me: {
    tag: 'About me',
    t: 'Hey, I’m Danilo',
    r: 'Born 2005 · 360° Builder · Founder of VibesOut',
    h: 'I turn problems into real solutions.',
    fun: [
      ['Journey', N, [
        ['Burning CDs at 5', 'My dad’s friends paid me to make the CDs for their cars.'],
        ['ITIS Marconi → UniMol', 'Programming at 15, first websites at 16, Frontend Dev & Computer Science at 18.'],
        ['Web Summit Lisbon 2026', 'Alpha Startup Program, Mentor Hours and a stage speech at the Startup Showcase.']
      ]],
      ['What I make', N, [
        ['Code & AI Automations', 'Web platforms, apps, management systems and systems that make a business run on its own.'],
        ['Video, Graphics & Brand', '3D motion graphics, reels, logos and complete visual identities.'],
        ['360° business management', 'From the idea to the market, all the way to managing international relations.']
      ]],
      [N, N, [
        ['My red toy poodle', 'The best terrace companion in Campobasso.'],
        ['Travel & perspectives', 'From Campobasso to Lisbon, London, Northern Europe and the USA.'],
        ['Lo-fi music & 40 open tabs', 'Chronic curiosity: if it can be built, I build it.']
      ]]
    ],
    n: [['5 years', 'first project on a PC'], [N, 'from idea to market']],
    photos: [[N, N], [N, 'On stage at Web Summit'], [N, 'Web Summit Lisbon']]
  }
};

export const EN_STOPS = [
  { when: '11 May 2005', name: 'Born in Campobasso', title: 'It all starts on 11 May 2005.',
    txt: 'I was born in <b>Campobasso</b> on 11 May 2005. From a very young age, curiosity for computers, music and technology became the common thread of my every day.',
    pois: [[N, N, N, 'Campobasso · 11 May 2005']] },
  { when: '2010 · age 5', name: 'CDs burned at 5', title: 'At 5, my first PC “business”.',
    txt: 'Already at the age of <b>5</b> I was burning CDs and making things on the computer: my dad’s friends paid me to prepare the CDs for their cars. That’s when I realised how much I loved creating things that are useful to others.',
    pois: [[N, N, N, 'Paid at 5 to burn CDs!']] },
  { when: '2020 · age 15', title: 'At 15 I step into the world of code.',
    txt: 'I start looking into programming and, enrolled in the <b>Computer Science course at ITIS Guglielmo Marconi in Campobasso</b>, I dive fully into this world and never look back.',
    pois: [[N, N, N, 'Computer Science course · ITIS Guglielmo Marconi']] },
  { when: '2021 · age 16', name: 'First websites', title: 'At 16 I publish my first websites.',
    txt: 'Studying theory wasn’t enough for me: at just <b>16</b> I was already putting my first real websites online, combining code, design, video and graphics.',
    pois: [[N, N, N, 'First websites published at 16']] },
  { when: '2023 · age 18', place: 'Work & UniMol Pesche', title: 'Frontend Developer internship and Computer Science in Pesche.',
    txt: 'After finishing school at <b>18</b> I immediately start working as a <b>Frontend Developer</b> intern and, in the meantime, enrol in the <b>University of Molise (Pesche campus)</b> in Computer Science.',
    pois: [[N, N, N, 'Frontend Developer + Computer Science @ UniMol']] },
  { when: '2024 · age 19', name: 'VibesOut is born', title: 'At 19 I start building VibesOut.',
    txt: 'At <b>19</b> I start working on <b>VibesOut</b>: the social layer for real-world events. I design the architecture, mobile app, backend, brand identity and motion from scratch.',
    pois: [[N, N, N, 'From the first line of code to the product']] },
  { when: '2026 · age 21', place: 'On the market', name: 'VibesOut on the market', title: 'At 21 I take VibesOut to market.',
    txt: 'At <b>21</b> I officially put <b>VibesOut on the market</b>: live app, real users, continuous iteration and infrastructure ready to scale.',
    stats: [['Age 21', 'market launch'], [N, 'built end to end']],
    pois: [[N, N, N, 'VibesOut launched on the market at 21']] },
  { when: 'October 2026', place: 'Lisbon · Web Summit', title: 'Alpha Startup Program & stage speech in Lisbon.',
    txt: 'In <b>October 2026</b> I’m selected for the <b>Web Summit Lisbon Alpha Startup Program</b>: besides the Mentor Hours I get to do the <b>Startup Showcase</b>, giving a <b>speech on stage</b> in front of international founders and investors.',
    stats: [[N, N], [N, 'Startup Showcase Speech']],
    photos: [[N, 'Web Summit Lisbon'], [N, 'Stage speech · Startup Showcase'], [N, N]],
    pois: [[N, N, N, 'Startup Showcase · Stage speech in Lisbon']] },
  { when: 'Today', place: '360° · International', name: 'Sales, Networking & 360° Vision', title: 'Business management, sales and international networking.',
    txt: 'Today I keep growing in <b>360° business management</b>: from the idea to the product on the market, all the way to <b>international relations</b>. I’m a true <b>networking lover</b> and I’m specialising in <b>sales management</b> and <b>communication techniques</b> to build high-impact networks and collaborations.' }
];

export const EN_WORK = [
  { face: [N, N, 'Events social layer'], co: 'Startup · Founder', status: 'Live on iOS, Android & Web',
    pitch: 'The social layer for real-world events: see who’s there, connect with people before you arrive and live the night instead of scrolling through it.',
    meta: [['Role', 'Founder · Full-Stack · Product & Brand'], ['Year', '2025 – Present'], [N, N]],
    problem: 'Building a complete social product from scratch — native mobile app, real-time backend, moderation, push notifications and website — with the lean resources of an early-stage startup.',
    did: [
      'Concept design, PostgreSQL data architecture and Node.js real-time APIs',
      'Full development of the cross-platform mobile app on iOS and Android with React Native & Expo',
      'Visual identity design, Next.js website and 3D/motion animation of the mascot',
      'Edge infrastructure on Cloudflare for minimal latency and scalability',
      'Continuous iteration driven by real user feedback at events'
    ],
    res: [[N, 'app published and live on the stores'], [N, 'built end to end by one person'], [N, 'events and connections sync'], [N, 'presented in Lisbon']] },
  { face: [N, N, N], co: 'VibesOut ecosystem · Web App', csLabel: 'Open mopass.app', status: 'Live (Pilot phase)',
    pitch: 'Buses and carpools in Molise, in one place: no more scattered PDFs for timetables, and organised carpooling for nights out to events.',
    meta: [['Role', 'Founder & Full-Stack Engineer'], ['Year', N], [N, N]],
    problem: 'In Molise, anyone who had to catch a bus had to search through disorganised PDFs and different websites to work out timetables and lines, never knowing for sure how to get back. On top of that, in the evening many people were stranded without transport for logistical reasons.',
    did: [
      'Aggregation of public timetables (pilot phase: Campobasso and regional lines) into a single instant search with a return check (“Can I get back?”)',
      'Interactive map of nearby stops on OpenStreetMap data, with no login needed to browse trips',
      'VibesRide integration to offer or book shared car rides to events and nights out, sharing costs only',
      'Native link with the VibesOut account and a dedicated chat only when you post or book a ride'
    ],
    res: [[N, 'timetables and lines in a single search'], [N, 'car rides for nights out'], [N, 'browse timetables without an account']] },
  { face: [N, N, 'Management + CMS'], co: 'Platform & Management System', csLabel: 'See it live', status: 'Live product',
    pitch: 'A complete management system for the sports club combined with a native CMS and a fully custom-designed website UI.',
    meta: [['Role', 'Full-Stack Developer · Design & Development'], ['Year', N], ['Stack', 'Next.js, Club Management System, Native CMS, Cloudflare']],
    problem: 'The sports club’s administration — athletes, enrolments, renewals, medical certificates, deadlines and communications — was fragmented and required hours of manual work every week.',
    did: [
      'Design of the data model and a centralised management system for athlete records and medical deadlines',
      'A native CMS to publish news, competitions, results and photo galleries autonomously',
      'Website interface designed from scratch around the club’s historic identity',
      'Deployment on Cloudflare Workers with instant response times and zero server maintenance'
    ],
    res: [['1 panel', 'single source of truth for the club'], ['Native CMS', 'autonomous updates in seconds'], [N, 'ultra-fast Cloudflare hosting']] },
  { co: 'Website & Booking', csLabel: 'Visit dottordifonza.com', status: 'Live product',
    pitch: 'The DFD Studio web platform: fitness, longevity, nutrition education and consultation booking with integrated coaching.',
    meta: [['Role', 'Full-Stack Developer · Design & Development'], ['Year', N], [N, N]],
    problem: 'Translating a human, science-based service — training, nutrition and longevity — into a digital experience that is credible, elegant and instant to book.',
    did: [
      'Information architecture built around trust: clear packages, real reviews and scientific publications',
      'Integrated consultation booking flow and contextual CTAs on every section',
      'Core Web Vitals optimisation, technical SEO and structured data to maximise organic leads'
    ],
    res: [[N, 'clear path from visit to booking'], [N, 'editorial structure and structured data'], [N, 'from design to live domain']] },
  { face: [N, N, 'Automations & AI'], co: 'AI Solutions · Businesses', csLabel: 'Request a demo', status: 'Custom solution',
    pitch: 'Intelligent call centres and AI agents on internal processes: they answer 24/7, qualify leads and update the management system.',
    meta: [[N, N], ['Time', '2 – 5 weeks'], [N, N]],
    problem: 'Teams stuck on the phone, manual copy-paste between Excel, WhatsApp and email, and hours lost every day on repetitive tasks that create no value.',
    did: [
      'Voice and chat agents live 24/7 with automatic qualification and instant handover to a human operator',
      'Transcripts, summaries and structured data extraction sent automatically to the CRM',
      'Live dashboards on calls, queues, logs and controls to always keep a human in the loop'
    ],
    res: [[N, 'continuous coverage with no missed calls'], ['3–5 wks', 'from brief to working system'], [N, 'manual copy-paste between systems']] },
  { face: [N, 'New paradigm.', 'Private project · iOS'], co: 'Proprietary project · iOS', csLabel: 'Ask for early access', status: 'In private development',
    pitch: 'A new way to keep memories: the personal diary becomes a new living, shared dimension.',
    meta: [['Role', 'Founder & Full-Stack Engineer'], ['Platform', N], ['Status', 'In active development (stealth)']],
    problem: 'Digital memories end up buried in endless camera rolls and static archives that nobody ever reopens.',
    did: [
      'Exploring a new paradigm between intimate diary and social interaction',
      'Rapid iOS prototyping with an obsessive focus on fluidity, gestures and privacy',
      'Private development — no public technical details until the official launch'
    ],
    wins: ['Native iOS experience designed from scratch', 'New format between personal diary and social', 'Privacy-first by design'],
    goals: [[N, 'in active development'], [N, 'planned launch']] }
];

export const EN_PROC = [
  ['30-min call', 'We get to the problem, zero fluff.'],
  ['Fixed plan & price', 'Clear releases, no surprises.'],
  ['Prototype in 7 days', 'Something to click right away.'],
  ['Full-stack build', 'UI, APIs, DB and AI automations.'],
  ['Visible sprints', 'An updated link every week.'],
  ['Deploy on the edge', 'Cloudflare, DNS, SSL and CI/CD.'],
  ['100% yours at handover', 'Code, docs and support included.']
];

/** Sezione stack: descrizioni e ruoli degli strumenti (chiave = testo italiano). */
export const EN_STACK_HOW: Record<string, string> = {
  'Piattaforme web, gestionali su misura e siti ad alta conversione.': 'Web platforms, custom management systems and high-converting websites.',
  'Interfacce reattive e app cross-platform come VibesOut.': 'Reactive interfaces and cross-platform apps like VibesOut.',
  'Codice solido e manutenibile dal frontend fino al DB.': 'Solid, maintainable code from the frontend all the way to the DB.',
  'API real-time, webhook e orchestrazione di agenti AI.': 'Real-time APIs, webhooks and AI agent orchestration.',
  'Modellazione dati seria e una sola fonte di verità.': 'Serious data modelling and a single source of truth.',
  'Pages, Workers, D1, DNS e WAF sull’edge globale.': 'Pages, Workers, D1, DNS and WAF on the global edge.',
  'Auth, database real-time e storage pronti al volo.': 'Auth, real-time database and storage, ready to go.',
  'UI veloci, responsive e curate al pixel.': 'Fast, responsive, pixel-perfect UIs.',
  'Build OTA, notifiche push e rilasci rapidi sugli store.': 'OTA builds, push notifications and fast store releases.',
  'Server Linux, Nginx e ambienti riproducibili.': 'Linux servers, Nginx and reproducible environments.',
  'Il mio superpotere quotidiano: Claude Code, MCP, agenti e prototipi in giorni.': 'My daily superpower: Claude Code, MCP, agents and prototypes in days.',
  'Automazioni aziendali, RAG e call center intelligenti 24/7.': 'Business automations, RAG and intelligent call centres 24/7.',
  'Motion graphics, effetti visivi, animazioni UI e mascotte animate.': 'Motion graphics, visual effects, UI animations and animated mascots.',
  'Montaggio video promo, reel, showreel e spot di lancio prodotto.': 'Editing of promo videos, reels, showreels and product launch spots.',
  'Compositing, fotoritocco, grafiche social e key visual ad alto impatto.': 'Compositing, photo retouching, social graphics and high-impact key visuals.',
  'Loghi, identità visive complete, icone vettoriali e grafiche di marca.': 'Logos, complete visual identities, vector icons and brand graphics.',
  'Pipeline creativa completa dalla brand identity al video finale.': 'A complete creative pipeline from brand identity to the final video.',
  'Design system, wireframe e prototipi interattivi.': 'Design systems, wireframes and interactive prototypes.',
  'Scripting, pipeline dati e backend AI.': 'Scripting, data pipelines and AI backends.',
  'Firmware C++ per microcontrollori, sensori e hardware connesso.': 'C++ firmware for microcontrollers, sensors and connected hardware.',
  'Deploy automatici e codice tuo al 100%.': 'Automatic deploys and code that’s 100% yours.',
  'Preview istantanee e deploy zero-downtime.': 'Instant previews and zero-downtime deploys.',
  'Gestione server, VPS, SSL e automazioni di sistema.': 'Server management, VPS, SSL and system automations.'
};
export const EN_STACK_ROLE: Record<string, string> = { 'Cintura Nera AI': 'AI Black Belt', 'AI & Automazioni': 'AI & Automations' };
