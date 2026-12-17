import { T as TR } from './i18n/site';
/**
 * Header v2 — sticker e doodle "fatti a mano" (roughjs, seed fissi, nessuna immagine).
 * Ogni sticker: ombra, bordo bianco die-cut, colore leggermente fuori registro, inchiostro
 * a tratto irregolare in 2 varianti (alternate a ~8fps = effetto "boil" da disegno animato).
 */
import rough from 'roughjs';
import type { Drawable } from 'roughjs/bin/core';

const gen = rough.generator();
export const INK = '#13233A';
const CORAL = '#FF6B4A', SUN = '#FFD23F', SKY = '#2F7FD8', GRASS = '#4F9E4A', PAPER = '#FFFDF7',
  LILAC = '#B79CFF', PINK = '#F9A8D4', MINT = '#7EE0A5', ORANGE = '#FFA94D', CREAM = '#FBE7C8';

let CNT = 0,
  VAR = 0;
const nsd = () => ++CNT * 7 + VAR * 131;
const f1 = (n: number) => Math.round(n * 10) / 10;

const render = (dr: Drawable, pl = false) =>
  gen
    .toPaths(dr)
    .map((p) => `<path d="${p.d}" fill="${p.fill || 'none'}" stroke="${p.stroke || 'none'}" stroke-width="${f1(p.strokeWidth || 0)}"${pl ? ' pathLength="1"' : ''}/>`)
    .join('');

/* geometria */
const ell = (cx: number, cy: number, rx: number, ry: number) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0z`;
const rr = (x: number, y: number, w: number, h: number, r = 8) =>
  `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}z`;
const poly = (pts: number[][]) => `M${pts.map((p) => p.join(' ')).join('L')}z`;
const scal = (cx: number, cy: number, r: number, n: number, amp = 0.16, rot = 0) => {
  const pt = (a: number, k: number) => `${f1(cx + r * k * Math.cos(a))} ${f1(cy + r * k * Math.sin(a))}`;
  let d = `M${pt(rot, 1)}`;
  for (let i = 0; i < n; i++) {
    const a0 = rot + (2 * Math.PI * i) / n, a1 = rot + (2 * Math.PI * (i + 1)) / n;
    d += `Q${pt((a0 + a1) / 2, 1 + amp * 2)} ${pt(a1, 1)}`;
  }
  return d + 'z';
};
const star = (cx: number, cy: number, ro: number, ri: number, n: number, rot = 0) => {
  const pts: number[][] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = rot + (Math.PI * i) / n, r = (i % 2 ? ri : ro) * (1 + ((i * 37) % 7) * 0.012);
    pts.push([f1(cx + r * Math.cos(a)), f1(cy + r * Math.sin(a))]);
  }
  return poly(pts);
};

/* pennelli */
const F = (d: string, c: string) => render(gen.path(d, { fill: c, fillStyle: 'solid', stroke: 'none', roughness: 1.1, seed: nsd() }));
const H = (d: string, c: string, gap = 7, ang = -45, w = 2.2) =>
  render(gen.path(d, { fill: c, fillStyle: 'hachure', hachureGap: gap, hachureAngle: ang, fillWeight: w, stroke: 'none', roughness: 1.4, seed: nsd() }));
const I = (d: string, w = 3.4, c = INK) => render(gen.path(d, { stroke: c, strokeWidth: w, roughness: 1.25, bowing: 1.5, maxRandomnessOffset: 2.4, seed: nsd() }), true);
const T = (x: number, y: number, s: string, size: number, fill: string, cls = 'th', rot = 0, anchor = 'middle') =>
  `<text x="${x}" y="${y}" class="${cls}" font-size="${size}" fill="${fill}" text-anchor="${anchor}"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ''}>${s}</text>`;
const clip = (id: string, d: string, inner: string) => `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;

interface Sticker { vb: string; body: string }
export const ST: Record<string, Sticker> = {};

