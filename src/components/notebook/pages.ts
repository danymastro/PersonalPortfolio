import { Face, F, INK, PW, PH, pen, type Imgs } from './art';
import type { ResolvedMedia } from '../../data/notebookMedia';
import { T } from '../../i18n/site';

/** Immagini usate nei collage (chiave → file). */
export const IMAGES: Record<string, string> = Object.fromEntries([
  ...['s-danilo', 's-walk', 's-karate', 's-fist', 's-palm', 's-tropical', 's-phone', 's-avatar', 's-shield', 's-shades', 's-smile', 's-badge', 's-cbe', 's-mopass', 's-v-night', 's-v-knows', 's-v-ticket', 's-v-go-out', 's-v-friend', 's-v-friends', 't-paper', 't-crumple', 't-brushed', 'm-duct1', 'm-duct2', 'm-vinyl'].map((n) => [n, `/notebook/${n}.webp`]),
  ...['vibesout', 'mopass', 'tropicalontour', 'dottordifonza', 'budokan'].map((n) => [`ph-${n}`, `/notebook/ph-${n}.webp`]),
  ['summit', '/danilo-websummit.jpg'], ['campobasso', '/notebook/p-campobasso.webp'],
]);

export interface Section { name: string; color: string; href?: string; url?: string; kind: string; L: (f: Face) => void; R: (f: Face) => void }

const Y = '#fde36b', P = '#fbb6d3', G = '#b9f0b2', B = '#a9dcf7', O = '#ffc489';
const visit = (href: string) => ({ type: 'link' as const, href });
/** anteprima mobile del sito (è un link) */
const phone = (f: Face, id: string, x: number, name: string, href: string) => f.phone(`ph-${id}`, x, 640, 860, -1.5, visit(href), `${T('Apri', 'Open')} ${name}`);
const NOTE_X = 792;

