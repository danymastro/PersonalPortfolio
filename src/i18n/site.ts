/**
 * Lingua del sito (it / en). Si sceglie una volta all'avvio e non si cambia dal vivo:
 * il tasto IT/EN salva la scelta e ricarica la pagina, perché il motore anima nodi DOM
 * e canvas già disegnati con testi in una sola lingua.
 * Ordine: ?lang= → scelta salvata → lingua del browser (italiano se it-*, altrimenti inglese).
 */
export type Lang = 'it' | 'en';
const KEY = 'portfolio_lang';

function detect(): Lang {
  try {
    const q = new URLSearchParams(location.search).get('lang');
    if (q === 'it' || q === 'en') { localStorage.setItem(KEY, q); return q; }
    const s = localStorage.getItem(KEY);
    if (s === 'it' || s === 'en') return s;
  } catch { /* storage bloccato: si usa il browser */ }
  const n = (navigator.languages?.[0] || navigator.language || 'it').toLowerCase();
  return n.startsWith('it') ? 'it' : 'en';
}

export const LANG: Lang = typeof window === 'undefined' ? 'it' : detect();
export const EN = LANG === 'en';
if (typeof document !== 'undefined') document.documentElement.lang = LANG;

/** coppia italiano / inglese: `T('Ciao', 'Hi')` */
export const T = <A>(it: A, en: A): A => (EN ? en : it);

export function switchLang(): void {
  try { localStorage.setItem(KEY, EN ? 'it' : 'en'); } catch { /* ignore */ }
  const u = new URL(location.href); u.searchParams.delete('lang'); location.href = u.toString();
}

/**
 * Sostituisce nel testo HTML le frasi italiane con la versione inglese.
 * Ogni coppia deve comparire almeno una volta: in sviluppo avvisa quelle che non trovano nulla.
 */
export function localizeHtml(html: string, pairs: [string, string][]): string {
  if (!EN) return html;
  let out = html;
  for (const [it, en] of pairs) {
    if (!out.includes(it)) { if ((import.meta as any).env?.DEV) console.warn('[i18n] frase non trovata:', it.slice(0, 70)); continue; }
    out = out.split(it).join(en);
  }
  return out;
}

/** Unisce una sovrascrittura inglese ai dati italiani: stringhe sostituite, array e oggetti fusi, null = lascia com'è. */
export function mergeEn<A>(base: A, over: unknown): A {
  if (over === null || over === undefined) return base;
  if (Array.isArray(base) && Array.isArray(over)) { over.forEach((o, i) => { base[i] = mergeEn(base[i], o); }); return base; }
  if (base && over && typeof base === 'object' && typeof over === 'object') { for (const k of Object.keys(over as object)) (base as any)[k] = mergeEn((base as any)[k], (over as any)[k]); return base; }
  return over as A;
}

/** Titolo e meta per la versione inglese (index.html resta in italiano per chi non esegue JS). */
if (EN && typeof document !== 'undefined') {
  const set = (sel: string, v: string) => document.querySelector(sel)?.setAttribute('content', v);
  document.title = 'Danilo Mastropaolo — Full-Stack Developer & Problem Solver';
  set('meta[name="description"]', 'Danilo Mastropaolo, full-stack developer and founder of VibesOut. I turn real problems into web platforms, iOS/Android apps, AI automations and digital products.');
  set('meta[property="og:description"]', 'Full-Stack Developer & Founder of VibesOut. From the database to deploy, a single point of contact.');
  set('meta[property="og:locale"]', 'en_US');
}