/* ================= STICKER: vettoriali puliti, gradienti, bordo bianco die-cut, ombra morbida ================= */
let GN = 0;
const DEFS: string[] = [];
const lg = (c1: string, c2: string, x2 = 0, y2 = 1, mid = '') => {
  const id = `v2g${++GN}`;
  DEFS.push(`<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${c1}"/>${mid ? `<stop offset=".5" stop-color="${mid}"/>` : ''}<stop offset="1" stop-color="${c2}"/></linearGradient>`);
  return `url(#${id})`;
};
const rg = (c1: string, c2: string) => {
  const id = `v2g${++GN}`;
  DEFS.push(`<radialGradient id="${id}" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient>`);
  return `url(#${id})`;
};
const gl = (d: string, o = 0.4) => `<path d="${d}" fill="#fff" opacity="${o}"/>`;
const sticker = (id: string, vb: string, sil: string[], art: string, tf = '') => {
  const paths = sil.map((s) => { const [d, t] = s.split('|'); return `<path d="${d}"${t ? ` transform="${t}"` : ''}/>`; }).join('');
  ST[id] = {
    vb,
    body: `<defs><g id="${id}_s"${tf ? ` transform="${tf}"` : ''}>${paths}</g></defs><use href="#${id}_s" class="csh" transform="translate(0 7)" filter="url(#v2blur)"/><use href="#${id}_s" class="csb"/>${tf ? `<g transform="${tf}">${art}</g>` : art}`,
  };
};
const NAVY = lg('#3A4668', '#111729'), SILVER = lg('#EEF2FA', '#A9B6CE'), WHITE = lg('#FFFFFF', '#DCE5F5');
const RED = lg('#FF8A8A', '#E11D48'), CORALG = lg('#FF8A66', '#E4452A'), GREENG = lg('#7EF0A8', '#16A34A'), BLUEG = lg('#8DD0FF', '#2F6BFF'), YELG = lg('#FFF0A0', '#FFB400'), PURPG = lg('#D6C6FF', '#7C3AED'), PINKG = lg('#FF9CBD', '#E8396B');
const NV = '#101A33';

/* Occhi 👀 */
sticker('eyes', '0 0 120 120', [ell(40, 62, 27, 33) + '|rotate(-6 40 62)', ell(82, 62, 27, 33) + '|rotate(6 82 62)'],
  `<g transform="rotate(-6 40 62)"><ellipse cx="40" cy="62" rx="27" ry="33" fill="${WHITE}" stroke="${NV}" stroke-width="6"/><ellipse cx="46" cy="68" rx="12" ry="15" fill="${NV}"/><circle cx="50" cy="62" r="4.5" fill="#fff"/></g><g transform="rotate(6 82 62)"><ellipse cx="82" cy="62" rx="27" ry="33" fill="${WHITE}" stroke="${NV}" stroke-width="6"/><ellipse cx="76" cy="68" rx="12" ry="15" fill="${NV}"/><circle cx="80" cy="62" r="4.5" fill="#fff"/></g>`);

/* Chat */
sticker('chat', '0 0 120 120', [rr(52, 12, 60, 44, 17), 'M94 54L104 72L80 56z', rr(8, 44, 68, 48, 17), 'M26 90L18 110L46 92z'],
  `<path d="M94 54L104 72L80 56z" fill="${lg('#7B8CFF', '#4F46E5')}"/><rect x="52" y="12" width="60" height="44" rx="17" fill="${lg('#8C9BFF', '#4F46E5')}"/>${[70, 82, 94].map((x) => `<circle cx="${x}" cy="34" r="4.4" fill="#fff"/>`).join('')}${gl('M60 20Q70 14 86 16', 0.35)}` +
    `<path d="M26 90L18 110L46 92z" fill="${PINKG}"/><rect x="8" y="44" width="68" height="48" rx="17" fill="${PINKG}"/>${[26, 42, 58].map((x) => `<circle cx="${x}" cy="68" r="4.8" fill="#fff"/>`).join('')}${gl('M16 54Q26 48 44 50', 0.4)}`);

/* Foglio di calcolo in errore */
sticker('sheet', '0 0 120 120', [rr(12, 16, 94, 88, 12), ell(100, 24, 17, 17)],
  `<rect x="12" y="16" width="94" height="88" rx="12" fill="${WHITE}"/><path d="M12 42V28Q12 16 24 16H94Q106 16 106 28V42z" fill="${lg('#4BE08B', '#12A150')}"/>` +
    `<g stroke="#C4D0E4" stroke-width="2.4"><path d="M12 62H106M12 82H106M44 42V104M76 42V104"/></g><rect x="45" y="63" width="30" height="18" rx="3" fill="${lg('#FF9090', '#EF4444')}"/><rect x="20" y="24" width="30" height="6" rx="3" fill="#fff" opacity=".85"/>` +
    `<circle cx="100" cy="24" r="17" fill="${RED}"/><text x="100" y="31" text-anchor="middle" class="tu" font-size="20" fill="#fff">!</text>${gl('M18 22Q24 18 40 20', 0.25)}`);

