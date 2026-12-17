/**
 * VIDEO E REEL del quaderno. È l'unico file da toccare per aggiungerne uno:
 * incolla il link in `url` e scegli il titolo. Le pagine si creano da sole.
 *
 *  YouTube    { url: 'https://youtu.be/XXXXXXXXXXX', title: 'Titolo' }
 *  Short      { url: 'https://www.youtube.com/shorts/XXXXXXXXXXX', title: 'Titolo' }
 *  Instagram  { url: 'https://www.instagram.com/reel/CODICE/', title: 'Titolo', poster: '/reels/nome.jpg' }
 *  File tuo   { url: '/reels/nome.mp4', title: 'Titolo', vertical: true }   ← file in public/reels/
 *
 * `poster` (copertina) serve solo per Instagram: YouTube e i file mp4 la ricavano da soli.
 */
import { T } from '../i18n/site';

export interface Media {
  url: string;
  title: string;
  poster?: string;
  /** Solo per i file: true se è un video 9:16. Short e reel sono già verticali. */
  vertical?: boolean;
  /** Solo per i file: secondo da usare come copertina. */
  posterAt?: number;
}

export const MEDIA: Media[] = [
  { url: '/reels/ci-vediamo-stasera.mp4', title: T('Ci vediamo stasera', 'See you tonight'), poster: '/notebook/poster-ci-vediamo.webp' },
  { url: '/reels/sticker-slap.mp4', title: 'Sticker slap', vertical: true, poster: '/notebook/poster-sticker-slap.webp' },
  { url: '/reels/stand-loop.mp4', title: T('Lo stand, in loop', 'The booth, on loop'), vertical: true, poster: '/notebook/poster-stand-loop.webp' },
  { url: '/reels/trailer-websummit.mp4', title: 'Trailer Web Summit', vertical: true, poster: '/notebook/poster-trailer.webp' },
  { url: '/MascotteAnimata_VibesOut.mp4', title: T('Mascotte VibesOut, motion', 'VibesOut mascot, motion'), poster: '/notebook/poster-mascotte.webp' },
];

export interface ResolvedMedia extends Media {
  kind: 'youtube' | 'instagram' | 'file';
  id: string;
  tall: boolean;
  embed: string;
}

export function resolveMedia(m: Media): ResolvedMedia | null {
  const yt = m.url.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/))([\w-]{11})/);
  if (yt) {
    return { ...m, kind: 'youtube', id: yt[1], tall: m.vertical ?? m.url.includes('/shorts/'), embed: `https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1&rel=0&playsinline=1` };
  }
  const ig = m.url.match(/instagram\.com\/(?:[\w.]+\/)?(reel|reels|p|tv)\/([\w-]+)/);
  if (ig) {
    return { ...m, kind: 'instagram', id: ig[2], tall: true, embed: `https://www.instagram.com/${ig[1] === 'p' ? 'p' : 'reel'}/${ig[2]}/embed/` };
  }
  if (/\.(mp4|webm|mov)(\?|$)/i.test(m.url)) return { ...m, kind: 'file', id: m.url, tall: !!m.vertical, embed: m.url };
  console.warn('[quaderno] link video non riconosciuto:', m.url);
  return null;
}
