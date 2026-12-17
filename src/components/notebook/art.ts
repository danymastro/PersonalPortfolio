/**
 * Collage su canvas: ogni faccia di pagina è una coppia di texture,
 *   color = quello che si vede (alpha = sagoma, così i ritagli sporgono dal foglio)
 *   orm   = R rilievo, G ruvidità, B metallo
 * Coordinate in "unità carta": foglio 1000×1333, origine in alto a sinistra.
 */
export const PW = 1000, PH = 1333, MR = 130, MT = 110, MB = 150;
export const TW = PW + MR, TH = MT + PH + MB;
export const HOLES = [0.145, 0.245, 0.345, 0.65, 0.75, 0.85];
export const HOLE_X = 62;

type C = CanvasRenderingContext2D;
export type Action = { type: 'link'; href: string } | { type: 'media'; i: number } | { type: 'goto'; section: number } | { type: 'contact' };
export interface Hit { x: number; y: number; w: number; h: number; rot: number; action: Action; label: string }
export type Imgs = Record<string, HTMLImageElement | HTMLCanvasElement>;

const SANS = '"Bricolage Grotesque", sans-serif', HAND = 'Gaegu, "Comic Sans MS", cursive', SERIF = '"Instrument Serif", serif',
  MONO = 'ui-monospace, Menlo, Consolas, monospace', WIDE = 'Unbounded, sans-serif', POSTER = 'Anton, sans-serif', SIGN = '"Mrs Saint Delafield", cursive';
export const F = { SANS, HAND, SERIF, MONO, WIDE, POSTER, SIGN };

/** casuale ma stabile: stesso collage a ogni caricamento */
export const seeded = (s: number) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;

const mk = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

export function wrap(c: C, text: string, max: number) {
  const out: string[] = []; let line = '';
  for (const w of text.split(' ')) {
    const t = line ? `${line} ${w}` : w;
    if (c.measureText(t).width > max && line) { out.push(line); line = w; } else line = t;
  }
  if (line) out.push(line); return out;
}

/** Scrive in Gaegu, che non ha lettere accentate: lettera base + accento tracciato a penna. */
export function pen(c: C, t: string, x: number, y: number) {
  if (c.font.includes('Gaegu')) t = t.replace(/’/g, "'");
  const d = t.normalize('NFD'), plain = d.replace(/[\u0300\u0301]/g, ''); if (plain === d || !c.font.includes('Gaegu')) { c.fillText(t, x, y); return; } c.fillText(plain, x, y);
  const s = parseFloat(c.font.match(/([\d.]+)px/)![1]), w = c.measureText(plain).width, x0 = c.textAlign === 'center' ? x - w / 2 : c.textAlign === 'right' ? x - w : x, dy = c.textBaseline === 'middle' ? s * .3 : 0; let seen = '';
  c.save(); c.strokeStyle = c.fillStyle; c.lineWidth = s * .075; c.lineCap = 'round';
  for (const ch of d) { if (ch === '\u0300' || ch === '\u0301') { const l = seen.slice(-1), up = l === l.toUpperCase() ? .84 : .62, a = x0 + c.measureText(seen.slice(0, -1)).width, m = a + c.measureText(l).width * .47, g = ch === '\u0300' ? 1 : -1; c.beginPath(); c.moveTo(m - s * .09 * g, y + dy - s * (up + .1)); c.lineTo(m + s * .05 * g, y + dy - s * up); c.stroke(); } else seen += ch; }
  c.restore();
}

interface Mat { rough?: number; metal?: number; shadow?: number; lift?: number; blend?: GlobalCompositeOperation; alpha?: number }

export class Face {
  color: HTMLCanvasElement; orm: HTMLCanvasElement; c: C; o: C; hits: Hit[] = [];
  private level = 96;
  /** Le pagine si registrano come lista di operazioni: chi disegna le esegue una alla volta, senza bloccare lo scroll. */
  ops: (() => void)[] = [];
  constructor(public k: number, public back: boolean, public imgs: Imgs, public bleed = true) {
    this.color = mk((bleed ? TW : PW) * k, (bleed ? TH : PH) * k);
    this.orm = mk(this.color.width / 2, this.color.height / 2);
    this.c = this.color.getContext('2d')!; this.o = this.orm.getContext('2d')!;
    const ox = bleed && back ? MR : 0, oy = bleed ? MT : 0;
    this.c.setTransform(k, 0, 0, k, ox * k, oy * k);
    this.o.setTransform(k / 2, 0, 0, k / 2, (ox * k) / 2, (oy * k) / 2);
    this.o.fillStyle = 'rgb(96,232,0)'; this.o.fillRect(-MR, -MT, TW + MR, TH);
    this.c.imageSmoothingQuality = 'high';
  }

