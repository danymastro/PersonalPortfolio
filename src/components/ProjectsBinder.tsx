import { useEffect, useMemo, useRef, useState } from 'react';
import { T } from '../i18n/site';
import { createPortal } from 'react-dom';
import { MEDIA, resolveMedia, type ResolvedMedia } from '../data/notebookMedia';
import type { Action, Imgs } from './notebook/art';
import { IMAGES, makeLeaves, makeSections } from './notebook/pages';
import type { NotebookScene, SceneState } from './notebook/scene';
import './ProjectsBinder.css';

const loadImg = (src: string) => new Promise<HTMLImageElement | null>((ok) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });

/** Copertine ricavate dal video stesso (solo file locali). */
async function grab(src: string, times: number[]) {
  const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = src;
  const wait = (ev: string) => new Promise<boolean>((ok) => { const t = setTimeout(() => ok(false), 5000); v.addEventListener(ev, () => { clearTimeout(t); ok(true); }, { once: true }); });
  const out: HTMLCanvasElement[] = []; if (!(await wait('loadeddata'))) return out;
  for (const t of times) { const done = wait('seeked'); v.currentTime = Math.min(t, (v.duration || t) - 0.05); if (!(await done)) break; const c = document.createElement('canvas'), s = 900 / Math.max(v.videoWidth, v.videoHeight); c.width = v.videoWidth * s; c.height = v.videoHeight * s; c.getContext('2d')!.drawImage(v, 0, 0, c.width, c.height); out.push(c); }
  v.removeAttribute('src'); v.load(); return out;
}

let imgCache: Promise<Imgs> | null = null; // le immagini restano in memoria anche se la scena viene ricostruita
const loadAll = (media: ResolvedMedia[]) => (imgCache ??= loadAllRaw(media));
async function loadAllRaw(media: ResolvedMedia[]): Promise<Imgs> {
  const imgs: Imgs = {};
  await Promise.all([
    ...Object.entries(IMAGES).map(async ([k, src]) => { const i = await loadImg(src); if (i) imgs[k] = i; }),
    ...media.map(async (m, i) => {
      let p: HTMLImageElement | HTMLCanvasElement | null | undefined = m.poster ? await loadImg(m.poster) : null;
      if (!p && m.kind === 'youtube') { if (m.tall) { p = await loadImg(`https://i.ytimg.com/vi/${m.id}/oardefault.jpg`); if (p && p.width <= 120) p = null; } p ??= await loadImg(`https://i.ytimg.com/vi/${m.id}/hqdefault.jpg`); }
      if (!p && m.kind === 'file') p = (await grab(m.url, [m.posterAt ?? 1]))[0];
      if (p) imgs[`m-${i}`] = p;
    }),
    grab('/MascotteAnimata_VibesOut.mp4', [1.2, 2.2, 5.2, 6.4, 8.5]).then((f) => f.forEach((c, i) => { // pellicola: primo piano sulla mascotte
      const z = document.createElement('canvas'); z.width = 300; z.height = 216; const w = c.width * 0.26; z.getContext('2d')!.drawImage(c, (c.width - w) / 2, (c.height - w * 0.72) / 2, w, w * 0.72, 0, 0, 300, 216); imgs[`frame${i}`] = z;
    })),
    ...['900 60px Unbounded', '700 40px Gaegu', 'italic 400 60px "Instrument Serif"', '400 60px Anton', '400 60px "Mrs Saint Delafield"', '800 40px "Bricolage Grotesque"'].map((f) => document.fonts.load(f).catch(() => null)),
  ]);
  return imgs;
}