const PROJECTS: Section[] = [
  {
    name: 'VibesOut', color: '#c6f24e', href: 'https://vibesout.com', url: 'vibesout.com', kind: T('La mia startup', 'My startup'),
    L(f) {
      f.paper('#f3f5ee', 'grid');
      f.text('VibesOut', 60, 165, `900 118px ${F.WIDE}`, '#13170c'); f.ink(INK.under, 70, 190, 2.1, '#9fdc1c', 13);
      f.print('summit', 300, 600, 400, 580, -4, { pol: T('Web Summit, Lisbona', 'Web Summit, Lisbon'), focus: [.5, .25] }); f.washi(300, 288, 200, 46, 4, '#c6f24e', true);
      f.note(715, 470, 340, 330, 3, Y, T('Il problema', 'The problem'), T('Gli eventi si scorrono invece di viverli. Volevo vedere chi c’è e conoscerlo prima di arrivare.', 'Events get scrolled instead of lived. I wanted to see who’s there and meet them before arriving.'));
      f.sticker('s-v-night', 725, 850, 330, 6); f.sticker('s-v-knows', 285, 1105, 250, -8); f.sticker('s-v-go-out', 560, 1180, 150, 7); f.sticker('s-v-friends', 150, 1225, 220, -12, { shadow: .8 });
      f.stamp(735, 1170, -6, 'WEB SUMMIT', T('PRESENTATA A LISBONA', 'PITCHED IN LISBON'), '#2b4fb0', .8);
      f.duct(540, 300, 220, -52, '', 2);
    },
    R(f) {
      f.paper('#f5f2ea');
      phone(f, 'vibesout', 400, 'vibesout.com', 'https://vibesout.com'); f.washi(400, 222, 210, 48, -3, '#ff8f6b'); f.paperclip(590, 200, 7, 1.1);
      f.note(NOTE_X, 330, 330, 290, 4, P, T('Cosa ho fatto', 'What I did'), T('App, brand, sito e motion. Tutto da una mano sola, dall’idea ai feedback degli utenti.', 'App, brand, website and motion. All by one pair of hands, from the idea to user feedback.'));
      f.sticker('s-v-ticket', 800, 640, 230, 10); f.sticker('s-v-friend', 790, 860, 150, -6); f.sticker('s-v-knows', 835, 1040, 190, 9); f.sticker('s-shades', 205, 1210, 180, -9);
      f.tag(520, 1250, -3, '#d0ff71', 'vibesout.com', T('apri il sito ↗', 'open the site ↗'), visit('https://vibesout.com'));
    },
  },
  {
    name: 'MoPass', color: '#ff9fc4', href: 'https://mopass.app', url: 'mopass.app', kind: T('Bus e passaggi in Molise', 'Buses and rides in Molise'),
    L(f) {
      f.paper('#dbe8f3', 'lines');
      f.binderClip(620);
      f.text(T('“Posso', '“Can I'), 70, 190, `italic 400 150px ${F.SERIF}`, '#16243f'); f.text(T('tornare?”', 'get back?”'), 120, 325, `italic 400 150px ${F.SERIF}`, '#16243f');
      f.ink(INK.loop, 100, 215, 1.95, '#e8432e', 8, -2);
      f.sticker('s-mopass', 770, 330, 250, 8);
      f.print('campobasso', 600, 640, 520, 320, 3, { pol: 'Campobasso, 2026' }); f.washi(600, 462, 210, 50, -4, '#ffd35c', true);
      f.note(265, 930, 410, 380, -4, Y, T('Il problema', 'The problem'), T('Orari in PDF sparsi su siti diversi. Sai come andare, non sai mai con certezza come tornare. E la sera si resta a piedi.', 'Timetables in PDFs scattered across different sites. You know how to get there, but never for sure how to get back. And at night you end up stranded.'));
      f.scrap(690, 1010, 430, 250, 3, [['ZERO PDF', `900 52px ${F.WIDE}`], [T('orari e linee in un’unica ricerca, senza account', 'timetables and lines in a single search, no account'), `700 37px ${F.HAND}`]]);
      f.stamp(660, 1235, -5, 'MOPASS', T('FASE PILOTA 2026', 'PILOT PHASE 2026'), '#1c7a3e', .85); f.duct(170, 1195, 290, -62);
    },
    R(f) {
      f.paper('#f4cfdb');
      phone(f, 'mopass', 400, 'mopass.app', 'https://mopass.app'); f.duct(400, 215, 260, -3, '', 2);
      f.note(NOTE_X, 330, 330, 300, 3, G, 'VibesRide', T('Passaggi in auto condivisi verso eventi e serate. Si dividono solo le spese.', 'Shared car rides to events and nights out. You only split the costs.'));
      f.sticker('s-mopass', 800, 660, 250, -8);
      f.scrap(NOTE_X, 960, 330, 300, -5, [[T('Posso tornare?', 'Can I get back?'), `italic 400 58px ${F.SERIF}`], [T('andata e ritorno, sempre', 'there and back, always'), `700 36px ${F.HAND}`]], '#eaf3ff');
      f.sticker('s-smile', 205, 1190, 200, -10);
      f.tag(520, 1250, 3, '#ffffff', 'mopass.app', T('apri la web app ↗', 'open the web app ↗'), visit('https://mopass.app'));
    },
  },
  {
    name: 'Tropical On Tour', color: '#7cc8f2', href: 'https://tropicalontour.com/', url: 'tropicalontour.com', kind: 'Latin urban show',
    L(f) {
      f.paper('#f0eee2', 'dots');
      f.swatch(230, 1180, 380, 330, -7, '#e5482d', '#1f3fae');
      f.put(640, 800, 560, 520, 3, (c) => {
        c.fillStyle = '#f7efd8'; c.fillRect(0, 0, 640, 800); const cols = ['#e5482d', '#f6a91b', '#147a55', '#1f3fae', '#f28cb0'];
        c.save(); c.beginPath(); c.rect(26, 26, 588, 748); c.clip(); for (let i = 0; i < 20; i++) { c.fillStyle = i % 2 ? '#f7efd8' : cols[(i / 2) % 5 | 0]; c.beginPath(); c.moveTo(320, 420); c.arc(320, 420, 900, (i * Math.PI) / 10, ((i + 1) * Math.PI) / 10); c.fill(); } c.restore();
        c.fillStyle = '#10241b'; c.textAlign = 'center'; c.font = `400 132px ${F.POSTER}`; c.fillText('TROPICAL', 320, 170); c.font = `400 92px ${F.POSTER}`; c.fillText('ON TOUR', 320, 755); f.tex(c, 640, 800, 't-crumple');
      }, { rough: .7 });
      f.sticker('s-tropical', 560, 545, 400, -8); f.sticker('s-palm', 195, 480, 540, -9); f.duct(575, 125, 250, -3);
      f.dymo(640, 1040, 'latin urban show', 3, '#147a55', 42);
      f.note(680, 1190, 440, 180, -2, O, T('Cos’è', 'What it is'), T('Uno show dal vivo, con il suo sito.', 'A live show, with its own website.'), 42);
    },
    R(f) {
      f.paper('#f6f4ee');
      phone(f, 'tropicalontour', 400, 'tropicalontour.com', 'https://tropicalontour.com/'); f.washi(240, 235, 200, 50, -32, '#59c98b', true); f.washi(560, 235, 200, 50, 34, '#59c98b', true);
      f.note(NOTE_X, 340, 330, 330, 3, Y, T('L’idea visiva', 'The visual idea'), T('Il sito deve sembrare la serata: buio, verde neon, foglie ovunque e il logo al centro del palco.', 'The site has to feel like the night: dark, neon green, leaves everywhere and the logo at centre stage.'));
      f.vinyl(NOTE_X, 700, 320, -6);
      f.scrap(NOTE_X, 930, 330, 220, -4, [['Travel & Events', `italic 400 52px ${F.SERIF}`], ['show, booking, tour', `700 36px ${F.HAND}`]]);
      f.sticker('s-tropical', 840, 1130, 200, 14);
      f.tag(520, 1250, 3, '#ffb84d', 'tropicalontour.com', T('apri il sito ↗', 'open the site ↗'), visit('https://tropicalontour.com/'));
    },
  },
  {
    name: 'Dottor Di Fonza', color: '#f2b632', href: 'https://dottordifonza.com', url: 'dottordifonza.com', kind: 'Fitness & longevity',
    L(f) {
      f.paper('#e3efe8', 'grid');
      f.text('DFD', 60, 250, `400 250px ${F.POSTER}`, '#16352b'); f.text('Studio', 400, 245, `italic 400 190px ${F.SERIF}`, '#2c8f6e');
      f.put(700, 250, 500, 440, -2, (c) => {
        c.fillStyle = '#fffaf2'; c.fillRect(0, 0, 700, 250); c.strokeStyle = 'rgba(226,90,80,.28)'; c.lineWidth = 1; c.beginPath(); for (let i = 0; i < 700; i += 14) { c.moveTo(i, 0); c.lineTo(i, 250); } for (let i = 0; i < 250; i += 14) { c.moveTo(0, i); c.lineTo(700, i); } c.stroke();
        c.strokeStyle = '#1d2233'; c.lineWidth = 4; c.lineJoin = 'round'; c.beginPath(); c.moveTo(0, 150); for (let i = 0; i < 4; i++) { const x = 30 + i * 170; for (const [dx, dy] of [[30, 150], [45, 132], [60, 150], [74, 162], [88, 38], [102, 200], [116, 150], [138, 126], [160, 150]]) c.lineTo(x + dx, dy); } c.stroke(); f.tex(c, 700, 250, 't-crumple');
      });
      f.paperclip(220, 330, 8, 1.1); f.washi(820, 340, 190, 48, 22, '#8fd8bf');
      f.note(290, 790, 430, 370, 3, Y, T('Il problema', 'The problem'), T('Portare online un servizio umano e scientifico senza farlo sembrare il solito sito di fitness.', 'Taking a human, science-based service online without making it look like the usual fitness site.'));
      f.scrap(700, 800, 440, 350, -4, [[T('Prima la fiducia', 'Trust first'), `italic 400 62px ${F.SERIF}`], [T('pacchetti chiari, recensioni reali, pubblicazioni scientifiche', 'clear packages, real reviews, scientific publications'), `700 38px ${F.HAND}`]]);
      f.ink(INK.arrow, 400, 1010, 1.2, '#2c8f6e', 7, 12);
      f.stamp(730, 1120, 6, T('PRENOTA', 'BOOK'), T('CONSULENZE INTEGRATE', 'INTEGRATED CONSULTATIONS'), '#c23a2b'); f.duct(220, 1130, 320, -8, T('allenamento', 'training')); f.duct(330, 1225, 300, 5, T('nutrizione', 'nutrition'), 2); f.dymo(700, 1255, 'longevity', -3, '#2c8f6e', 42);
    },
    R(f) {
      f.paper('#f7f5f0');
      phone(f, 'dottordifonza', 400, 'dottordifonza.com', 'https://dottordifonza.com'); f.duct(400, 215, 260, 4);
      f.note(NOTE_X, 340, 330, 330, -3, B, T('Cosa ho fatto', 'What I did'), T('Design, prenotazione consulenze, blog e contenuti. Dal primo schizzo al dominio live.', 'Design, consultation booking, blog and content. From the first sketch to the live domain.'));
      f.vinyl(NOTE_X, 700, 300, 8);
      f.scrap(NOTE_X, 940, 330, 250, 4, [['Fitness & Longevity', `italic 400 50px ${F.SERIF}`], [T('allenamento e nutrizione', 'training and nutrition'), `700 36px ${F.HAND}`]]);
      f.tag(520, 1250, -3, '#8fd8bf', 'dottordifonza.com', T('apri il sito ↗', 'open the site ↗'), visit('https://dottordifonza.com'));
    },
  },
  {
    name: 'Budokan Karate', color: '#ee3b2f', href: 'https://karatecampobasso.it/', url: 'karatecampobasso.it', kind: T('Gestionale e CMS', 'Management system & CMS'),
    L(f) {
      f.paper('#efe9dc');
      f.put(700, 700, 520, 430, -2, (c) => { c.fillStyle = '#f9f4e6'; c.fillRect(0, 0, 700, 700); c.fillStyle = '#d8321f'; c.beginPath(); c.arc(350, 340, 250, 0, 7); c.fill(); f.tex(c, 700, 700, 't-crumple'); c.fillStyle = '#17120f'; c.font = `900 78px ${F.WIDE}`; c.textAlign = 'center'; c.fillText('BUDOKAN', 350, 662); });
      f.duct(240, 120, 260, -36); f.sticker('s-karate', 520, 405, 490, 2); f.sticker('s-shield', 845, 190, 240, 10);
      f.note(290, 1000, 430, 390, -3, Y, T('Il problema', 'The problem'), T('Atleti, rinnovi, certificati medici e scadenze sparsi ovunque. Ore di lavoro manuale ogni settimana.', 'Athletes, renewals, medical certificates and deadlines scattered everywhere. Hours of manual work every week.'));
      f.scrap(710, 985, 420, 270, 4, [[T('1 pannello', '1 panel'), `900 50px ${F.WIDE}`, '#d8321f'], [T('per tutta la società sportiva', 'for the whole sports club'), `700 42px ${F.HAND}`]]);
      f.stamp(700, 1215, -4, T('VERIFICATO', 'VERIFIED'), T('CERTIFICATI E SCADENZE', 'CERTIFICATES AND DEADLINES'), '#2b4fb0');
    },
    R(f) {
      f.paper('#f3f3f1', 'grid');
      phone(f, 'budokan', 400, 'karatecampobasso.it', 'https://karatecampobasso.it/'); f.washi(400, 222, 220, 50, -3, '#ee3b2f', true);
      f.note(NOTE_X, 340, 330, 320, 4, O, T('Per il club', 'For the club'), T('News, gare, risultati e gallerie: il club pubblica da solo, in pochi secondi.', 'News, competitions, results and galleries: the club publishes by itself, in seconds.'));
      f.sticker('s-fist', NOTE_X, 800, 340, -5); f.sticker('s-shield', 200, 1200, 190, 8);
      f.tag(520, 1250, -2, '#ff8a5b', 'karatecampobasso.it', T('apri il sito ↗', 'open the site ↗'), visit('https://karatecampobasso.it/'));
    },
  },
];