  /** linguetta colorata che sporge dal lato esterno */
  tab(n: number, color: string) {
    const y = 120 + (n - 1) * 158, h = 128;
    this.put(150, h, this.back ? -35 : 1035, y + h / 2, 0, (c) => {
      c.fillStyle = color; c.beginPath(); c.roundRect(0, 0, 150, h, 16); c.fill();
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,.28)'); g.addColorStop(.2, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.12)');
      c.fillStyle = g; c.beginPath(); c.roundRect(0, 0, 150, h, 16); c.fill();
      c.save(); c.translate(this.back ? 42 : 108, h / 2); c.rotate(this.back ? -Math.PI / 2 : Math.PI / 2);
      c.fillStyle = 'rgba(0,0,0,.78)'; c.font = `700 34px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n).padStart(2, '0'), 0, 0); c.restore();
    }, { rough: .34, shadow: 0 });
  }

  paper(tint: string, pattern: 'grid' | 'dots' | 'lines' | 'plain' | 'blueprint' = 'plain', holes = true) { this.ops.push(() => this.drawPaper(tint, pattern, holes)); }
  private drawPaper(tint: string, pattern: string, holes: boolean) {
    const { c } = this; c.save();
    c.beginPath(); c.roundRect(0, 0, PW, PH, this.back ? [12, 0, 0, 12] : [0, 12, 12, 0]); c.clip();
    c.fillStyle = tint; c.fillRect(0, 0, PW, PH);
    const ln = (step: number, st: string, w = 1.2, vert = true) => {
      c.strokeStyle = st; c.lineWidth = w; c.beginPath();
      for (let y = step; y < PH; y += step) { c.moveTo(0, y); c.lineTo(PW, y); }
      if (vert) for (let x = step; x < PW; x += step) { c.moveTo(x, 0); c.lineTo(x, PH); } c.stroke();
    };
    if (pattern === 'grid') { ln(25, 'rgba(60,95,160,.075)', 1); ln(125, 'rgba(60,95,160,.13)'); }
    if (pattern === 'lines') ln(52, 'rgba(60,95,160,.16)', 1.4, false);
    if (pattern === 'blueprint') { ln(25, 'rgba(255,255,255,.28)', 1); ln(125, 'rgba(255,255,255,.5)'); }
    if (pattern === 'dots') { c.fillStyle = 'rgba(40,50,80,.2)'; for (let y = 40; y < PH; y += 40) for (let x = 40; x < PW; x += 40) c.fillRect(x - 1.6, y - 1.6, 3.2, 3.2); }
    c.globalCompositeOperation = 'multiply';
    c.fillStyle = c.createPattern(this.imgs['t-paper'] as HTMLImageElement, 'repeat')!; c.fillRect(0, 0, PW, PH);
    // ombra nella piega e bordi vissuti
    const sx = this.back ? PW : 0, g = c.createLinearGradient(sx, 0, this.back ? PW - 170 : 170, 0);
    g.addColorStop(0, 'rgba(70,72,85,.42)'); g.addColorStop(.35, 'rgba(90,92,105,.14)'); g.addColorStop(1, 'rgba(90,92,105,0)');
    c.fillStyle = g; c.fillRect(0, 0, PW, PH);
    c.strokeStyle = 'rgba(120,105,80,.22)'; c.lineWidth = 5; c.beginPath(); c.roundRect(0, 0, PW, PH, this.back ? [12, 0, 0, 12] : [0, 12, 12, 0]); c.stroke();
    c.restore();
    if (holes) for (const h of HOLES) {
      const x = this.back ? PW - HOLE_X : HOLE_X, y = h * PH;
      c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.arc(x, y, 20, 0, 7); c.fill();
      c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.beginPath(); c.arc(x, y + 1, 17, 0, 7); c.fill(); c.globalCompositeOperation = 'source-over';
    }
  }

  /** Incolla un pezzo: lo disegna a parte, poi ombra di contatto + ombra morbida + rilievo. (x,y) = centro. */
  put(w: number, h: number, x: number, y: number, rot: number, draw: (c: C) => void, m: Mat = {}) { this.ops.push(() => this.drawPut(w, h, x, y, rot, draw, m)); }
  private drawPut(w: number, h: number, x: number, y: number, rot: number, draw: (c: C) => void, m: Mat) {
    const pad = 12, k = this.k, s = mk((w + pad * 2) * k, (h + pad * 2) * k), sc = s.getContext('2d')!;
    sc.setTransform(k, 0, 0, k, pad * k, pad * k); sc.imageSmoothingQuality = 'high'; draw(sc);
    const a = (rot * Math.PI) / 180, W = w + pad * 2, H = h + pad * 2, { c, o } = this;
    const stamp = (t: C, src: CanvasImageSource, dx = 0) => { t.save(); t.translate(x + dx, y); t.rotate(a); t.drawImage(src, -W / 2, -H / 2, W, H); t.restore(); };
    const sh = m.shadow ?? 1, lift = m.lift ?? 1;
    if (sh > 0) {
      c.save(); c.globalCompositeOperation = 'source-atop'; const far = 4000;
      // su mobile una sola passata: la sfocatura è la parte più cara
      for (const [b, ox, oy, al] of k < 1 ? [[11 * lift, 4 * lift, 7 * lift, .46]] : [[4, 1.5, 2.5, .42], [20 * lift, 7 * lift, 12 * lift, .34]]) {
        c.shadowColor = `rgba(22,20,34,${al * sh})`; c.shadowBlur = b * k; c.shadowOffsetX = (far + ox) * k; c.shadowOffsetY = oy * k; stamp(c, s, -far);
      }
      c.restore();
    }
    c.save(); c.globalCompositeOperation = m.blend ?? 'source-over'; c.globalAlpha = m.alpha ?? 1; stamp(c, s); c.restore();
    if (m.blend) return;
    this.level = Math.min(230, this.level + 7);
    sc.setTransform(1, 0, 0, 1, 0, 0); sc.globalCompositeOperation = 'source-in';
    sc.fillStyle = `rgb(${this.level},${Math.round((m.rough ?? .85) * 255)},${Math.round((m.metal ?? 0) * 255)})`; sc.fillRect(0, 0, s.width, s.height);
    stamp(o, s);
  }

  hit(x: number, y: number, w: number, h: number, rot: number, action: Action, label: string) { this.hits.push({ x, y, w, h, rot, action, label }); }
  find(x: number, y: number) {
    for (let i = this.hits.length - 1; i >= 0; i--) {
      const h = this.hits[i], a = (-h.rot * Math.PI) / 180, dx = x - h.x, dy = y - h.y;
      if (Math.abs(dx * Math.cos(a) - dy * Math.sin(a)) < h.w / 2 && Math.abs(dx * Math.sin(a) + dy * Math.cos(a)) < h.h / 2) return h;
    }
    return null;
  }

  // ───────────── pezzi ─────────────
  sticker(name: string, x: number, y: number, h: number, rot = 0, m: Mat = {}) {
    const i = this.imgs[name] as HTMLImageElement; if (!i) return; const w = (i.width / i.height) * h;
    this.put(w, h, x, y, rot, (c) => {
      c.drawImage(i, 0, 0, w, h);
      c.globalCompositeOperation = 'source-atop'; const g = c.createLinearGradient(0, 0, w, h); // velo lucido da vinile
      g.addColorStop(.1, 'rgba(255,255,255,.16)'); g.addColorStop(.35, 'rgba(255,255,255,0)'); g.addColorStop(.8, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.1)');
      c.fillStyle = g; c.fillRect(0, 0, w, h);
    }, { rough: .3, lift: .6, ...m });
  }

  /** Foto stampata. `pol` = bordo polaroid con didascalia a mano. */
  print(img: string, x: number, y: number, w: number, h: number, rot: number, o: { pol?: string; focus?: [number, number]; bw?: boolean; b?: number } = {}) {
    const i = this.imgs[img] as HTMLImageElement, b = o.b ?? (o.pol ? 26 : 14), foot = o.pol ? 84 : b, W = w + b * 2, H = h + b + foot;
    this.put(W, H, x, y, rot, (c) => {
      c.fillStyle = '#fbfaf5'; c.beginPath(); c.roundRect(0, 0, W, H, 5); c.fill(); this.tex(c, W, H, 't-paper');
      c.save(); c.beginPath(); c.rect(b, b, w, h); c.clip();
      if (i) { if (o.bw) c.filter = 'grayscale(1) contrast(1.15)'; cover(c, i, b, b, w, h, o.focus); c.filter = 'none'; } else { c.fillStyle = '#cfd3d8'; c.fillRect(b, b, w, h); }
      const g = c.createLinearGradient(b, b, b + w, b + h); g.addColorStop(0, 'rgba(255,255,255,.2)'); g.addColorStop(.32, 'rgba(255,255,255,.03)'); g.addColorStop(.33, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.fillRect(b, b, w, h); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; c.strokeRect(b, b, w, h); c.restore();
      if (o.pol) { c.fillStyle = '#2a2f3d'; fit(c, o.pol, W - 40, 46, (s) => `700 ${s}px ${HAND}`); c.textAlign = 'center'; c.textBaseline = 'middle'; pen(c, o.pol, W / 2, b + h + foot / 2); }
    }, { rough: .26, lift: 1.1 });
  }

  tex(c: C, w: number, h: number, t: string) { c.save(); c.globalCompositeOperation = 'multiply'; const i = this.imgs[t] as HTMLImageElement; c.beginPath(); c.rect(0, 0, w, h); c.clip(); if (t === 't-crumple') cover(c, i, 0, 0, w, h); else { c.fillStyle = c.createPattern(i, 'repeat')!; c.fillRect(0, 0, w, h); } c.restore(); }

  duct(x: number, y: number, w: number, rot: number, label = '', n = 1) {
    const i = this.imgs[`m-duct${n}`] as HTMLImageElement, h = (i.height / i.width) * w;
    this.put(w, h, x, y, rot, (c) => { c.drawImage(i, 0, 0, w, h); if (label) { c.fillStyle = 'rgba(20,20,24,.85)'; c.font = `700 ${h * .34}px ${HAND}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, w / 2, h / 2); } }, { rough: .4, metal: .45, lift: .35 });
  }

  /** nastro di carta semitrasparente */
  washi(x: number, y: number, w: number, h: number, rot: number, color: string, stripes = false) {
    this.put(w, h, x, y, rot, (c) => {
      c.beginPath(); const z = h / 8; c.moveTo(0, 0); c.lineTo(w, 0);
      for (let i = 0; i < 8; i++) { c.lineTo(w - (i % 2 ? 0 : 7), (i + 1) * z); } c.lineTo(0, h); for (let i = 8; i > 0; i--) c.lineTo(i % 2 ? 7 : 0, (i - 1) * z); c.closePath();
      c.globalAlpha = .82; c.fillStyle = color; c.fill(); c.clip();
      if (stripes) { c.globalAlpha = .4; c.strokeStyle = '#fff'; c.lineWidth = 9; for (let i = -h; i < w; i += 26) { c.beginPath(); c.moveTo(i, h); c.lineTo(i + h, 0); c.stroke(); } }
      c.globalAlpha = .22; c.fillStyle = '#fff'; c.fillRect(0, 0, w, h * .18);
    }, { rough: .7, lift: .25, shadow: .6 });
  }

  /** post-it scritto a mano; il testo si adatta allo spazio */
  note(x: number, y: number, w: number, h: number, rot: number, color: string, title: string, text: string, max = 46) {
    this.put(w, h, x, y, rot, (c) => {
      c.fillStyle = color; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, 0); c.lineTo(w, h - 26); c.quadraticCurveTo(w - 4, h - 4, w - 34, h); c.lineTo(0, h); c.closePath(); c.fill(); c.clip();
      this.tex(c, w, h, 't-crumple');
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(0,0,0,.09)'); g.addColorStop(.16, 'rgba(0,0,0,0)'); g.addColorStop(.85, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.35)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.textBaseline = 'alphabetic'; c.fillStyle = 'rgba(30,28,40,.62)'; c.font = `700 25px ${MONO}`; c.fillText(title.toUpperCase(), 26, 46);
      let s = max, L: string[]; do { c.font = `700 ${s}px ${HAND}`; L = wrap(c, text, w - 50); s--; } while (L.length * s * .98 > h - 80 && s > 22);
      c.fillStyle = '#1d2233'; L.forEach((l, i) => pen(c, l, 26, 46 + (s + 1) * (i + 1) * .96));
    }, { rough: .92, lift: 1.25 });
  }

  /** foglietto strappato con testo serif */
  scrap(x: number, y: number, w: number, h: number, rot: number, lines: [string, string, string?][], bg = '#f6f1e2') {
    const r = seeded(Math.round(x * 7 + y * 3 + 11));
    this.put(w, h, x, y, rot, (c) => {
      tornPath(c, w, h, r); c.fillStyle = '#fffdf6'; c.fill(); c.save(); c.translate(3, 3); c.scale((w - 6) / w, (h - 6) / h); tornPath(c, w, h, r); c.fillStyle = bg; c.fill(); c.clip(); this.tex(c, w, h, 't-crumple'); c.restore();
      let y0 = 0; for (const [t, font, col] of lines) { c.font = font; const sz = parseFloat(font.match(/([\d.]+)px/)![1]); c.fillStyle = col ?? '#20243a'; for (const l of wrap(c, t, w - 64)) { y0 += sz * 1.08; pen(c, l, 32, y0 + 22); } y0 += sz * .22; }
    }, { rough: .9 });
  }

  receipt(x: number, y: number, w: number, rot: number, head: string, rows: [string, string][], foot: string) {
    const h = 150 + rows.length * 38 + 150;
    this.put(w, h, x, y, rot, (c) => {
      c.beginPath(); c.moveTo(0, 0); c.lineTo(w, 0); c.lineTo(w, h - 10); for (let i = w; i > 0; i -= 14) { c.lineTo(i - 7, h); c.lineTo(i - 14, h - 10); } c.closePath(); c.fillStyle = '#f4f1e8'; c.fill(); c.clip(); this.tex(c, w, h, 't-crumple');
      c.fillStyle = '#26262b'; c.textAlign = 'center'; c.font = `700 29px ${MONO}`; c.fillText(head, w / 2, 52); c.font = `400 19px ${MONO}`; c.fillText('– – – – – – – – – – – –', w / 2, 88);
      rows.forEach(([a, b], i) => { const yy = 128 + i * 38; c.textAlign = 'left'; c.font = `500 23px ${MONO}`; c.fillText(a, 24, yy); c.textAlign = 'right'; c.fillText(b, w - 24, yy); });
      const by = 128 + rows.length * 38; c.textAlign = 'center'; c.font = `italic 400 30px ${SERIF}`; c.fillText(foot, w / 2, by + 18); barcode(c, 30, by + 40, w - 60, 72, w);
    }, { rough: .8, lift: .9 });
  }

  stamp(x: number, y: number, rot: number, a: string, b: string, color = '#2b4fb0', s = 1) {
    const w = 330 * s, h = 128 * s, r = seeded(Math.round(x + y));
    this.put(w, h, x, y, rot, (c) => {
      c.strokeStyle = c.fillStyle = color; c.lineWidth = 6 * s; c.strokeRect(5, 5, w - 10, h - 10); c.lineWidth = 2 * s; c.strokeRect(14 * s, 14 * s, w - 28 * s, h - 28 * s);
      c.textAlign = 'center'; fit(c, a, w - 56 * s, 50 * s, (z) => `700 ${z}px ${MONO}`); c.fillText(a, w / 2, h * .54); c.font = `500 ${17 * s}px ${MONO}`; c.fillText(b, w / 2, h * .77);
      c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 420; i++) { c.globalAlpha = r() * .75; c.beginPath(); c.arc(r() * w, r() * h, r() * 2.6 * s, 0, 7); c.fill(); }
    }, { shadow: 0, blend: 'multiply', alpha: .88 });
  }

  /** etichetta in rilievo da etichettatrice */
  dymo(x: number, y: number, text: string, rot: number, color = '#17181c', s = 34) {
    const m = this.c; m.save(); m.font = `700 ${s}px ${MONO}`; const tx = text.toUpperCase(), ls = s * .14, w = m.measureText(tx).width + tx.length * ls + s * 1.2; m.restore(); const h = s * 1.62;
    this.put(w, h, x, y, rot, (c) => {
      c.fillStyle = color; c.beginPath(); c.roundRect(0, 0, w, h, 4); c.fill(); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,.34)'); g.addColorStop(.14, 'rgba(255,255,255,.04)'); g.addColorStop(.86, 'rgba(0,0,0,.05)'); g.addColorStop(1, 'rgba(0,0,0,.4)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.font = `700 ${s}px ${MONO}`; c.textBaseline = 'middle'; c.fillStyle = '#f4f4f0'; c.shadowColor = 'rgba(255,255,255,.65)'; c.shadowBlur = 3; let cx = s * .65; for (const ch of tx) { c.fillText(ch, cx, h / 2 + 2); cx += c.measureText(ch).width + ls; }
    }, { rough: .28, lift: .5 }); return w;
  }

  /** cartellino con occhiello: è il link al sito */
  tag(x: number, y: number, rot: number, color: string, title: string, sub: string, action: Action) {
    const w = 400, h = 190;
    this.put(w, h, x, y, rot, (c) => {
      c.beginPath(); c.moveTo(44, 0); c.lineTo(w - 10, 0); c.quadraticCurveTo(w, 0, w, 10); c.lineTo(w, h - 10); c.quadraticCurveTo(w, h, w - 10, h); c.lineTo(44, h); c.lineTo(0, h - 48); c.lineTo(0, 48); c.closePath(); c.fillStyle = color; c.fill(); c.save(); c.clip(); this.tex(c, w, h, 't-crumple'); c.restore();
      c.fillStyle = '#b9bcc4'; c.beginPath(); c.arc(42, h / 2, 18, 0, 7); c.fill(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(42, h / 2, 10, 0, 7); c.fill(); c.globalCompositeOperation = 'source-over';
      c.fillStyle = '#12151f'; fit(c, title, w - 110, 54, (z) => `800 ${z}px ${SANS}`); c.fillText(title, 78, 74); c.font = `500 25px ${MONO}`; c.fillText(sub, 78, 112); barcode(c, 78, 130, w - 120, 36, x);
    }, { rough: .78, lift: 1.3 });
    this.hit(x, y, w, h, rot, action, `${title} ${sub}`);
  }

  /** schermata mobile in una cornice da telefono: è un link al sito */
  phone(img: string, x: number, y: number, h: number, rot: number, action: Action, label: string) {
    const w = h * 0.476, i = this.imgs[img] as HTMLImageElement, r = w * 0.15, b = w * 0.032;
    this.put(w, h, x, y, rot, (c) => {
      const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#3a3c44'); g.addColorStop(.5, '#121216'); g.addColorStop(1, '#2a2c33');
      c.fillStyle = g; c.beginPath(); c.roundRect(0, 0, w, h, r); c.fill();
      c.save(); c.beginPath(); c.roundRect(b, b, w - 2 * b, h - 2 * b, r - b); c.clip(); if (i) cover(c, i, b, b, w - 2 * b, h - 2 * b, [.5, 0]); else { c.fillStyle = '#ddd'; c.fillRect(0, 0, w, h); }
      const gl = c.createLinearGradient(b, b, w, h * .6); gl.addColorStop(0, 'rgba(255,255,255,.2)'); gl.addColorStop(.3, 'rgba(255,255,255,.04)'); gl.addColorStop(.31, 'rgba(255,255,255,0)'); c.fillStyle = gl; c.fillRect(0, 0, w, h); c.restore();
      c.fillStyle = '#050506'; c.beginPath(); c.roundRect(w * .35, b + h * .011, w * .3, h * .022, h * .011); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 2.5; c.beginPath(); c.roundRect(1.5, 1.5, w - 3, h - 3, r); c.stroke();
    }, { rough: .3, lift: 1.25 });
    this.hit(x, y, w, h, rot, action, label);
  }

  swatch(x: number, y: number, w: number, h: number, rot: number, a: string, b: string) {
    const r = seeded(Math.round(x + w)), q = 17;
    this.put(w, h, x, y, rot, (c) => {
      for (let j = 0; j * q < h; j++) for (let i = 0; i * q < w; i++) { c.fillStyle = (i + j) % 2 ? a : b; c.fillRect(i * q, j * q, q + .5, q + .5); }
      c.globalAlpha = .16; for (let i = 0; i < w; i += 3) { c.fillStyle = i % 2 ? '#000' : '#fff'; c.fillRect(i, 0, 1.3, h); } for (let j = 0; j < h; j += 3) { c.fillStyle = j % 2 ? '#fff' : '#000'; c.fillRect(0, j, w, 1.2); }
      c.globalAlpha = 1; c.lineWidth = 1.6; for (let i = 0; i < 150; i++) { const s = r() * 4 | 0, t = r(), l = 4 + r() * 8; c.strokeStyle = r() > .5 ? a : b; c.beginPath(); if (s < 2) { c.moveTo(t * w, s ? h : 0); c.lineTo(t * w + r() * 6 - 3, s ? h + l : -l); } else { c.moveTo(s > 2 ? w : 0, t * h); c.lineTo(s > 2 ? w + l : -l, t * h + r() * 6 - 3); } c.stroke(); }
    }, { rough: 1 });
  }

  paperclip(x: number, y: number, rot: number, s = 1) {
    this.put(44 * s, 130 * s, x, y, rot, (c) => {
      c.scale(s, s); const p = new Path2D('M34 34V98a12 12 0 0 1-24 0V22a9 9 0 0 1 18 0V88a4 4 0 0 1-10 0V36'); c.lineCap = 'round';
      c.strokeStyle = '#6f747d'; c.lineWidth = 6.5; c.stroke(p); c.strokeStyle = '#d5d9df'; c.lineWidth = 3.6; c.stroke(p); c.strokeStyle = '#fff'; c.lineWidth = 1.2; c.stroke(p);
    }, { rough: .22, metal: .9, lift: .5 });
  }

  /** molletta da ufficio che morde il bordo alto */
  binderClip(x: number) {
    this.put(150, 190, x, 8, 0, (c) => {
      c.strokeStyle = '#8c9098'; c.lineWidth = 11; c.beginPath(); c.moveTo(54, 104); c.lineTo(60, 34); c.quadraticCurveTo(75, -6, 90, 34); c.lineTo(96, 104); c.stroke(); c.strokeStyle = '#eceef2'; c.lineWidth = 4; c.stroke();
      const g = c.createLinearGradient(0, 96, 0, 184); g.addColorStop(0, '#f1f2f5'); g.addColorStop(.2, '#9ea2aa'); g.addColorStop(.55, '#5b5f68'); g.addColorStop(1, '#8e929b'); c.fillStyle = g; c.beginPath(); c.moveTo(14, 98); c.lineTo(136, 98); c.lineTo(148, 184); c.lineTo(2, 184); c.closePath(); c.fill();
    }, { rough: .25, metal: .85 });
  }

  film(x: number, y: number, rot: number, names: string[], fw = 130) {
    const fh = fw * .72, w = names.length * (fw + 12) + 12, h = fh + 62;
    this.put(w, h, x, y, rot, (c) => {
      c.fillStyle = '#15130f'; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-out'; for (let i = 10; i < w - 10; i += 25) { c.beginPath(); c.roundRect(i, 8, 13, 15, 3); c.roundRect(i, h - 23, 13, 15, 3); c.fill(); } c.globalCompositeOperation = 'source-over';
      names.forEach((n, i) => { const i2 = this.imgs[n]; if (i2) cover(c, i2 as HTMLImageElement, 12 + i * (fw + 12), 31, fw, fh); });
      const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(.3, 'rgba(255,255,255,0)'); g.addColorStop(.42, 'rgba(255,255,255,.22)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(0, 0, w, h);
    }, { rough: .16, lift: .8 });
  }

  /** testo direttamente sulla carta */
  text(t: string, x: number, y: number, font: string, color = '#1b2033', o: { rot?: number; max?: number; align?: CanvasTextAlign; lh?: number } = {}) { this.ops.push(() => this.drawText(t, x, y, font, color, o)); }
  private drawText(t: string, x: number, y: number, font: string, color: string, o: { rot?: number; max?: number; align?: CanvasTextAlign; lh?: number }) {
    const { c } = this; c.save(); c.translate(x, y); c.rotate(((o.rot ?? 0) * Math.PI) / 180); c.font = font; c.fillStyle = color; c.textAlign = o.align ?? 'left'; c.globalAlpha = .92;
    const s = parseFloat(font.match(/([\d.]+)px/)![1]) * (o.lh ?? 1); (o.max ? wrap(c, t, o.max) : [t]).forEach((l, i) => pen(c, l, 0, i * s)); c.restore();
  }

  /** pennarello: cerchio, freccia, sottolineatura */
  ink(d: string, x: number, y: number, s = 1, color = '#e8432e', w = 7, rot = 0) { this.ops.push(() => this.drawInk(d, x, y, s, color, w, rot)); }
  private drawInk(d: string, x: number, y: number, s: number, color: string, w: number, rot: number) {
    const { c } = this; c.save(); c.translate(x, y); c.rotate((rot * Math.PI) / 180); c.scale(s, s); c.strokeStyle = color; c.lineCap = c.lineJoin = 'round'; c.globalAlpha = .88; c.globalCompositeOperation = 'multiply'; c.lineWidth = w / s; c.stroke(new Path2D(d)); c.restore();
  }

  vinyl(x: number, y: number, w: number, rot: number) { this.sticker('m-vinyl', x, y, (w * 170) / 420, rot, { rough: .22 }); }
}

export const INK = {
  loop: 'M8 40C10 8 80-4 150 4S292 34 270 70 120 108 50 92 -6 50 40 20',
  arrow: 'M0 0C40 50 90 70 160 62M160 62L128 40M160 62L132 88',
  under: 'M0 8C60-2 180-4 300 6M20 22C110 12 200 12 270 18',
  star: 'M50 0L62 36 100 38 70 60 82 98 50 76 18 98 30 60 0 38 38 36Z',
};

function cover(c: C, i: HTMLImageElement | HTMLCanvasElement, x: number, y: number, w: number, h: number, f: [number, number] = [.5, .5]) {
  const s = Math.max(w / i.width, h / i.height), sw = w / s, sh = h / s; c.drawImage(i, (i.width - sw) * f[0], (i.height - sh) * f[1], sw, sh, x, y, w, h);
}
function fit(c: C, t: string, max: number, size: number, font: (s: number) => string) { let s = size; do c.font = font(s--); while (c.measureText(t).width > max && s > 10); }
function barcode(c: C, x: number, y: number, w: number, h: number, seed: number) { const r = seeded(Math.round(seed) + 5); c.fillStyle = '#17171b'; for (let i = 0; i < w;) { const b = 2 + (r() * 3 | 0) * 2; c.fillRect(x + i, y, Math.min(b, w - i), h); i += b + 2 + (r() * 3 | 0) * 2; } }
function tornPath(c: C, w: number, h: number, r: () => number) {
  c.beginPath(); c.moveTo(4, 4); const st = 16; for (let i = st; i < w; i += st) c.lineTo(i, 2 + r() * 7); for (let i = st; i < h; i += st) c.lineTo(w - 2 - r() * 7, i); for (let i = w - st; i > 0; i -= st) c.lineTo(i, h - 2 - r() * 8); for (let i = h - st; i > 0; i -= st) c.lineTo(2 + r() * 6, i); c.closePath();
}

/** Dietro a ogni faccia appare il rovescio dei ritagli che sporgono dall'altra. */
export function mergeBacks(a: Face, b: Face) {
  const sil = (f: Face, tone: string) => { const s = mk(f.color.width, f.color.height), c = s.getContext('2d')!; c.translate(s.width, 0); c.scale(-1, 1); c.drawImage(f.color, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = tone; c.fillRect(0, 0, s.width, s.height); return s; };
  const sa = sil(a, '#d8d3c6'), sb = sil(b, '#d8d3c6');
  for (const [f, s] of [[a, sb], [b, sa]] as const) { f.c.save(); f.c.setTransform(1, 0, 0, 1, 0, 0); f.c.globalCompositeOperation = 'destination-over'; f.c.drawImage(s, 0, 0); f.c.restore(); }
}