/* Finestra 404 */
sticker('err', '0 0 120 120', [rr(8, 18, 104, 88, 12)],
  `<rect x="8" y="18" width="104" height="88" rx="12" fill="${WHITE}"/><path d="M8 44V30Q8 18 20 18H100Q112 18 112 30V44z" fill="${lg('#E7ECF6', '#C4CFE3')}"/><circle cx="22" cy="31" r="4.5" fill="#FF5F57"/><circle cx="36" cy="31" r="4.5" fill="#FEBC2E"/><circle cx="50" cy="31" r="4.5" fill="#28C840"/>` +
    `<text x="60" y="88" text-anchor="middle" class="tu" font-size="36" fill="${CORALG}">404</text><path d="M30 58Q60 48 90 58" stroke="#C4CFE3" stroke-width="3" fill="none" stroke-linecap="round"/>${gl('M16 26Q40 22 70 24', 0.2)}`);

/* Telefono 99+ */
sticker('phone', '0 0 120 120', [rr(30, 6, 58, 108, 15), ell(90, 22, 18, 18)],
  `<rect x="30" y="6" width="58" height="108" rx="15" fill="${NAVY}"/><rect x="36" y="15" width="46" height="90" rx="9" fill="${lg('#9AD7FF', '#3B7BFF')}"/><rect x="40" y="26" width="30" height="11" rx="5.5" fill="#fff" opacity=".92"/><rect x="48" y="42" width="30" height="11" rx="5.5" fill="#fff" opacity=".75"/><rect x="40" y="58" width="26" height="11" rx="5.5" fill="#fff" opacity=".92"/><rect x="48" y="74" width="26" height="11" rx="5.5" fill="#fff" opacity=".75"/>` +
    `<rect x="50" y="9" width="18" height="4" rx="2" fill="#0B1220"/><circle cx="90" cy="22" r="18" fill="${RED}"/><text x="90" y="28" text-anchor="middle" class="tu" font-size="13" fill="#fff">99+</text>${gl('M40 20Q56 14 70 20', 0.3)}`);

/* Coccinella (bug) */
sticker('bug', '0 0 120 120', [ell(60, 72, 38, 40), ell(60, 28, 20, 16)],
  `<ellipse cx="60" cy="72" rx="38" ry="40" fill="${lg('#FF8A7A', '#D9261C')}"/><path d="M60 34V112" stroke="#7F1410" stroke-width="3.5"/><circle cx="42" cy="62" r="7" fill="${NV}"/><circle cx="78" cy="62" r="7" fill="${NV}"/><circle cx="44" cy="88" r="6" fill="${NV}"/><circle cx="76" cy="88" r="6" fill="${NV}"/>` +
    `<ellipse cx="60" cy="28" rx="20" ry="16" fill="${lg('#3A4668', '#0B1220')}"/><circle cx="52" cy="26" r="5" fill="#fff"/><circle cx="68" cy="26" r="5" fill="#fff"/><circle cx="53" cy="27" r="2.4" fill="${NV}"/><circle cx="67" cy="27" r="2.4" fill="${NV}"/>${gl('M30 58Q34 44 50 40', 0.45)}`);

/* Cronometro */
sticker('timer', '0 0 120 120', [ell(60, 70, 42, 42), rr(50, 10, 20, 15, 4)],
  `<rect x="50" y="10" width="20" height="15" rx="4" fill="${lg('#B4BED2', '#6B7A9A')}"/><circle cx="60" cy="70" r="42" fill="${BLUEG}"/><circle cx="60" cy="70" r="33" fill="${WHITE}"/>` +
    `<g stroke="#7A89A8" stroke-width="3" stroke-linecap="round"><path d="M60 42V49M60 91V98M32 70H39M81 70H88"/></g><path d="M60 70L76 52" stroke="#FF8A3D" stroke-width="5" stroke-linecap="round"/><circle cx="60" cy="70" r="5.5" fill="#FF8A3D"/><circle cx="46" cy="58" r="3.4" fill="#34D399"/>${gl('M30 52Q36 38 52 32', 0.45)}`);

/* Razzo */
sticker('rocket', '0 0 120 120', ['M60 8C82 24 87 56 80 84H40C33 56 38 24 60 8z', 'M42 58C28 64 24 80 24 94L44 84z', 'M78 58C92 64 96 80 96 94L76 84z', 'M48 86Q60 122 72 86z'],
  `<path d="M48 86Q60 122 72 86z" fill="${lg('#FFE880', '#FF8A3D')}"/><path d="M42 58C28 64 24 80 24 94L44 84z" fill="${CORALG}"/><path d="M78 58C92 64 96 80 96 94L76 84z" fill="${CORALG}"/><path d="M60 8C82 24 87 56 80 84H40C33 56 38 24 60 8z" fill="${lg('#FFFFFF', '#BFCCE6')}"/>` +
    `<path d="M60 8C69 14 75 23 77 34H43C45 23 51 14 60 8z" fill="${CORALG}"/><circle cx="60" cy="54" r="11" fill="#fff"/><circle cx="60" cy="54" r="8" fill="${BLUEG}"/>${gl('M48 34Q46 56 50 74', 0.55)}`, 'rotate(32 60 60)');

