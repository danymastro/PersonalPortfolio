import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
// @ts-expect-error JSX component from @react-bits/LogoLoop-JS-CSS
import LogoLoop from './LogoLoop';
import { EN, T } from '../i18n/site';
import { EN_STACK_HOW, EN_STACK_ROLE } from '../i18n/enEngine';

interface ToolItem {
  name: string;
  role: string;
  how: string;
  slug: string;
  color: string;
  darkColor?: string;
  adobeBadge?: { code: string; bg: string; fg: string; border?: string };
  adobeCC?: boolean;
}

const ROW_ONE: ToolItem[] = [
  { name: 'Next.js', role: 'Full-Stack Web', how: 'Piattaforme web, gestionali su misura e siti ad alta conversione.', slug: 'nextdotjs', color: '13233A', darkColor: 'FFFFFF' },
  { name: 'React & Native', role: 'Web, iOS & Android', how: 'Interfacce reattive e app cross-platform come VibesOut.', slug: 'react', color: '0EA5E9' },
  { name: 'TypeScript', role: 'Type Safety', how: 'Codice solido e manutenibile dal frontend fino al DB.', slug: 'typescript', color: '3178C6' },
  { name: 'Node.js', role: 'Backend & API', how: 'API real-time, webhook e orchestrazione di agenti AI.', slug: 'nodedotjs', color: '5FA04E' },
  { name: 'PostgreSQL', role: 'Database', how: 'Modellazione dati seria e una sola fonte di verità.', slug: 'postgresql', color: '4169E1' },
  { name: 'Cloudflare', role: 'Edge & Workers', how: 'Pages, Workers, D1, DNS e WAF sull’edge globale.', slug: 'cloudflare', color: 'F38020' },
  { name: 'Supabase', role: 'Auth & Storage', how: 'Auth, database real-time e storage pronti al volo.', slug: 'supabase', color: '3FCF8E' },
  { name: 'Tailwind CSS', role: 'Design System', how: 'UI veloci, responsive e curate al pixel.', slug: 'tailwindcss', color: '06B6D4' },
  { name: 'Expo', role: 'Mobile Shipping', how: 'Build OTA, notifiche push e rilasci rapidi sugli store.', slug: 'expo', color: '13233A', darkColor: 'FFFFFF' },
  { name: 'Docker', role: 'DevOps', how: 'Server Linux, Nginx e ambienti riproducibili.', slug: 'docker', color: '2496ED' },
];

const ROW_TWO: ToolItem[] = [
  { name: 'Claude', role: 'Cintura Nera AI', how: 'Il mio superpotere quotidiano: Claude Code, MCP, agenti e prototipi in giorni.', slug: 'claude', color: 'D97757' },
  { name: 'Anthropic', role: 'AI Agents & API', how: 'Automazioni aziendali, RAG e call center intelligenti 24/7.', slug: 'anthropic', color: '13233A', darkColor: 'FFF8EC' },
  { name: 'After Effects', role: 'Motion & 3D', how: 'Motion graphics, effetti visivi, animazioni UI e mascotte animate.', slug: 'adobeaftereffects', color: '9999FF', adobeBadge: { code: 'Ae', bg: '#00005B', fg: '#9999FF' } },
  { name: 'Premiere Pro', role: 'Video Editing', how: 'Montaggio video promo, reel, showreel e spot di lancio prodotto.', slug: 'adobepremierepro', color: '9999FF', adobeBadge: { code: 'Pr', bg: '#00005B', fg: '#9999FF' } },
  { name: 'Photoshop', role: 'Visual & Photo', how: 'Compositing, fotoritocco, grafiche social e key visual ad alto impatto.', slug: 'adobephotoshop', color: '31A8FF', adobeBadge: { code: 'Ps', bg: '#001E36', fg: '#31A8FF' } },
  { name: 'Illustrator', role: 'Brand & Vector', how: 'Loghi, identità visive complete, icone vettoriali e grafiche di marca.', slug: 'adobeillustrator', color: 'FF9A00', adobeBadge: { code: 'Ai', bg: '#330000', fg: '#FF9A00' } },
  { name: 'Adobe Suite', role: 'Creative Cloud', how: 'Pipeline creativa completa dalla brand identity al video finale.', slug: 'adobecreativecloud', color: 'DA1F26', adobeCC: true },
  { name: 'Figma', role: 'UI & Brand', how: 'Design system, wireframe e prototipi interattivi.', slug: 'figma', color: 'F24E1E' },
  { name: 'Python', role: 'AI & Automazioni', how: 'Scripting, pipeline dati e backend AI.', slug: 'python', color: '3776AB' },
  { name: 'Arduino / ESP32', role: 'Firmware & IoT', how: 'Firmware C++ per microcontrollori, sensori e hardware connesso.', slug: 'arduino', color: '00979D' },
  { name: 'GitHub', role: 'CI/CD & Code', how: 'Deploy automatici e codice tuo al 100%.', slug: 'github', color: '13233A', darkColor: 'FFFFFF' },
  { name: 'Vercel', role: 'Edge Deploy', how: 'Preview istantanee e deploy zero-downtime.', slug: 'vercel', color: '13233A', darkColor: 'FFFFFF' },
  { name: 'Linux', role: 'Server & Infra', how: 'Gestione server, VPS, SSL e automazioni di sistema.', slug: 'linux', color: 'EAB308' },
];

