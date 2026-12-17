import React, { useEffect, useRef, useState } from 'react';
// @ts-ignore — componente React Bits in JS
import Folder from './Folder.jsx';

interface Site {
  name: string;
  url: string;
  href: string;
  img?: string;
  video?: string;
  kind: string;
  color: string;
}

const SITES: Site[] = [
  { name: 'VibesOut', url: 'vibesout.com', href: 'https://vibesout.com', img: '/projects/vibesout.webp', kind: 'Startup · App & Web', color: '#D0FF71' },
  { name: 'MoPass', url: 'mopass.app', href: 'https://mopass.app', img: '/projects/mopass.webp', kind: 'Mobilità & VibesRide · Web App', color: '#BDEBC0' },
  { name: 'Tropical On Tour', url: 'tropicalontour.com', href: 'https://tropicalontour.com/', img: '/projects/tropicalontour.webp', kind: 'Travel & Events · Web', color: '#FFB84D' },
  { name: 'Dottor Di Fonza', url: 'dottordifonza.com', href: 'https://dottordifonza.com', img: '/projects/dottordifonza.webp', kind: 'Fitness & Longevity · Web', color: '#7DD3C0' },
  { name: 'Budokan Karate', url: 'karatecampobasso.it', href: 'https://karatecampobasso.it/', img: '/projects/budokan.webp', kind: 'Gestionale & CMS · Web', color: '#FF8A5B' },
  { name: 'VibesOut Motion & 3D', url: 'vibesout.com', href: 'https://vibesout.com', video: '/MascotteAnimata_VibesOut.mp4', kind: 'Video, Motion & 3D', color: '#9FD3FF' },
];

/** Mounts its children only once the placeholder nears the viewport (keeps mobile light). */
function LazyMount({ children, minHeight }: { children: React.ReactNode; minHeight: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return setOn(true);
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setOn(true), io.disconnect()), { rootMargin: '300px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} style={{ minHeight }}>{on ? children : null}</div>;
}

export function ProjectsFolders() {
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark');
  const [small, setSmall] = useState(() => innerWidth < 700);
  const touch = typeof matchMedia !== 'undefined' && matchMedia('(hover: none)').matches;

  useEffect(() => {
    const mo = new MutationObserver(() => setDark(document.documentElement.dataset.theme === 'dark'));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const onR = () => setSmall(innerWidth < 700);
    addEventListener('resize', onR, { passive: true });
    return () => { mo.disconnect(); removeEventListener('resize', onR); };
  }, []);

  const size = small ? 0.95 : 1.5;

  return (
    <div className="proj-folders">
      {SITES.map((s) => {
        const items = [
          {
            content: (
              <a className="pf-card" href={s.href} target="_blank" rel="noopener" aria-label={`Apri ${s.name}`}>
                <div className="pf-chrome"><i /><i /><i /><span>{s.url}</span></div>
                {s.video ? (
                  <video src={s.video} muted loop playsInline autoPlay preload="metadata" />
                ) : (
                  <img src={s.img} alt={`Anteprima di ${s.name}`} loading="lazy" decoding="async" draggable={false} />
                )}
              </a>
            ),
          },
        ];
        return (
          <figure className="pf-item" key={s.name}>
            <LazyMount minHeight={small ? 200 : 290}>
              <Folder
                label={s.name}
                color={s.color}
                items={items}
                size={size}
                variant="solid"
                docWidth={0.86}
                docRatio={0.68}
                theme={dark ? 'dark' : 'light'}
                draggable={false}
                intro={!touch}
                peek={!touch}
                zoomOnClick={false}
              />
            </LazyMount>
            <figcaption><b>{s.name}</b><span>{s.kind}</span><a href={s.href} target="_blank" rel="noopener">visita live ↗</a></figcaption>
          </figure>
        );
      })}
    </div>
  );
}

export default ProjectsFolders;