/* Lampadina */
sticker('bulb', '0 0 120 120', ['M60 6C90 6 106 32 95 56C89 68 85 72 85 84H35C35 72 31 68 25 56C14 32 30 6 60 6z', rr(38, 84, 44, 22, 8)],
  `<path d="M60 6C90 6 106 32 95 56C89 68 85 72 85 84H35C35 72 31 68 25 56C14 32 30 6 60 6z" fill="${rg('#FFF8C2', '#FFB000')}"/><rect x="38" y="84" width="44" height="22" rx="8" fill="${lg('#DDE3EF', '#98A4BC')}"/><path d="M42 92H78M44 100H76" stroke="#7A89A8" stroke-width="2.6" stroke-linecap="round"/>` +
    `<path d="M50 84V62Q60 46 70 62V84" stroke="#FF8A3D" stroke-width="5" fill="none" stroke-linecap="round"/>${gl('M30 36Q36 20 52 14', 0.6)}`);

/* Laptop con codice */
sticker('laptop', '0 0 120 120', [rr(14, 18, 92, 64, 9), 'M6 86H114L108 100Q107 102 104 102H16Q13 102 12 100z'],
  `<rect x="14" y="18" width="92" height="64" rx="9" fill="${NAVY}"/><rect x="20" y="24" width="80" height="52" rx="4" fill="${lg('#1E293B', '#0B1220')}"/><rect x="26" y="32" width="22" height="6" rx="3" fill="#FF7A5C"/><rect x="26" y="43" width="38" height="6" rx="3" fill="#7DD3FC"/><rect x="34" y="54" width="30" height="6" rx="3" fill="#86EFAC"/><rect x="72" y="43" width="20" height="6" rx="3" fill="#FDE047"/><rect x="26" y="65" width="18" height="5" rx="2.5" fill="#C4B5FD"/>` +
    `<path d="M6 86H114L108 100Q107 102 104 102H16Q13 102 12 100z" fill="${SILVER}"/><rect x="48" y="88" width="24" height="5" rx="2.5" fill="#8794AF"/>${gl('M24 26L60 26L40 50L24 50z', 0.07)}`);

/* Nuvola + deploy */
sticker('cloud', '0 0 120 120', ['M34 92C12 92 6 62 30 58C28 32 64 24 76 46C94 40 110 56 100 76C114 78 114 92 100 92z'],
  `<path d="M34 92C12 92 6 62 30 58C28 32 64 24 76 46C94 40 110 56 100 76C114 78 114 92 100 92z" fill="${lg('#FFFFFF', '#B9D4FF')}"/><path d="M60 86V54M45 69L60 54L75 69" stroke="${BLUEG}" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${gl('M30 62Q34 46 50 40', 0.6)}`);

/* Cuori */
const heart = 'M0 -14C-22 -38 -54 -16 -54 12C-54 42 -16 60 0 76C16 60 54 42 54 12C54 -16 22 -38 0 -14z';
sticker('hearts', '0 0 120 120', [`${heart}|translate(44 50) scale(.78) rotate(-14)`, `${heart}|translate(74 62) scale(.8) rotate(10)`],
  `<path d="${heart}" transform="translate(44 50) scale(.78) rotate(-14)" fill="${lg('#C4A1FF', '#6D28D9')}"/><path d="${heart}" transform="translate(74 62) scale(.8) rotate(10)" fill="${PINKG}"/>` +
    `<path d="M74 46L77 58L89 61L77 64L74 76L71 64L59 61L71 58z" fill="#fff"/>${gl('M62 40Q74 34 84 42', 0.45)}`);

/* Pin posizione */
sticker('pin', '0 0 120 120', ['M60 112C60 112 26 76 26 50a34 34 0 0 1 68 0c0 26-34 62-34 62z', ell(60, 108, 32, 7)],
  `<ellipse cx="60" cy="108" rx="32" ry="7" fill="rgba(255,157,177,.55)"/><path d="M60 112C60 112 26 76 26 50a34 34 0 0 1 68 0c0 26-34 62-34 62z" fill="${lg('#FF7A98', '#BE123C')}"/><circle cx="60" cy="50" r="14" fill="${WHITE}"/>${gl('M36 36Q42 22 58 20', 0.5)}`);