export function ProjectsBinder() {
  const media = useMemo(() => MEDIA.map(resolveMedia).filter((m): m is ResolvedMedia => !!m), []);
  const sections = useMemo(() => makeSections(media), [media]);
  const stage = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), scene = useRef<NotebookScene | null>(null), act = useRef<(a: Action) => void>(() => {});
  const [st, setSt] = useState<SceneState>({ turned: 0, side: -1, single: false, mode: 'turn' });
  const [status, setStatus] = useState<'idle' | 'ready' | 'fail'>('idle');
  const [gen, setGen] = useState(0), [hover, setHover] = useState(''), [play, setPlay] = useState<number | null>(null);

  act.current = (a) => {
    if (a.type === 'link') window.open(a.href, '_blank', 'noopener');
    else if (a.type === 'media') setPlay(a.i);
    else if (a.type === 'goto') scene.current?.go(a.section + 2);
    else document.querySelector<HTMLElement>('[data-go-contact]')?.click();
  };

  useEffect(() => {
    const el = stage.current!; let dead = false, started = false; const lowMem = matchMedia('(hover: none), (max-width: 860px)').matches;
    const io = new IntersectionObserver(async ([e]) => {
      scene.current?.setVisible(e.isIntersecting); if (!e.isIntersecting || started) return; started = true;
      try {
        const [imgs, mod] = await Promise.all([loadAll(media), import('./notebook/scene')]); if (dead) return;
        const { leaves, last } = makeLeaves(imgs, sections);
        scene.current = new mod.NotebookScene(canvas.current!, imgs, leaves, last, { mobile: matchMedia('(hover: none), (max-width: 860px)').matches, reduce: matchMedia('(prefers-reduced-motion: reduce)').matches, onState: setSt, onAction: (a) => act.current(a), onHover: setHover, onReady: () => !dead && setStatus('ready') });
      } catch (err) { console.error('[quaderno]', err); if (!dead) setStatus('fail'); }
    }, { rootMargin: '500px' });
    io.observe(el);
    // su telefono il contesto WebGL del quaderno non resta vivo fuori schermo: libera GPU e texture, e lo ricostruisce al ritorno
    const far = new IntersectionObserver(([e]) => {
      if (e.isIntersecting || !started || !scene.current) return;
      scene.current.dispose(); scene.current = null; started = false; setSt({ turned: 0, side: -1, single: false, mode: 'turn' }); setStatus('idle'); setHover(''); setGen((g) => g + 1);
    }, { rootMargin: '1400px' });
    if (lowMem) far.observe(el);
    return () => { dead = true; io.disconnect(); far.disconnect(); scene.current?.dispose(); scene.current = null; };
  }, [media, sections]);

  const max = sections.length + 2, cur = st.turned - 2, s = scene.current;
  const label = hover || (st.mode === 'orbit' ? T('trascina per girargli intorno', 'drag to spin it around') : st.mode === 'fan' ? T('tocca per sfogliare', 'tap to flip through') : st.turned === 0 ? T('trascina per aprirlo', 'drag to open it') : sections[cur]?.name ?? (st.turned === 1 ? T('Indice', 'Contents') : T('Ultima pagina', 'Last page')));
  const end = st.turned === max && (!st.single || st.side === 1);

  return (
    <div className="nb-wrap" role="group" aria-label={T('Danilo’s Notebook, raccoglitore dei progetti', 'Danilo’s Notebook, a binder of projects')}>
      <div className="nb-stage" ref={stage} data-status={status} tabIndex={0} aria-label={T('Usa le frecce per sfogliare', 'Use the arrow keys to flip through')}
        onKeyDown={(e) => { if (e.key === 'ArrowRight') { e.preventDefault(); s?.step(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); s?.step(-1); } }}>
        <canvas key={gen} ref={canvas} aria-hidden="true" />
        {status === 'idle' && (
          <div className="nb-load" role="status">
            <div className="nb-shadow" aria-hidden="true"><div className="nb-stage3"><div className="nb-bk">
              <i className="nb-cover" />
              <i className="nb-pgL" /><i className="nb-pgR" />
              <i className="nb-tab t1" /><i className="nb-tab t2" /><i className="nb-tab t3" /><i className="nb-tab t4" /><i className="nb-tab t5" />
              <span className="nb-leaf l1"><i className="f" /><i className="b" /></span>
              <span className="nb-leaf l2"><i className="f" /><i className="b" /></span>
              <span className="nb-leaf l3"><i className="f" /><i className="b" /></span>
              <span className="nb-leaf l4"><i className="f" /><i className="b" /></span>
              <i className="nb-ring r1" /><i className="nb-ring r2" /><i className="nb-ring r3" />
            </div></div></div>
            <p>{T('sto prendendo il quaderno', 'grabbing the notebook')}<span className="nb-dots" aria-hidden="true"><u>.</u><u>.</u><u>.</u></span></p>
          </div>
        )}
      </div>
      {status === 'ready' && (
        <div className="nb-bar">
          <button type="button" className="nb-arrow" onClick={() => s?.step(-1)} disabled={st.turned === 0} aria-label={T('Pagina precedente', 'Previous page')}><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" /></svg></button>
          <p aria-live="polite">{label}</p>
          <button type="button" className="nb-arrow" onClick={() => s?.step(1)} disabled={end} aria-label={T('Pagina successiva', 'Next page')}><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" /></svg></button>
          <div className="nb-modes">
            <button type="button" aria-pressed={st.mode === 'turn'} onClick={() => s?.setMode('turn')}>{T('Sfoglia', 'Flip')}</button>
            <button type="button" aria-pressed={st.mode === 'fan'} onClick={() => s?.setMode('fan')}>{T('Ventaglio', 'Fan')}</button>
            <button type="button" aria-pressed={st.mode === 'orbit'} onClick={() => s?.setMode('orbit')}>{T('Ruota', 'Spin')}</button>
            <button type="button" onClick={() => s?.go(0)} disabled={st.turned === 0}>{T('Chiudi', 'Close')}</button>
          </div>
        </div>
      )}
      {/* stesso contenuto per lettori di schermo, motori di ricerca e browser senza WebGL */}
      <ul className={status === 'fail' ? 'nb-list' : 'nb-sr'}>
        {sections.filter((x) => x.href).map((x) => <li key={x.name}><a href={x.href} target="_blank" rel="noopener">{x.name}, {x.kind}</a></li>)}
        {media.map((m, i) => <li key={m.url}><button type="button" onClick={() => setPlay(i)}>{T('Guarda il video', 'Watch the video')}: {m.title}</button></li>)}
      </ul>
      {play !== null && <Player m={media[play]} onClose={() => setPlay(null)} />}
    </div>
  );
}

/** Il player esiste solo da aperto: YouTube e Instagram non caricano nulla prima del click. */
function Player({ m, onClose }: { m: ResolvedMedia; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current!; d.showModal(); return () => d.close(); }, []);
  return createPortal(
    <dialog ref={ref} className="nb-player" data-kind={m.kind} data-tall={m.tall || undefined} data-lenis-prevent aria-label={m.title} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="nb-frame">
        {m.kind === 'file' ? <video src={m.embed} controls autoPlay playsInline /> : <iframe src={m.embed} title={m.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />}
      </div>
      <div className="nb-cap"><b>{m.title}</b>{m.kind !== 'file' && <a href={m.url} target="_blank" rel="noopener">{T('Apri su', 'Open on')} {m.kind === 'youtube' ? 'YouTube' : 'Instagram'} ↗</a>}<button type="button" onClick={onClose}>{T('Chiudi', 'Close')}</button></div>
    </dialog>, document.body);
}

export default ProjectsBinder;
