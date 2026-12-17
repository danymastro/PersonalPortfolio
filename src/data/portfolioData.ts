/**
 * Structural data only: ids, colours, icons, images, links, tech names.
 * Every user-facing string lives in src/i18n/translations.ts, keyed by these ids,
 * so the whole site is fully bilingual (IT / EN).
 */

export interface Project {
  id: string;
  slug: string;
  year: string;
  accentColor: string;
  rotation: string;
  hoverRotation: string;
  image: string;
  stack: string[];
  liveUrl: string;
  githubUrl?: string;
  /** Real, shipped product vs. a repeatable solution blueprint */
  kind: 'product' | 'blueprint';
}

export interface SolutionMeta {
  id: string;
  icon: string;
  accent: string;
}

export const PORTFOLIO_DATA = {
  personal: {
    name: 'Danilo Mastropaolo',
    initials: 'D/M.',
    email: 'danilo.mastropaolo05@gmail.com',
    avatar: '/danilo-profile.jpg',
    stagePhoto: '/danilo-stage.jpg',
    webSummitPhoto: '/danilo-websummit.jpg',
    webSummitBadgePhoto: '/danilo-photo-2.jpg',
    illustrationAvatar: '/danilo-avatar.png',
    socials: [
      { name: 'GitHub', url: 'https://github.com/danymastro' },
      { name: 'LinkedIn', url: 'https://www.linkedin.com/in/danilo-mastropaolo-3a4498355' },
      { name: 'Instagram', url: 'https://www.instagram.com/danilo.mastropaolo' },
      { name: 'VibesOut', url: 'https://vibesout.com' },
    ],
  },

  /** The venture I founded — embedded live further down the page */
  venture: {
    name: 'VibesOut',
    url: 'https://vibesout.com',
    domain: 'vibesout.com',
    image: 'https://assets.vibesout.com/og-image.png',
    accent: '#D0FF71',
    stack: ['Next.js', 'React Native', 'Node.js', 'PostgreSQL', 'Cloudflare', 'Expo'],
  },

  /** Scrolling ribbon — colours only, words come from i18n */
  marqueeColors: [
    '#FDE047',
    '#F9A8D4',
    '#2563EB',
    '#4ADE80',
    '#C084FC',
    '#FB923C',
  ],

  /** Marquee words that open an external product when clicked */
  marqueeLinks: {
    'DOTTORDIFONZA.COM': 'https://dottordifonza.com',
    'TROPICALONTOUR.COM': 'https://tropicalontour.com',
  } as Record<string, string>,

  /** "Da problema a soluzione" — the core narrative of the site */
  problemIds: [
    'phone',
    'spreadsheets',
    'idea',
    'repetitive',
    'legacy',
    'infra',
  ] as const,

  /** What I actually build — 360° digital + hardware */
  solutions: [
    { id: 'platforms', icon: 'LayoutDashboard', accent: '#FDE047' },
    { id: 'motion', icon: 'Film', accent: '#D0FF71' },
    { id: 'products', icon: 'Rocket', accent: '#F9A8D4' },
    { id: 'ai-automation', icon: 'Bot', accent: '#C084FC' },
    { id: 'firmware', icon: 'Cpu', accent: '#38BDF8' },
    { id: 'infra', icon: 'Cloud', accent: '#4ADE80' },
  ] as SolutionMeta[],

  /**
   * Video productions showcase — paste your YouTube video IDs (the part after v= or youtu.be/)
   * into `youtubeId` once uploaded tonight and the player embeds automatically.
   */
  videos: [
    {
      id: 'vibesout-motion',
      youtubeId: '', // e.g. 'dQw4w9WgXcQ'
      localPreviewMp4: '/MascotteAnimata_VibesOut.mp4',
      titleIt: 'VibesOut — Animazione Mascotte & Motion',
      titleEn: 'VibesOut — Mascot Animation & Motion',
      categoryIt: 'Motion Graphics · 3D',
      categoryEn: 'Motion Graphics · 3D',
      duration: '0:28',
      accent: '#D0FF71',
      poster: '/danilo-stage.jpg',
    },
    {
      id: 'promo-brand-reel',
      youtubeId: '', // Paste YouTube ID here tonight
      localPreviewMp4: '',
      titleIt: 'Brand & Promo Video Reel',
      titleEn: 'Brand & Promo Video Reel',
      categoryIt: 'Video Production · Editing',
      categoryEn: 'Video Production · Editing',
      duration: '1:15',
      accent: '#F4C430',
      poster: '/danilo-websummit.jpg',
    },
    {
      id: 'product-launch-spot',
      youtubeId: '', // Paste YouTube ID here tonight
      localPreviewMp4: '',
      titleIt: 'Spot Lancio Prodotto & Grafiche',
      titleEn: 'Product Launch Spot & Visuals',
      categoryIt: 'Visual · Direction',
      categoryEn: 'Visual · Direction',
      duration: '0:45',
      accent: '#F9A8D4',
      poster: '/budokan-hero.jpg',
    },
  ],

  projects: [
    {
      id: 'vibesout',
      slug: 'vibesout',
      year: '2025',
      accentColor: '#D0FF71',
      rotation: 'rotate-2',
      hoverRotation: 'group-hover:rotate-6',
      image: 'https://assets.vibesout.com/og-image.png',
      stack: ['Next.js', 'React Native', 'Node.js', 'PostgreSQL', 'Cloudflare'],
      liveUrl: 'https://vibesout.com',
      kind: 'product',
    },
    {
      id: 'mopass',
      slug: 'mopass',
      year: '2026',
      accentColor: '#D0FF71',
      rotation: '-rotate-1',
      hoverRotation: 'group-hover:-rotate-3',
      image: '/projects/mopass.webp',
      stack: ['React', 'TypeScript', 'OpenStreetMap', 'VibesRide', 'Cloudflare'],
      liveUrl: 'https://mopass.app',
      kind: 'product',
    },
    {
      id: 'budokan',
      slug: 'budokan-karate',
      year: '2026',
      accentColor: '#F97316',
      rotation: '-rotate-1',
      hoverRotation: 'group-hover:-rotate-3',
      image: '/budokan-hero.jpg',
      stack: ['Next.js', 'Gestionale Societario', 'CMS Nativo', 'Cloudflare'],
      liveUrl: 'https://karatecampobasso.it/',
      kind: 'product',
    },
    {
      id: 'dottordifonza',
      slug: 'dottordifonza',
      year: '2026',
      accentColor: '#A7D7C4',
      rotation: '-rotate-2',
      hoverRotation: 'group-hover:-rotate-4',
      image: '/dottordifonza-preview.jpg',
      stack: ['Next.js', 'Coaching Booking', 'CMS', 'Cloudflare'],
      liveUrl: 'https://dottordifonza.com',
      kind: 'product',
    },
  ] as Project[],

  /** How I work — 4 step delivery loop */
  processSteps: ['discovery', 'blueprint', 'build', 'ship'],

  aboutStats: [
    { id: 'years', value: '4+', accent: '#FDE047' },
    { id: 'projects', value: '40+', accent: '#F9A8D4' },
    { id: 'endToEnd', value: '100%', accent: '#2563EB' },
    { id: 'founded', value: '1', accent: '#C084FC' },
  ],
};