/* Ciak */
sticker('clap', '0 0 120 120', [rr(12, 48, 96, 58, 9), rr(10, 22, 100, 24, 6) + '|rotate(-8 60 34)'],
  `<rect x="12" y="48" width="96" height="58" rx="9" fill="${NAVY}"/><g transform="rotate(-8 60 34)"><rect x="10" y="22" width="100" height="24" rx="6" fill="${lg('#2A3350', '#0B1220')}"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M${20 + i * 20} 22h10l-10 24h-10z" fill="#fff"/>`).join('')}</g>` +
    `<path d="M50 62V94L78 78z" fill="${YELG}"/>${gl('M18 54Q40 50 70 52', 0.12)}`);

/* Tavolozza */
sticker('palette', '0 0 120 120', ['M60 12C30 12 8 32 8 60c0 29 23 48 47 48c11 0 15-7 12-13c-3-8 3-13 11-13h12c15 0 24-9 24-24C114 30 92 12 60 12z'],
  `<path d="M60 12C30 12 8 32 8 60c0 29 23 48 47 48c11 0 15-7 12-13c-3-8 3-13 11-13h12c15 0 24-9 24-24C114 30 92 12 60 12z" fill="${lg('#FFE9C8', '#F4AE55')}"/>` +
    `<circle cx="34" cy="54" r="9" fill="${CORALG}"/><circle cx="54" cy="32" r="9" fill="${YELG}"/><circle cx="82" cy="36" r="9" fill="${BLUEG}"/><circle cx="92" cy="62" r="9" fill="${GREENG}"/><ellipse cx="42" cy="86" rx="9" ry="7" fill="#fff" opacity=".5"/>${gl('M22 40Q30 24 50 18', 0.55)}`);

/* AI: scintille + robot */
sticker('robot', '0 0 120 120', [rr(22, 36, 76, 62, 20), rr(8, 56, 16, 26, 7), rr(96, 56, 16, 26, 7), ell(60, 16, 9, 9), rr(57, 18, 6, 20, 3)],
  `<rect x="57" y="18" width="6" height="20" rx="3" fill="#6D28D9"/><circle cx="60" cy="16" r="9" fill="${CORALG}"/><rect x="8" y="56" width="16" height="26" rx="7" fill="${BLUEG}"/><rect x="96" y="56" width="16" height="26" rx="7" fill="${BLUEG}"/><rect x="22" y="36" width="76" height="62" rx="20" fill="${PURPG}"/>` +
    `<circle cx="44" cy="62" r="12" fill="#fff"/><circle cx="76" cy="62" r="12" fill="#fff"/><circle cx="46" cy="64" r="6" fill="${NV}"/><circle cx="74" cy="64" r="6" fill="${NV}"/><rect x="46" y="82" width="28" height="8" rx="4" fill="${NV}"/><circle cx="34" cy="82" r="5" fill="#FF9CBD" opacity=".85"/><circle cx="86" cy="82" r="5" fill="#FF9CBD" opacity=".85"/>${gl('M30 46Q36 40 52 40', 0.5)}`);

/* Spunta */
sticker('ok', '0 0 120 120', [ell(60, 60, 46, 46)],
  `<circle cx="60" cy="60" r="46" fill="${GREENG}"/><path d="M38 62L54 78L84 44" stroke="#fff" stroke-width="13" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${gl('M24 44Q30 26 52 20', 0.5)}`);

/* Vinile (Beat It) */
sticker('vinyl', '0 0 120 120', [ell(60, 60, 50, 50)],
  `<circle cx="60" cy="60" r="50" fill="${rg('#3A4668', '#0B1220')}"/>${[40, 31, 22].map((r) => `<circle cx="60" cy="60" r="${r}" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="2"/>`).join('')}<circle cx="60" cy="60" r="17" fill="${CORALG}"/><circle cx="60" cy="60" r="3.4" fill="#fff"/><path d="M26 40Q36 20 58 14" stroke="#fff" stroke-opacity=".35" stroke-width="5" fill="none" stroke-linecap="round"/>`);

/* Scintille AI */
const sp4 = (cx: number, cy: number, r: number) => `M${cx} ${cy - r}Q${cx + r * 0.16} ${cy - r * 0.16} ${cx + r} ${cy}Q${cx + r * 0.16} ${cy + r * 0.16} ${cx} ${cy + r}Q${cx - r * 0.16} ${cy + r * 0.16} ${cx - r} ${cy}Q${cx - r * 0.16} ${cy - r * 0.16} ${cx} ${cy - r}z`;
sticker('spark', '0 0 120 120', [sp4(52, 66, 46), sp4(94, 26, 22), sp4(92, 96, 16)],
  `<path d="${sp4(52, 66, 46)}" fill="${YELG}"/><path d="${sp4(94, 26, 22)}" fill="${lg('#E0D0FF', '#8B5CF6')}"/><path d="${sp4(92, 96, 16)}" fill="${PINKG}"/>${gl('M40 54Q44 46 52 40', 0.6)}`);

/* Badge Web Summit */
sticker('badge', '0 0 120 150', [poly([[22, -6], [62, 50], [48, 58], [8, 0]]), poly([[98, -6], [58, 50], [72, 58], [112, 0]]), rr(12, 52, 96, 94, 11)],
  `<path d="${poly([[22, -6], [62, 50], [48, 58], [8, 0]])}" fill="${lg('#FFA6C9', '#F0558B')}"/><path d="${poly([[98, -6], [58, 50], [72, 58], [112, 0]])}" fill="${lg('#FF8FB8', '#D93C7B')}"/><rect x="12" y="52" width="96" height="94" rx="11" fill="${WHITE}"/>` +
    `<path d="M12 90V63Q12 52 23 52H97Q108 52 108 63V90z" fill="${PURPG}"/><rect x="46" y="58" width="28" height="7" rx="3.5" fill="#fff" opacity=".6"/><text x="60" y="84" text-anchor="middle" class="tu" font-size="15" fill="#fff">ALPHA</text><text x="60" y="122" text-anchor="middle" class="tu" font-size="25" fill="${NV}">D/M.</text><text x="60" y="138" text-anchor="middle" class="tu" font-size="8" fill="#F0558B">STARTUP</text>`);

/* Aeroplanino di carta */
sticker('plane', '0 0 120 120', ['M8 56L112 10L72 106L56 72z'],
  `<path d="M8 56L112 10L72 106L56 72z" fill="${WHITE}"/><path d="M56 72L112 10L66 88z" fill="${lg('#A9BEE6', '#6C8BC7')}"/>`);

/* pill con testo */
const pill = (id: string, txt: string, c1: string, c2: string, w: number, size = 14) =>
  sticker(id, `0 0 ${w} 54`, [rr(6, 6, w - 12, 42, 21)], `<rect x="6" y="6" width="${w - 12}" height="42" rx="21" fill="${lg(c1, c2)}"/><text x="${w / 2}" y="33" text-anchor="middle" class="tu" font-size="${size}" fill="#fff">${txt}</text>${gl(`M20 14Q${w / 2} 8 ${w - 30} 14`, 0.3)}`);
pill('live', 'da 0 a live ↗', '#46D98A', '#12A150', 196);
pill('zero', 'zero burocrazia', '#FFD84A', '#F2A100', 238, 14);
pill('weeks', 'in settimane, non mesi', '#FF8A66', '#E4452A', 292, 13);
const darkPill = ST.zero; void darkPill;

/* ================= DOODLE: scarabocchi a mano (roughjs) ================= */
const pts = (n: number, f: (i: number) => number[]) => Array.from({ length: n }, (_, i) => f(i));
const spiral = (() => { const p = pts(40, (i) => { const a = i * 0.5, r = 3 + i * 1.05; return [f1(50 + r * Math.cos(a)), f1(50 + r * Math.sin(a))]; }); return 'M' + p.map((q) => q.join(' ')).join('L'); })();
const burst = (n: number, r1: number, r2: number) => Array.from({ length: n }, (_, i) => { const a = (Math.PI * 2 * i) / n; return `M${f1(50 + r1 * Math.cos(a))} ${f1(50 + r1 * Math.sin(a))}L${f1(50 + r2 * Math.cos(a))} ${f1(50 + r2 * Math.sin(a))}`; }).join('');
interface DK { vb: [number, number]; paths: string[] }
const DK: Record<string, DK> = {
  arrow: { vb: [200, 100], paths: ['M8 82C50 22 120 14 178 54', 'M156 34L180 56L150 66'] },
  arrow2: { vb: [200, 100], paths: ['M10 18C70 2 150 30 184 84', 'M160 80L186 90L182 60'] },
  arrowLoop: { vb: [200, 120], paths: ['M10 104C40 44 104 30 104 70C104 104 62 92 72 62C82 30 150 20 190 40', 'M168 24L192 40L170 58'] },
  sweep: { vb: [400, 100], paths: ['M8 70C100 6 200 112 300 54S376 24 390 30', 'M366 12L392 30L364 46'] },
  spiral: { vb: [100, 100], paths: [spiral] },
  star: { vb: [100, 100], paths: [star(50, 52, 40, 17, 5, -1.57)] },
  squig: { vb: [160, 40], paths: ['M6 20q10-22 20 0t20 0t20 0t20 0t20 0t20 0t20 0'] },
  bolt: { vb: [60, 100], paths: ['M38 6L14 54H40L24 94L56 40H30z'] },
  heart: { vb: [100, 100], paths: ['M50 88C20 62 8 46 8 30C8 16 20 10 30 10C40 10 46 16 50 22C54 16 60 10 70 10C80 10 92 16 92 30C92 46 80 62 50 88z'] },
  loop: { vb: [100, 100], paths: ['M20 58C10 24 70 8 86 38C98 62 50 94 24 70C6 54 40 20 74 30'] },
  cross: { vb: [60, 60], paths: ['M10 10L50 50', 'M50 10L10 50'] },
  plus: { vb: [60, 60], paths: ['M30 8V52', 'M8 30H52'] },
  bang: { vb: [60, 100], paths: ['M20 8L26 58', 'M42 8L48 58', 'M24 80v2', 'M46 80v2'] },
  ques: { vb: [60, 100], paths: ['M12 30C12 4 50 4 48 28C46 46 28 46 28 64', 'M28 86v2'] },
  sparkle: { vb: [80, 80], paths: ['M40 4V76', 'M4 40H76', 'M16 16L64 64', 'M64 16L16 64'] },
  burst: { vb: [100, 100], paths: [burst(9, 26, 44)] },
  note: { vb: [80, 100], paths: ['M32 78V22L68 14V66', 'M18 76a12 9 0 1 0 24 0a12 9 0 1 0 -24 0', 'M54 68a12 9 0 1 0 24 0a12 9 0 1 0 -24 0'] },
  cloud: { vb: [120, 80], paths: ['M28 64C8 64 6 40 26 38C26 16 58 12 68 32C86 26 100 40 94 56C110 56 112 64 100 64z'] },
  ast: { vb: [60, 60], paths: ['M30 6V54', 'M8 18L52 42', 'M52 18L8 42'] },
  tri: { vb: [80, 80], paths: ['M40 8L72 68H8z'] },
  tick: { vb: [80, 80], paths: ['M10 42L32 64L70 16'] },
  ring: { vb: [100, 100], paths: ['M50 10C80 8 94 40 86 64C76 90 30 94 14 62C4 38 24 12 56 14'] },
  sun: { vb: [100, 100], paths: [ell(50, 50, 15, 15), burst(8, 26, 42)] },
  swoosh: { vb: [260, 30], paths: ['M6 20C60 4 130 26 254 8'] },
};
let DN = 0;
const doodleSvg = (kind: string, color: string) => {
  const k = DK[kind], sw = f1(Math.min(5, k.vb[0] / 45 + 1.8));
  CNT = 0; VAR = DN * 3 + 10; const A = k.paths.map((d) => I(d, sw, color)).join('');
  CNT = 0; VAR = DN * 3 + 11; const B = k.paths.map((d) => I(d, sw, color)).join('');
  DN++;
  return { vb: `0 0 ${k.vb[0]} ${k.vb[1]}`, body: `<g class="ink boil a">${A}</g><g class="ink boil b">${B}</g>` };
};
export const DOODLE_KINDS = Object.keys(DK);
export const doodlePreview = (kind: string, color = CORAL) => doodleSvg(kind, color);

/* sfondo: quaderno a quadretti (linee irregolari) con scarabocchi nel margine */
const BG = (() => {
  CNT = 0; VAR = 0;
  const g: string[] = [];
  for (let i = 0; i <= 6; i++) {
    g.push(render(gen.line(-4, i * 60, 364, i * 60 + (i % 2 ? 2 : -2), { stroke: INK, strokeWidth: 1, roughness: 0.9, seed: nsd() })));
    g.push(render(gen.line(i * 60, -4, i * 60 + (i % 2 ? 2 : -2), 364, { stroke: INK, strokeWidth: 1, roughness: 0.9, seed: nsd() })));
  }
  return `<svg class="v2-bg" aria-hidden="true"><defs><pattern id="v2pat" width="360" height="360" patternUnits="userSpaceOnUse"><g opacity=".085">${g.join('')}</g></pattern></defs><rect width="100%" height="100%" fill="url(#v2pat)"/></svg>`;
})();

/* ================= COMPOSIZIONE ================= */
interface Opt { x: number; y: number; w: number; r: number; d?: number; t: number; mx?: number; my?: number; mw?: number; loop?: string; ml?: boolean; hide?: boolean; sr?: number }
const base = (o: Opt, cls: string, inner: string, id = '') =>
  `<div class="v2-i ${cls}${o.hide ? ' m-hide' : ''}${o.ml ? ' m-loop' : ''}"${id ? ` data-st="${id}"` : ''} style="--x:${o.x}%;--y:${o.y}%;--w:${o.w}vw;--r:${o.r}deg;--sr:${o.sr ?? -9}deg;--d:${o.d ?? 18};--t:${o.t}s;--mx:${o.mx ?? o.x}%;--my:${o.my ?? o.y}%;--mw:${o.mw ?? o.w * 2}vw"><div class="v2-in ${o.loop ?? ''}">${inner}</div></div>`;
const item = (id: string, o: Opt) => base(o, 'v2-st', `<svg class="v2-svg v2-pop" viewBox="${ST[id].vb}" overflow="visible">${ST[id].body}</svg>`, id);
const doodle = (kind: string, color: string, o: Opt) => {
  const s = doodleSvg(kind, color);
  return base({ ...o, hide: o.hide || o.mx === undefined, mw: o.mw ?? o.w * 1.6 }, 'v2-dd', `<svg class="v2-svg" viewBox="${s.vb}" overflow="visible">${s.body}</svg>`);
};

const C = CORAL, K = INK, S = SKY, A = '#F2A91B', L = '#8B5CF6', P = '#FF5C8A', G = GRASS;
/* doodle — tanti, di varie dimensioni, sparsi su tutta la schermata (t = ordine di disegno) */
const DOODLES: string[] = [
  /* sempre DOPO le scritte. Desktop: pochi tratti che guidano lo sguardo; mobile: solo 4 essenziali */
  doodle('arrowLoop', L, { x: 17, y: 20, w: 8.5, r: 0, t: 1.5, mx: 10, my: 65, mw: 24 }),
  doodle('star', A, { x: 26, y: 6, w: 4, r: 14, t: 1.8, mx: 80, my: 76, mw: 9 }),
  doodle('squig', C, { x: 33, y: 3.5, w: 9, r: -3, t: 1.9, mx: 50, my: 66, mw: 30 }),
  doodle('sparkle', A, { x: 71, y: 8, w: 3.2, r: 0, t: 2.0, mx: 54, my: 3, mw: 8 }),
  doodle('arrow2', K, { x: 52, y: 67, w: 10, r: 0, t: 2.1 }),
];

/* ordine di entrata (desktop): 1) titolo 2) "problemi" cerchiato 3) sticker dei problemi 4) pennarello e freccia verso la soluzione 5) i servizi, poi il razzo. Su mobile niente sticker. */
const SCENE: [string, Opt][] = [
  ['phone', { x: 4, y: 11, w: 10, r: -8, d: 20, t: 1.2, loop: 'wig', hide: true }],
  ['sheet', { x: 9, y: 18, w: 10, r: 6, d: 12, t: 1.35, hide: true }],
  ['laptop', { x: 77, y: 62, w: 14, r: 4, d: 14, t: 1.7, hide: true }],
  ['clap', { x: 65, y: 72, w: 7, r: -6, d: 18, t: 1.85, hide: true }],
  ['palette', { x: 90, y: 74, w: 7.5, r: 6, d: 22, t: 2.0, hide: true }],
  ['robot', { x: 90, y: 36, w: 8.5, r: 6, d: 18, t: 2.15, hide: true }],
  ['rocket', { x: 79, y: 9, w: 12, r: 4, d: 24, t: 2.35, loop: 'bob', hide: true, sr: 8 }],
];

export const GLOBAL_DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><filter id="v2blur" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation="4.5"/></filter>${DEFS.join('')}</defs></svg>`;