const REELS = 3, WIDES = 2;
/** Le pagine video si moltiplicano da sole: 3 verticali + 2 orizzontali per ogni apertura. */
export function makeSections(media: ResolvedMedia[]): Section[] {
  const tall = media.map((m, i) => ({ m, i })).filter((v) => v.m.tall), wide = media.map((m, i) => ({ m, i })).filter((v) => !v.m.tall);
  const n = Math.max(1, Math.ceil(tall.length / REELS), Math.ceil(wide.length / WIDES)), out: Section[] = [];
  const empty = (f: Face, x: number, y: number, w: number, h: number, rot: number) => f.put(w, h, x, y, rot, (c) => {
    c.fillStyle = '#fbfaf5'; c.fillRect(0, 0, w, h); f.tex(c, w, h, 't-paper'); c.fillStyle = '#e4e2da'; c.fillRect(20, 20, w - 40, h - 100); c.strokeStyle = 'rgba(40,45,60,.35)'; c.lineWidth = 3; c.setLineDash([12, 10]); c.strokeRect(34, 34, w - 68, h - 128); c.setLineDash([]);
    c.fillStyle = 'rgba(40,45,60,.5)'; c.textAlign = 'center'; c.font = `700 40px ${F.HAND}`; c.fillText(T('in montaggio', 'being edited'), w / 2, (h - 60) / 2); c.fillText(T('presto qui', 'coming soon'), w / 2, h - 32);
  }, { rough: .6 });
  const play = (f: Face, x: number, y: number, r: number, col: string) => f.put(r * 2, r * 2, x, y, 0, (c) => { c.fillStyle = col; c.beginPath(); c.arc(r, r, r, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(r * .74, r * .52); c.lineTo(r * 1.52, r); c.lineTo(r * .74, r * 1.48); c.closePath(); c.fill(); }, { rough: .25, lift: .7 });
  const col = (m: ResolvedMedia) => (m.kind === 'youtube' ? '#e62117' : m.kind === 'instagram' ? '#d62f7f' : '#15171d');
  for (let s = 0; s < n; s++) out.push({
    name: n > 1 ? `${T('Video e reel', 'Videos & reels')} ${s + 1}` : T('Video e reel', 'Videos & reels'), color: '#b79cf2', kind: T('Quello che giro e monto', 'What I shoot and edit'),
    L(f) {
      f.paper('#ece6f7', 'dots');
      f.text('Reel', 60, 190, `900 130px ${F.WIDE}`, '#20163d'); f.text(T('girati, montati, pubblicati', 'shot, edited, published'), 470, 170, `700 46px ${F.HAND}`, '#5a4a86', { rot: -4 });
      const pos: [number, number, number][] = [[275, 500, -4], [700, 535, 3], [470, 1058, -2]], w = 330, h = 450;
      pos.forEach(([x, y, r], j) => {
        const v = tall[s * REELS + j], hh = j === 2 ? 380 : h;
        if (!v) { empty(f, x, y, w + 40, hh + 80, r); return; }
        f.print(`m-${v.i}`, x, y, w, hh, r, { pol: v.m.title }); play(f, x + w / 2 - 50, y + hh / 2 - 100, 46, col(v.m)); f.hit(x, y, w + 52, hh + 110, r, { type: 'media', i: v.i }, `${T('Guarda', 'Watch')} ${v.m.title}`);
      });
      f.washi(275, 232, 190, 48, 5, '#ff9fc4', true); f.washi(700, 268, 190, 48, -6, '#8fd8bf'); f.sticker('s-smile', 840, 1150, 190, 12); f.duct(150, 1180, 240, -50, '', 2);
    },
    R(f) {
      f.paper('#f5f3ee');
      const pos: [number, number, number][] = [[555, 345, 2], [545, 880, -2.5]], w = 690, h = 388;
      pos.forEach(([x, y, r], j) => {
        const v = wide[s * WIDES + j]; if (!v) { empty(f, x, y, w + 40, h + 80, r); return; }
        f.print(`m-${v.i}`, x, y, w, h, r, { pol: v.m.title }); play(f, x + w / 2 - 70, y + h / 2 - 108, 58, col(v.m)); f.hit(x, y, w + 52, h + 110, r, { type: 'media', i: v.i }, `${T('Guarda', 'Watch')} ${v.m.title}`);
      });
      f.duct(560, 110, 270, -3); f.washi(250, 660, 200, 50, -30, '#b79cf2', true);
      f.film(590, 1220, -3, ['frame0', 'frame1', 'frame2', 'frame3', 'frame4'], 140); f.sticker('s-shades', 200, 1215, 170, -8);
    },
  });
  return [...PROJECTS, ...out];
}

const NAMES = (s: Section[]) => s.map((x) => x.name);

export interface Leaf { front: (k: number) => Face; back: (k: number) => Face }
export function makeLeaves(imgs: Imgs, sections: Section[]) {
  const face = (k: number, back: boolean, draw: (f: Face) => void, bleed = true) => { const f = new Face(k, back, imgs, bleed); draw(f); return f; };
  const cover: Leaf = {
    front: (k) => face(k, false, (f) => {
      f.sticker('s-danilo', 705, 1000, 500, 5); f.sticker('s-shades', 330, 1150, 210, -10); f.sticker('s-cbe', 340, 905, 200, 12); f.dymo(330, 1268, T('progetti + video', 'projects + videos'), -2, '#b3261e', 36);
      f.put(520, 118, 420, 690, -3, (c) => { c.fillStyle = '#eee3c4'; c.beginPath(); c.moveTo(6, 0); c.lineTo(514, 3); c.lineTo(520, 60); c.lineTo(512, 118); c.lineTo(3, 114); c.lineTo(0, 50); c.closePath(); c.fill(); c.save(); c.clip(); f.tex(c, 520, 118, 't-crumple'); c.restore(); c.fillStyle = '#1b2033'; c.font = `700 30px ${F.HAND}`; pen(c, T('questo raccoglitore è di', 'this binder belongs to'), 34, 42); c.font = `700 50px ${F.HAND}`; c.fillText('Danilo Mastropaolo', 34, 92); }, { rough: .85 });
    }, false),
    back: (k) => face(k, true, (f) => {
      f.paper('#cfd3da', 'plain', false);
      f.put(560, 780, 470, 560, -3, (c) => {
        c.fillStyle = '#fbfaf6'; c.beginPath(); c.roundRect(0, 0, 560, 780, 22); c.fill(); f.tex(c, 560, 780, 't-paper'); c.fillStyle = '#c9ccd3'; c.beginPath(); c.roundRect(225, 24, 110, 24, 12); c.fill();
        c.fillStyle = '#101218'; c.font = `900 54px ${F.WIDE}`; c.fillText('THE', 40, 130); c.fillText('FOUNDER', 40, 190); c.font = `500 20px ${F.MONO}`; c.fillText('FULL-STACK DEVELOPER', 42, 226);
        const av = imgs['s-avatar'] as HTMLImageElement; c.fillStyle = '#dfe6f2'; c.fillRect(40, 256, 250, 300); const k = Math.min(250 / av.width, 300 / av.height) * 1.04; c.drawImage(av, 165 - (av.width * k) / 2, 556 - av.height * k, av.width * k, av.height * k);
        c.fillStyle = '#1b2350'; c.font = `700 52px ${F.HAND}`; c.fillText('Danilo', 310, 330); c.fillText('Mastropaolo', 300, 384); c.font = `700 36px ${F.HAND}`; c.fillText('Campobasso', 310, 440); c.fillText('VibesOut', 310, 486);
        c.font = `400 110px ${F.SIGN}`; c.fillText('Danilo M.', 60, 690); c.fillStyle = '#101218'; c.fillRect(40, 712, 480, 3);
      }, { rough: .3 });
      f.duct(470, 150, 300, 3); f.sticker('s-badge', 770, 1010, 520, 6, { rough: .4 }); f.stamp(250, 1070, -8, 'D/M. LAB', 'MADE IN MOLISE');
      f.note(270, 1215, 380, 190, 3, Y, T('Nota', 'Note'), T('Sfoglia pure. Ogni foto e cartellino si apre.', 'Flip through. Every photo and tag opens.'), 40);
    }),
  };
  const leaves: Leaf[] = [cover];
  const index = (f: Face) => {
    f.paper('#f6f3ea', 'lines');
    f.swatch(820, 1200, 300, 330, 8, '#1f3fae', '#e5482d');
    f.text('Danilo’s', 130, 190, `italic 400 170px ${F.SERIF}`, '#161a2c'); f.text('Notebook', 190, 330, `italic 400 170px ${F.SERIF}`, '#161a2c'); f.ink(INK.under, 200, 355, 2, '#ff6b4a', 11);
    const names = NAMES(sections), st = Math.min(106, 640 / names.length);
    names.forEach((n, i) => {
      const y = 500 + i * st, s = sections[i]; f.put(54, 54, 160, y - 18, i % 2 ? 4 : -4, (c) => { c.fillStyle = s.color; c.beginPath(); c.roundRect(0, 0, 54, 54, 8); c.fill(); c.fillStyle = '#14161f'; c.font = `700 28px ${F.MONO}`; c.textAlign = 'center'; c.fillText(String(i + 1), 27, 37); }, { rough: .5, lift: .3 });
      f.text(n, 215, y, `700 62px ${F.HAND}`); f.text(s.kind, 218, y + 32, `500 23px ${F.MONO}`, '#7a7c88'); f.hit(480, y - 12, 720, st - 4, 0, { type: 'goto', section: i }, `${T('Vai a', 'Go to')} ${n}`);
    });
    f.sticker('s-smile', 830, 650, 300, 6); f.paperclip(900, 70, 5, 1.2);
  };
  sections.forEach((s, i) => {
    const prev = i === 0 ? index : sections[i - 1].R;
    leaves.push({ front: (k) => face(k, false, (f) => { f.tab(i + 1, s.color); prev(f); }), back: (k) => face(k, true, (f) => { f.tab(i + 1, s.color); s.L(f); }) });
  });
  leaves.push({
    front: (k) => face(k, false, sections[sections.length - 1].R),
    back: (k) => face(k, true, (f) => {
      f.paper('#dfe9d2', 'grid'); f.text(T('La prossima', 'Is the next'), 70, 220, `italic 400 140px ${F.SERIF}`, '#1c2a17'); f.text(T('pagina è tua?', 'page yours?'), 70, 355, `italic 400 140px ${F.SERIF}`, '#1c2a17'); f.ink(INK.under, 80, 385, 2.4, '#ff6b4a', 11);
      f.sticker('s-avatar', 330, 810, 560, -4); f.duct(330, 470, 240, 4); f.sticker('s-walk', 760, 830, 720, 3); f.washi(760, 1250, 230, 50, -4, '#c6f24e', true);
    }),
  });
  const last = (k: number) => face(k, false, (f) => {
    f.paper('#f4f1e9', 'plain', false); f.vinyl(720, 190, 360, -7);
    f.note(500, 520, 600, 420, -2, Y, T('Da fare', 'To do'), T('Hai un’idea, un gestionale da rifare o un video da girare? Raccontamela, ne riempiamo una pagina insieme.', 'Got an idea, a management system to rebuild or a video to shoot? Tell me about it, we’ll fill a page together.'), 58);
    f.stamp(330, 880, -6, 'D/M. LAB', 'MADE IN MOLISE', '#2b4fb0', 1.15); f.sticker('s-smile', 750, 900, 260, 10);
    f.tag(500, 1140, 2, '#ff8a6b', T('Parliamone', 'Let’s talk'), T('scrivimi da qui ↗', 'write to me here ↗'), { type: 'contact' });
  });
  return { leaves, last };
}
export { PW, PH };