if (EN) for (const t of [...ROW_ONE, ...ROW_TWO]) { t.how = EN_STACK_HOW[t.how] ?? t.how; t.role = EN_STACK_ROLE[t.role] ?? t.role; }

function ToolIcon({ tool, isDark }: { tool: ToolItem; isDark: boolean }) {
  if (tool.adobeBadge) {
    const { code, bg, fg } = tool.adobeBadge;
    return (
      <svg viewBox="0 0 36 36" width={28} height={28} aria-hidden="true">
        <rect x="1" y="1" width="34" height="34" rx="7.5" fill={bg} stroke={fg} strokeWidth="1.5" strokeOpacity="0.45" />
        <text
          x="18"
          y="23.5"
          textAnchor="middle"
          fill={fg}
          fontFamily="system-ui, -apple-system, 'Geist', sans-serif"
          fontWeight="800"
          fontSize="16.5"
          letterSpacing="-0.5"
        >
          {code}
        </text>
      </svg>
    );
  }
  if (tool.adobeCC) {
    return (
      <svg viewBox="0 0 36 36" width={28} height={28} aria-hidden="true">
        <defs>
          <linearGradient id="accGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FF3B30" />
            <stop offset="50%" stopColor="#DA1F26" />
            <stop offset="100%" stopColor="#A80028" />
          </linearGradient>
        </defs>
        <rect x="1" y="1" width="34" height="34" rx="7.5" fill="url(#accGrad)" />
        <path
          d="M23.2 12.2c-2.2 0-4.1 1.1-5.2 2.8-1.1-1.7-3-2.8-5.2-2.8-3.4 0-6.1 2.7-6.1 6.1s2.7 6.1 6.1 6.1h3.1c.6 0 1-.4 1-1s-.4-1-1-1h-3.1c-2.2 0-4-1.8-4-4s1.8-4 4-4c1.9 0 3.5 1.3 3.9 3.1l1.2 4.6c.2.8.9 1.4 1.8 1.4h3.5c3.4 0 6.1-2.7 6.1-6.1s-2.7-6.2-6.1-6.2zm0 10.2h-2.8l-1-3.9c.5-2.4 2-4.2 3.8-4.2 2.2 0 4 1.8 4 4s-1.8 4.1-4 4.1z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }
  const src = `https://cdn.simpleicons.org/${tool.slug}/${isDark && tool.darkColor ? tool.darkColor : tool.color}`;
  return <img src={src} alt="" width={28} height={28} loading="lazy" />;
}

/** Animated pixel-art Claude Code mascot ("Clawd") wearing a Black Belt! */
function ClawdBlackBeltMascot() {
  return (
    <div className="clawd-stage" aria-hidden="true">
      <div className="clawd-sparks">
        <i className="sp1" />
        <i className="sp2" />
        <i className="sp3" />
      </div>
      <svg className="clawd-svg" viewBox="0 0 18 14" shapeRendering="crispEdges">
        {/* Main terracotta pixel body (#D97757) */}
        <rect x="3" y="1" width="12" height="8" fill="#D97757" />
        {/* Side arms */}
        <rect className="clawd-arm-l" x="1" y="4" width="2" height="2" fill="#D97757" />
        <rect className="clawd-arm-r" x="15" y="4" width="2" height="2" fill="#D97757" />
        {/* Blinking pixel eyes */}
        <g className="clawd-eyes">
          <rect x="5" y="3" width="1.6" height="2.4" fill="#13233A" />
          <rect x="11.4" y="3" width="1.6" height="2.4" fill="#13233A" />
        </g>
        {/* Karate BLACK BELT across Clawd's waist! */}
        <rect x="3" y="7" width="12" height="1.5" fill="#111318" />
        <rect x="8" y="6.8" width="2" height="1.9" fill="#1E293B" />
        {/* Hanging belt tails */}
        <rect x="7" y="8.5" width="1.3" height="2.2" fill="#111318" />
        <rect x="9.7" y="8.5" width="1.3" height="2.2" fill="#111318" />
        {/* Gold stripe on black belt */}
        <rect x="7" y="10" width="1.3" height="0.5" fill="#FFD23F" />
        <rect x="9.7" y="10" width="1.3" height="0.5" fill="#FFD23F" />
        {/* Animated bouncing legs */}
        <g className="clawd-legs-a">
          <rect x="4" y="9" width="1.5" height="3" fill="#D97757" />
          <rect x="12.5" y="9" width="1.5" height="3" fill="#D97757" />
        </g>
        <g className="clawd-legs-b">
          <rect x="6" y="9" width="1.5" height="2.5" fill="#C46243" />
          <rect x="10.5" y="9" width="1.5" height="2.5" fill="#C46243" />
        </g>
      </svg>
      <div className="clawd-shadow" />
    </div>
  );
}

export function GsapStackSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [activeTool, setActiveTool] = useState<ToolItem>(ROW_TWO[0]);
  const [isDark, setIsDark] = useState(
    typeof document !== 'undefined' ? document.documentElement.dataset.theme === 'dark' : false
  );

  useEffect(() => {
    const sync = () => setIsDark(document.documentElement.dataset.theme === 'dark');
    window.addEventListener('themechange', sync);
    return () => window.removeEventListener('themechange', sync);
  }, []);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;

    let animated = false;
    const io = new IntersectionObserver(
      (entries) => {
        if (animated || !entries.some((e) => e.isIntersecting)) return;
        animated = true;
        const els = root.querySelectorAll('.gs-anim');
        gsap.from(els, {
          y: 28,
          duration: 0.65,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform',
        });
        io.disconnect();
      },
      { threshold: 0.05 }
    );
    io.observe(root);

    return () => io.disconnect();
  }, []);

  const toLoopItems = (items: ToolItem[]) =>
    items.map((tool) => ({
      title: tool.name,
      ariaLabel: `${tool.name} — ${tool.role}`,
      node: (
        <button
          type="button"
          className={`gs-card gs-loop-card${activeTool.name === tool.name ? ' on' : ''}`}
          onMouseEnter={() => setActiveTool(tool)}
          onFocus={() => setActiveTool(tool)}
          onClick={() => setActiveTool(tool)}
        >
          <span className="gs-ic-real">
            <ToolIcon tool={tool} isDark={isDark} />
          </span>
          <span className="gs-meta">
            <b>{tool.name}</b>
            <small>{tool.role}</small>
          </span>
        </button>
      ),
    }));

  const logosRow1 = useMemo(() => toLoopItems(ROW_ONE), [activeTool.name, isDark]);
  const logosRow2 = useMemo(() => toLoopItems(ROW_TWO), [activeTool.name, isDark]);

  return (
    <div ref={sectionRef} className="gs-stack-root">
      <div className="wrap">
        <div className="sec-head gs-anim">
          <p className="kicker">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 1l2.2 7.1L21 5l-3.6 6.5L24 14l-7.1 1.3L19 22l-7-3.9L5 22l2.1-6.7L0 14l6.6-2.5L3 5l6.8 3.1z" />
            </svg>
            {T('Il mio stack', 'My stack')}
          </p>
          <h2>
            {T('Strumenti, codice &amp; ', 'Tools, code &amp; ')}<span className="hl b-sun" id="stackHl">{T('AI al massimo.', 'AI at full throttle.')}</span>
          </h2>
          <p>{T('Dalla riga di codice al video motion fino al firmware hardware — tutto quello che uso ogni giorno.', 'From a line of code to motion video to hardware firmware — everything I use every day.')}</p>
        </div>

        {/* FEATURED CLAUDE BLACK BELT BANNER */}
        <div className="claude-hero gs-anim">
          <ClawdBlackBeltMascot />
          <div className="claude-hero-copy">
            <div className="claude-pill">
              <img src="https://cdn.simpleicons.org/claude/D97757" alt="" width={16} height={16} />
              <span>{T('🥋 Cintura Nera di Claude', '🥋 Claude Black Belt')}</span>
            </div>
            <h3>{T('Claude & Claude Code sono il mio moltiplicatore 10×.', 'Claude & Claude Code are my 10× multiplier.')}</h3>
            <p>
              {T('Orchestrazione di agenti AI, MCP server, workflow autonomi e vibe coding ingegnerizzato: consegno in settimane ciò che normalmente richiede un intero team, mantenendo il pieno controllo su architettura e qualità.', 'AI agent orchestration, MCP servers, autonomous workflows and engineered vibe coding: I deliver in weeks what normally takes a whole team, keeping full control over architecture and quality.')}
            </p>
          </div>
        </div>

        {/* Live spotlight pill for hovered/selected tool */}
        <div className="gs-spotlight gs-anim" aria-live="polite">
          <span className="gs-sp-real">
            <ToolIcon tool={activeTool} isDark={isDark} />
          </span>
          <div className="gs-sp-copy">
            <b>
              {activeTool.name} <em>{activeTool.role}</em>
            </b>
            <span>{activeTool.how}</span>
          </div>
        </div>
      </div>

      {/* Infinite LogoLoop rows with REAL brand logos */}
      <div className="gs-loops gs-anim">
        <LogoLoop
          logos={logosRow1}
          speed={62}
          direction="left"
          logoHeight={68}
          gap={16}
          hoverSpeed={0}
          scaleOnHover
          fadeOut
          draggable
          ariaLabel={T('Stack Full-Stack, Mobile & Cloud', 'Full-Stack, Mobile & Cloud stack')}
        />
        <LogoLoop
          logos={logosRow2}
          speed={56}
          direction="right"
          logoHeight={68}
          gap={16}
          hoverSpeed={0}
          scaleOnHover
          fadeOut
          draggable
          ariaLabel={T('Stack AI, Design, Video & Hardware', 'AI, Design, Video & Hardware stack')}
        />
      </div>
    </div>
  );
}