export const HERO_ART_HTML =
  `<div class="v2-art" id="v2Art" aria-hidden="true">${GLOBAL_DEFS}${BG}${DOODLES.join('')}${SCENE.map(([id, o]) => item(id, o)).join('')}` +
  `<svg class="v2-trail" id="v2Trail" aria-hidden="true"><path pathLength="1"/></svg><div class="v2-plane" id="v2Plane"><svg viewBox="${ST.plane.vb}" overflow="visible">${ST.plane.body}</svg></div></div>`;

/* annotazioni ancorate alle parole del titolo (posizionate da placeAnn in restyleEngine) */
const sc = (d: string) => `<path d="${d}" pathLength="1"/>`;
export const HERO_DECO_HTML = `<div class="v2-hc" aria-hidden="true">
<svg class="ann ann-circle" id="annCircle" ></svg>
<div class="ann ann-note" id="annNote"><svg class="ann-arr" viewBox="0 0 120 80"><path d="M110 70C80 66 50 40 22 10" pathLength="1"/><path d="M42 12L20 8L16 30" pathLength="1"/></svg><span>${TR('…e io lo <br class="mb">sistemo ✓', '…and I <br class="mb">fix it ✓')}</span></div>
<svg class="ann ann-spark" id="annSpark" viewBox="0 0 60 60">${sc('M30 4V20')}${sc('M50 14L40 24')}${sc('M56 36H42')}</svg>
</div>`;
