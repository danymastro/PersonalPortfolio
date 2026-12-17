import React, { Suspense, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { initRestyleEngine } from './restyleEngine';
import { GsapStackSection } from './components/GsapStackSection';
import { DaniloLanyard } from './components/DaniloLanyard';
import { AirMailContact } from './components/AirMailContact';
import { ProjectsBinder } from './components/ProjectsBinder';
import { HERO_ART_HTML, HERO_DECO_HTML } from './heroDoodles';
import { T, localizeHtml, switchLang } from './i18n/site';
import { PAGE_EN } from './i18n/pageEn';

class SafeBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

const BRUSH_SUN =
  "url(&quot;data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 60' preserveAspectRatio='none'%3E%3Cpath d='M7 33C18 12 58 8 108 9c42 1 78-2 87 14 5 11-4 24-35 27-40 4-100 5-137 1C6 49 1 43 7 33z' fill='%23FFD23F'/%3E%3C/svg%3E&quot;)";

const STAR_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1l2.2 7.1L21 5l-3.6 6.5L24 14l-7.1 1.3L19 22l-7-3.9L5 22l2.1-6.7L0 14l6.6-2.5L3 5l6.8 3.1z"/></svg>`;

const LANG_BTN = `<button class="lang-btn liquid-pill" id="langBtn" type="button" lang="${T('en', 'it')}" aria-label="${T('Switch to English', 'Passa all’italiano')}" title="${T('English', 'Italiano')}"><span>${T('EN', 'IT')}</span></button>`;

const PAGE_HTML_SRC = `
<header class="bar">
  <button type="button" class="sfx-btn liquid-pill" id="sfxBtn" aria-pressed="true" aria-label="Effetti sonori attivi" title="Suoni on/off">
    <svg class="on" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>
    <svg class="off" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>
  </button>
  <button class="theme-btn liquid-pill" id="themeBtn" type="button" aria-label="Cambia tema">
    <span class="ti">
      <svg class="moon" viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>
      <svg class="sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>
    </span>
    <span class="tl"><b class="tl-n">Notte</b><b class="tl-d">Giorno</b></span>
  </button>
  ${LANG_BTN}
  <a class="logo liquid-pill" href="#top" data-go="top" aria-label="Danilo Mastropaolo, torna in cima">
    <i><img src="/danilo-profile.jpg" alt="Danilo Mastropaolo"><b class="jc" aria-hidden="true">DM</b></i>
    <span class="lt">Danilo Mastropaolo</span>
  </a>
  <nav class="nav liquid-dock" aria-label="Sezioni">
    <span class="ind" id="navInd" aria-hidden="true"></span>
    <a href="#top" data-go="top" class="nv-home"><i class="ni face"><img src="/danilo-profile.jpg" alt=""></i>Home</a>
    <a href="#journey" data-go="journey"><i class="ni"><svg viewBox="0 0 24 24"><path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/></svg></i>Storia</a>
    <a href="#brand" data-go="brand"><i class="ni"><svg viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 12.5h18"/></svg></i>Progetti</a>
    <a href="#life" data-go="life"><i class="ni"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg></i>Chi sono</a>
    <a href="#hello" data-go="hello"><i class="ni"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M4 7l8 6 8-6"/></svg></i>Contatti</a>
    <span class="sep" aria-hidden="true"></span>
    <a class="cta" href="#hello" data-go-contact>Parliamone ↗</a>
  </nav>
</header>

<main>
<!-- 1 · THE VALLEY -->
<section class="valley v2" id="top" aria-label="La valle">
  <div class="stage" id="stage">
    <div class="ph-hero" aria-hidden="true"></div>
    ${HERO_ART_HTML}
    <canvas class="gl-plate" id="glPlate" aria-hidden="true"></canvas>
    <div class="cam" id="cam">
      <div class="scene" id="scene">
        <div class="ly keep" data-d=".3" id="L-plate">
          <i class="pmir t" aria-hidden="true"></i>
          <i class="pmir b" aria-hidden="true"></i>
          <i class="pmir l" aria-hidden="true"></i>
          <i class="pmir r" aria-hidden="true"></i>
          <img class="plate" src="/restyle/campobasso-day.jpg" alt="Campobasso al tramonto: Castello Monforte in collina, borgo antico, torre universitaria e Danilo su un terrazzo di pietra con il laptop e il suo barboncino nano red">
        </div>
        <div class="hero-scrim" id="heroScrim" aria-hidden="true"></div>

        <div class="ly" data-d=".5" data-id="vibesout">
          <button class="hot" data-id="vibesout" aria-label="VibesOut, sul Castello Monforte" style="left:72%;top:24%;width:22%;height:22%"></button>
          <button class="pin" data-id="vibesout" style="left:82%;top:33%;--c:#65A30D">
            <span class="hint" id="hint" aria-hidden="true">clicca un luogo<svg viewBox="0 0 40 22"><path d="M3 6C14 2 26 6 37 14M37 14l-9-1M37 14l-3-8"/></svg></span>
            <b><img class="pin-dot-ico vo-logo-ico" src="/vibesout-logo.svg" alt="" />VibesOut<small class="pyr">Ora</small></b>
            <i class="pd" aria-hidden="true"></i>
          </button>
        </div>

        <div class="ly" data-d="1" data-id="radio">
          <div class="radio" id="radio" style="left:7%;top:69.5%;width:5.2%">
            <span class="rn" aria-hidden="true"><i>♪</i><i>♫</i><i>♪</i><i>♬</i></span>
          </div>
          <button class="pin rpin" id="radioPin" style="left:7.2%;top:54.5%;--c:#7B5CD6" aria-pressed="false">
            <b>
              <span class="rpi"><svg viewBox="0 0 24 24"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg></span>
              <span class="rpl">Metti musica</span>
              <span class="eq" aria-hidden="true"><i></i><i></i><i></i></span>
            </b>
            <i class="pd" aria-hidden="true"></i>
          </button>
        </div>

        <div class="ly" data-d=".97" data-id="me">
          <button class="hot" data-id="me" aria-label="Su di me e Leo" style="left:24%;top:56%;width:30%;height:36%"></button>
          <button class="pin" data-id="me" style="left:36%;top:62%;--c:#F2B705">
            <b><img src="/danilo-profile.jpg" alt="">Danilo</b>
            <i class="pd" aria-hidden="true"></i>
          </button>
          <span class="pin leo-tag" style="left:52%;top:75%;--c:#D97757" aria-label="Leo, il mio barboncino nano red">
            <b>🐾 Leo</b>
            <i class="pd" aria-hidden="true"></i>
          </span>
        </div>
      </div>
    </div>

    <div class="sky-birds" id="skyBirds" aria-hidden="true"></div>
    <div class="hero-copy" id="heroCopy">
      <p class="hey">
        <svg viewBox="0 0 30 30" aria-hidden="true">
          <path d="M9 17c-2-3-3-6-1-7s3 2 4 4M11 13l-2-6c-1-2 2-3 3-1l3 7M14 12l-1-6c0-2 3-2 3 0l1 6M17 12v-4c0-2 3-2 3 0v8c0 5-3 9-8 9-3 0-5-2-6-5" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>
          <path d="M23 6c2 1 3 3 3 5M5 7C4 9 3 10 3 12" stroke="#FFD23F" stroke-width="1.6" fill="none" stroke-linecap="round"/>
        </svg>
        hey, sono Danilo
      </p>
      <h1>
        <span class="ln"><span>Trasformo <span class="w-pb">problemi</span></span></span>
        <span class="ln" style="--dl:1.9s"><span>in <span class="rq b-sun" style="--b:${BRUSH_SUN}">soluzioni vere.</span></span></span>
      </h1>
      <p class="sub">Tramite codice, siti, app, video, grafiche e automazioni AI <span class="br">per costruire prodotti e rendere automatica la tua azienda.</span></p>
      ${HERO_DECO_HTML}
    </div>
    <div class="scroll-cue" id="cue"><i></i>scorri per entrare</div>

    <aside class="sheet" id="sheet" aria-live="polite" data-lenis-prevent>
      <div class="sh-top"><span class="tag" id="s-tag"></span><button class="x" id="s-x" aria-label="Chiudi">×</button></div>
      <h2 id="s-t"></h2>
      <p class="role" id="s-r"></p>
      <p class="lead" id="s-l"></p>
      <div class="did" id="s-d"></div>
      <div class="s-fun" id="s-f" hidden></div>
      <div class="s-gal" id="s-p"></div>
      <ul class="nums" id="s-n"></ul>
      <div class="row" id="s-row"></div>
    </aside>

    <div class="night" aria-hidden="true"><i></i></div>
    <div class="shade" id="shade"></div>
    <div class="veil" aria-hidden="true"></div>
  </div>
</section>

<!-- 2 · HOW I GOT HERE -->
<section class="story" id="story" aria-label="Come sono arrivato qui">
  <div class="story-pin">
    <div class="wrap">
      <p class="kicker">${STAR_SVG}Come sono arrivato qui</p>
      <div class="tell-box" id="tellBox">
        <p class="tell" id="tell">Ho iniziato a programmare a <span class="hl b-sky" data-dd="gear">15 anni</span>, curioso di capire <span class="hl" data-dd="circle">come funziona tutto.</span> Poi l’arrivo dell’<span class="hl b-sun" data-dd="under">intelligenza artificiale</span> mi ha fatto moltiplicare la velocità. Oggi costruisco <span class="hl b-coral" data-dd="stars">prodotti veri</span> end-to-end, risolvendo <span class="hl b-lilac" data-dd="scribble">problemi concreti</span> dal database al deploy.</p>
        <svg class="doodles" id="doodles" aria-hidden="true"></svg>
        <div class="sticky" data-at=".25" style="--sc:#FFE98A;--r:-6deg;right:-3%;top:2%">“Le persone abbastanza folli da pensare di poter cambiare il mondo sono quelle che lo fanno.”<small>— Steve Jobs</small></div>
        <div class="sticky" data-at=".5" style="--sc:#FFD1C4;--r:5deg;right:-1%;top:38%">“Fatto è meglio che perfetto. Mettilo sul mercato e impara dal mondo reale.”<small>— Builder mindset</small></div>
        <div class="sticky" data-at=".75" style="--sc:#CFE7FF;--r:-3deg;right:1%;bottom:-2%">“Il modo migliore per predire il futuro è costruirlo.”<small>— Alan Kay</small></div>
        <p class="move-hint" id="moveHint">questi post-it si spostano ;)<svg viewBox="0 0 40 28" aria-hidden="true"><path d="M4 20C12 10 22 8 34 12M34 12l-7-5M34 12l-6 6"/></svg></p>
      </div>
    </div>
  </div>
</section>

<!-- 3 · THE JOURNEY (Star-shaped story map) -->
<section class="journey torn torn-bot" id="journey" aria-label="La mia storia">
  <div class="j-track" id="jTrack">
    <div class="j-pin" id="jPin">
      <div class="mapview" id="mapview">
        <div class="world3" id="world3">
          <svg id="mapArt" aria-hidden="true"></svg>
          <div class="me-tip" id="meTip"><svg viewBox="0 0 48 48"><path class="cone" d="M24 24 L6 -14 A40 40 0 0 1 42 -14 Z"/><circle cx="24" cy="24" r="17" fill="#fff"/><path d="M24 10 L34 34 L24 28.5 L14 34 Z" fill="#4285F4" stroke="#1A5FD0" stroke-width="1.6" stroke-linejoin="round"/></svg></div>
          <div class="pols" id="pols"></div>
        </div>
      </div>
      <div class="j-fade" id="jFade" aria-hidden="true"></div>
      <div class="j-head" id="jHead">
        <div class="sec-head">
          <p class="kicker">${STAR_SVG}La mia storia</p>
          <h2>Da 5 anni al palco del <span class="hl b-sky" id="journeyHl">Web Summit.</span></h2>
          <p>Nove tappe dal 2005 a oggi, disegnate su una stella. <span class="j-how">Scorri per seguire il percorso.</span></p>
        </div>
      </div>
      <div class="compass" id="compass" aria-hidden="true">
        <svg viewBox="0 0 108 108">
          <circle cx="54" cy="54" r="50" fill="#FFFDF8" stroke="#13233A" stroke-width="1.5"/>
          <circle cx="54" cy="54" r="42" fill="none" stroke="#13233A" stroke-width=".8" stroke-dasharray="1.5 4.1"/>
          <g font-family="Bricolage Grotesque, sans-serif" font-size="11" font-weight="800" fill="#13233A" text-anchor="middle"><text x="54" y="20">N</text><text x="54" y="96">S</text><text x="91" y="58">E</text><text x="17" y="58">W</text></g>
          <g class="needle" id="needle"><path d="M54 26 L60 54 L54 58 L48 54Z" fill="#FF6B4A"/><path d="M54 82 L60 54 L54 50 L48 54Z" fill="#13233A"/><circle cx="54" cy="54" r="3.5" fill="#FFFDF8" stroke="#13233A"/></g>
        </svg>
      </div>
      <article class="jcard" id="jcard" aria-live="polite"><div class="jc-in" id="jcIn"></div></article>
      <div class="mapctl" aria-label="Controlli mappa">
        <button class="solo" id="mapRe" type="button" aria-label="Ricentra"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg></button>
        <div class="grp"><button id="mapIn" type="button" aria-label="Zoom avanti">+</button><button id="mapOut" type="button" aria-label="Zoom indietro">&minus;</button></div>
      </div>
      <div class="jcar" aria-label="Tappe del percorso"><button type="button" id="jcPrev" aria-label="Tappa precedente" disabled>←</button><span id="jcCount"></span><button type="button" id="jcNext" class="nx">Inizia la storia <span aria-hidden="true">→</span></button></div>
      <button type="button" class="jtl-view" id="jtlView"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/></svg>Esplora la storia</button>
      <nav class="jtl" id="jtl" aria-label="Tappe"><ol id="jtlDots"></ol><span class="yr" id="jtlYr">2005 &rarr; oggi</span></nav>
    </div>
  </div>
</section>

<div class="lb" id="lb" role="dialog" aria-modal="true" aria-label="Foto" data-lenis-prevent>
  <div class="lb-head"><div><p id="lbWhen"></p><h4 id="lbTitle"></h4></div><button class="lb-x" id="lbX" type="button" aria-label="Chiudi foto">&times;</button></div>
  <div class="lb-track" id="lbTrack"></div>
  <div class="lb-foot"><button id="lbPrev" type="button" aria-label="Foto precedente"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><span id="lbCount">1 / 3</span><button id="lbNext" type="button" aria-label="Foto successiva"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div>
</div>

<!-- 4b · BRAND & WEB (Board orizzontale con preview LIVE dei siti) -->
<section class="brand-sec torn" id="brand" aria-label="Progetti e lavori live">
  <div class="brand-pin" id="brandPin">
    <div class="brand-head">
      <div class="bh-l">
        <h2>Progetti, Siti &amp; <span class="hl b-coral" id="brandHl">Preview Live</span></h2>
        <p class="bh-sub">Il mio raccoglitore: siti online, piattaforme, gestionali e video, con gli appunti di come sono nati. Sfoglialo: ogni foto e cartellino si apre dal vivo.</p>
        <a class="bh-cta" href="mailto:danilo.mastropaolo05@gmail.com" data-book><i></i>Prenota una call gratuita ↗</a>
      </div>
    </div>
    <div id="brandFolderMount"></div>
  </div>
</section>

<div class="cs" id="cs" data-lenis-prevent role="dialog" aria-modal="true" aria-label="Case study"></div>

<!-- 5 · VIBESOUT (MY APP) -->
<section class="ll torn" id="lastlook" aria-label="VibesOut, la mia startup">
  <div class="ll-rev-track" id="llRevTrack">
    <div class="ll-rev-pin"><div class="wrap">
      <div class="sec-head">
        <p class="kicker">${STAR_SVG}La mia startup</p>
        <h2>Ho creato la mia <span class="hl b-coral" id="llHl">app da zero.</span></h2>
      </div>
      <p class="tell ll-tell" id="llRev">Mancava il <span class="hl b-sun">social layer</span> per gli eventi reali. Così ho fondato <span class="w ll-app" aria-hidden="true"><img class="vo-icon-badge vo-logo-img" src="/vibesout-logo.svg" alt="" /></span> <span class="hl b-coral"><span class="w">Vibes<i class="oo"><s></s></i><i class="oo"><s></s></i>t.</span></span> È il modo per <span class="w ll-ic fm" aria-hidden="true"><svg viewBox="0 0 40 40"><defs><linearGradient id="fmG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D0FF71"/><stop offset="1" stop-color="#4ADE80"/></linearGradient></defs><rect width="40" height="40" rx="9" fill="url(#fmG)"/><circle cx="20" cy="20" r="12" fill="none" stroke="#13233A" stroke-width="2.6"/><circle cx="20" cy="20" r="6.5" fill="none" stroke="#13233A" stroke-width="2.4" opacity=".85"/><circle cx="20" cy="20" r="2.4" fill="#13233A"/></svg></span> <span class="hl b-mint">vedere chi c’è,</span> connetterti con le persone <span class="hl b-caramel">prima di arrivare</span> e <span class="w ll-ic ll-loc" aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M20 38s12-11.5 12-21a12 12 0 0 0-24 0c0 9.5 12 21 12 21z" fill="#FF6B4A"/><circle cx="20" cy="17" r="4.6" fill="#fff"/></svg></span> <span class="hl b-peach">vivere la serata</span> invece di scorrerla su uno schermo.</p>
    </div></div>
  </div>
  <div class="ll-end wrap">
    <div class="ll-roles" id="llRoles">
      <p class="ll-roles-k">Ogni cappello che ho indossato per lanciarla</p>
      <ol>
        <li style="--c:#FF6B4A;--d:0"><i class="hat"><svg viewBox="0 0 64 44"><path d="M8 30c0-12 11-22 24-22s24 10 24 22z" fill="#1F2D44"/><path d="M4 30h56c0 4-4 7-8 7H12c-4 0-8-3-8-7z" fill="#13233A"/><rect x="8" y="26" width="48" height="5" fill="#E2BF7E"/><circle cx="32" cy="18" r="4.5" fill="#E2BF7E"/></svg></i><b>Founder</b><span>Idea, visione e modello prodotto</span></li>
        <li style="--c:#F2A93B;--d:1"><i class="hat"><svg viewBox="0 0 64 44"><path d="M10 32c0-14 10-24 22-24s22 10 22 24z" fill="#FF6B4A"/><path d="M26 10h12l-2-4h-8z" fill="#E14F30"/><path d="M4 32h30c-2 5-8 8-14 8-8 0-14-3-16-8z" fill="#E14F30"/><path d="M34 32h24v4H34z" fill="#C63E22"/><path d="M40 14c4 2 7 6 8 11" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".5"/></svg></i><b>Product &amp; UI/UX</b><span>Flussi social, eventi e notifiche</span></li>
        <li style="--c:#C98B52;--d:2"><i class="hat"><svg viewBox="0 0 64 44"><ellipse cx="32" cy="26" rx="26" ry="12" fill="#C98B52"/><ellipse cx="30" cy="24" rx="22" ry="9" fill="#DDA36B"/><path d="M31 15c1-5 3-8 3-8" stroke="#8B5E33" stroke-width="3" stroke-linecap="round"/><circle cx="20" cy="24" r="3" fill="#FF6B4A"/><circle cx="30" cy="27" r="3" fill="#4285F4"/><circle cx="40" cy="24" r="3" fill="#FFD23F"/></svg></i><b>Brand &amp; Motion</b><span>Logo, mascotte animata e visual</span></li>
        <li style="--c:#1DB954;--d:3"><i class="hat"><svg viewBox="0 0 64 44"><path d="M10 30c0-13 10-22 22-22s22 9 22 22z" fill="#FFC21A"/><path d="M26 9h12v21H26z" fill="#F2AE00"/><path d="M4 30h56v5c0 2-2 4-4 4H8c-2 0-4-2-4-4z" fill="#F2AE00"/><path d="M16 22c2-6 6-10 10-11" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".6"/></svg></i><b>Mobile Dev</b><span>App nativa iOS &amp; Android (Expo)</span></li>
        <li style="--c:#7B5CD6;--d:4"><i class="hat"><svg viewBox="0 0 64 44"><path d="M32 2L50 38H14z" fill="#9C7BFF"/><path d="M23 20l18 8M19 28l24 9M28 10l12 6" stroke="#FFD23F" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="3" r="4" fill="#FF6B4A"/><path d="M10 38h44" stroke="#7B5CD6" stroke-width="4" stroke-linecap="round"/></svg></i><b>Backend &amp; Cloud</b><span>Node.js, PostgreSQL e Cloudflare</span></li>
        <li style="--c:#E1306C;--d:5"><i class="hat"><svg viewBox="0 0 64 44"><rect x="18" y="4" width="28" height="28" rx="2" fill="#1B1B1F"/><rect x="18" y="22" width="28" height="6" fill="#E1306C"/><path d="M4 34c0-2 2-3 4-3h48c2 0 4 1 4 3s-2 4-4 4H8c-2 0-4-2-4-4z" fill="#111114"/><path d="M22 8v10" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".25"/></svg></i><b>Web Summit</b><span>Alpha Startup &amp; Startup Showcase</span></li>
      </ol>
    </div>
    <ul class="ll-stats"><li><b>iOS &amp; Android</b><span>app sul mercato</span></li><li><b>100%</b><span>costruita end-to-end</span></li><li><b>Web Summit</b><span>Alpha Startup · Lisbona</span></li></ul>
    <div class="ll-cta">
      <a class="ll-store" href="https://vibesout.com" target="_blank" rel="noopener"><svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm1 14.93V15h-2v1.93A8 8 0 0 1 4.07 13H6v-2H4.07A8 8 0 0 1 11 4.07V6h2V4.07A8 8 0 0 1 19.93 11H18v2h1.93A8 8 0 0 1 13 16.93z"/></svg><span><small>Scopri il prodotto</small>vibesout.com ↗</span></a>
      <a class="ll-follow" href="https://www.instagram.com/danilo.mastropaolo" target="_blank" rel="noopener">Segui il percorso su Instagram, @danilo.mastropaolo</a>
    </div>
  </div>
</section>

<!-- 6 · MY STACK (GSAP ScrollTrigger Kinetic Section) -->
<section class="stack gs-stack-sec torn" id="stack" aria-label="Il mio stack tecnologico">
  <div id="gsapStackMount"></div>
</section>

<!-- 7 · HOW I WORK -->
<section class="process torn" id="process" aria-label="Come lavoro">
  <div class="wrap">
    <div class="sec-head">
      <p class="kicker">${STAR_SVG}Come lavoro</p>
      <h2>Parto dal <span class="hl b-mint" id="procHl">problema,</span> consegno in settimane.</h2>
      <p>Dal primo messaggio al go-live: un solo interlocutore, tempi certi e zero burocrazia.</p>
    </div>
    <div class="proc-line" id="procLine">
      <svg id="procSvg" aria-hidden="true"><path class="ln-bg" id="procBg"/><path id="procFg" stroke="#13233A"/></svg>
    </div>
  </div>
</section>

<!-- 8 · FUORI DAL CODICE (Board originale con 3D Event Badge) -->
<section class="life torn torn-bot" id="life" aria-label="La mia scrivania">
  <div class="wrap">
    <div class="sec-head">
      <p class="kicker">${STAR_SVG}Fuori dal codice</p>
      <h2>La mia <span class="hl b-coral" id="lifeHl">scrivania.</span></h2>
      <p>Nella vita reale sono super disordinato e la mia scrivania è sempre in disordine — se vuoi puoi spostare ogni cosa (anche il joystick!) e riordinarla tu. Tranne il badge, quello è fissato e può solo penzolare.</p>
    </div>
    <div class="desk" id="desk">
      <div class="item about pinned p2" style="left:22%;top:20px;--r:1.2deg;--pc:#2A7BD1">
        <p class="ab-k">Dietro i progetti</p>
        <h4>Non solo righe di codice.</h4>
        <b>Cosa mi muove ogni giorno</b>
        <ul>
          <li>Trasformare un’idea grezza in un’azienda che gira da sola</li>
          <li>Video, motion graphics, brand identity e prodotti fisici IoT</li>
          <li>Gestione aziendale a 360°, vendite e relazioni internazionali</li>
          <li>Amante del networking: mi sto specializzando in gestione delle vendite e tecniche di comunicazione per costruire reti di contatti reali</li>
          <li>Imparare velocemente sul campo, sempre in beta</li>
        </ul>
        <b>Quando stacco dal monitor</b>
        <ul>
          <li>Viaggiare, conoscere il mondo e scoprire altre culture</li>
          <li>Aprire la testa tra nuove città, persone e prospettive</li>
        </ul>
      </div>

      <!-- 3D Interactive Event Badge (React Bits Lanyard) -->
      <div class="badge3d-slot" id="eventBadgeSlot" aria-label="Badge 3D interattivo Web Summit">
        <span class="badge3d-pin" aria-hidden="true"></span>
        <div id="eventBadgeMount" class="badge3d-canvas"></div>
        <span class="badge3d-tag">Trascina e fai oscillare il badge 3D ↕</span>
      </div>

      <figure class="item polaroid pinned pol-sm pc1" style="left:59%;top:500px;--r:3.5deg;--pc:#E4402A;width:172px;margin:0"><img src="/danilo-stage.jpg" alt="Danilo Mastropaolo durante lo speech sul palco Startup Showcase al Web Summit" loading="lazy"><figcaption>Startup Showcase · Speech sul palco</figcaption></figure>
      <figure class="item polaroid pinned pol-sm pc2" style="left:2%;top:430px;--r:-3.5deg;--pc:#7B5CD6;width:174px;margin:0"><img src="/danilo-websummit.jpg" alt="Danilo Mastropaolo al Night Summit del Web Summit di Lisbona" loading="lazy"><figcaption>Web Summit · Night Summit Lisbona</figcaption></figure>
      <figure class="item polaroid pinned pol-sm pc3" style="left:19%;top:480px;--r:2.5deg;--pc:#2E9E6B;width:172px;margin:0"><img src="/danilo-photo-2.jpg" alt="Badge Alpha Startup di Danilo davanti al palco principale del Web Summit" loading="lazy"><figcaption>Badge Alpha Startup · Web Summit</figcaption></figure>

      <div class="item vinyl p5" style="left:38%;top:480px;--r:-2.5deg" tabindex="0" title="Clicca per riprodurre Beat It — Michael Jackson">
        <div class="vn-sleeve vn-cover">
          <img src="/sounds/beat-it-cover.jpg" alt="Copertina Thriller — Beat It, Michael Jackson" loading="lazy" />
          <div class="vn-cap"><b>Beat It</b><small>Michael Jackson</small></div>
        </div>
        <div class="vn-disc"><i></i></div>
        <span>colonna sonora</span>
        <div class="vn-ask" role="dialog" aria-label="Musica di sottofondo"><b>Metti su Beat It?</b><a href="#music" id="vinylPlay">Riproduci Beat It ♪</a><button type="button" class="vn-x" aria-label="Chiudi">×</button></div>
      </div>

      <div class="item note note-emerson taped p17" style="--sc:#FFF2A6;left:74%;top:570px;--r:-2.4deg;width:248px;color:#13233A">
        «Ridere spesso e di gusto; ottenere il rispetto di persone intelligenti e l’affetto dei bambini; prestare orecchio alle lodi di critici sinceri e sopportare i tradimenti di falsi amici; apprezzare la bellezza; scorgere negli altri gli aspetti positivi; lasciare il mondo un pochino migliore, si tratti di un bambino guarito, di un’aiuola o del riscatto di una condizione sociale; sapere che anche una sola esistenza è stata più lieta per il fatto che tu sei esistito. Ecco, questo è avere successo.»
        <small>Ralph Waldo Emerson</small>
      </div>

      <div class="item ticket pinned p7" style="left:4%;top:770px;--r:2.5deg;--pc:#D71920">
        <div class="tk-main">
          <div class="tk-top"><span class="tk-air">ALPHA STARTUP</span><small>Web Summit</small></div>
          <div class="tk-route"><div><b>CB</b><span>Campobasso</span></div><i><svg viewBox="0 0 24 24"><path d="M2 13l8-1 4-8h2l-2 8 6 1 2-3h2l-1 4 1 4h-2l-2-3-6 1 2 8h-2l-4-8-8-1z"/></svg></i><div><b>LIS</b><span>Lisbona</span></div></div>
          <div class="tk-meta"><span><small>Speaker</small>Danilo M.</span><span><small>Program</small>Alpha</span><span><small>Base</small>Campobasso</span></div>
        </div>
        <div class="tk-stub"><small>CB ⇄ LIS</small><i class="tk-bar"></i></div>
      </div>

      <a class="item arcade-joy pinned p18" href="https://vibesout.com/games" target="_blank" rel="noopener" style="left:47%;top:740px;--r:-2.5deg;--pc:#D0FF71" aria-label="Gioca con me su VibesOut Games">
        <span class="aj-led"><i aria-hidden="true"></i>PLAYER 1 READY</span>
        <div class="aj-body">
          <svg class="aj-svg" viewBox="0 0 110 86" aria-hidden="true">
            <rect x="6" y="46" width="98" height="34" rx="10" fill="#182234" stroke="#334155" stroke-width="2.5"/>
            <rect x="11" y="50" width="88" height="24" rx="7" fill="#0F172A"/>
            <ellipse cx="38" cy="59" rx="14" ry="7" fill="#1E293B" stroke="#475569" stroke-width="1.5"/>
            <g class="aj-stick">
              <rect x="34.5" y="23" width="7" height="36" rx="3.5" fill="url(#ajShaft)"/>
              <circle cx="38" cy="18" r="14" fill="url(#ajBall)"/>
              <ellipse cx="33" cy="13" rx="4.2" ry="2.6" transform="rotate(-28 33 13)" fill="rgba(255,255,255,0.65)"/>
            </g>
            <circle cx="71" cy="60" r="8" fill="#D0FF71" stroke="#0F172A" stroke-width="2"/>
            <circle cx="88" cy="56" r="7" fill="#38BDF8" stroke="#0F172A" stroke-width="2"/>
            <defs>
              <linearGradient id="ajShaft" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stop-color="#94A3B8"/>
                <stop offset="50%" stop-color="#F8FAFC"/>
                <stop offset="100%" stop-color="#64748B"/>
              </linearGradient>
              <radialGradient id="ajBall" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stop-color="#FF7A63"/>
                <stop offset="55%" stop-color="#E4402A"/>
                <stop offset="100%" stop-color="#8B180B"/>
              </radialGradient>
            </defs>
          </svg>
          <div class="aj-copy">
            <b>Gioca con me!</b>
            <small>VibesOut Games ↗</small>
          </div>
        </div>
      </a>

      <!-- Web Summit: seconda fila della bacheca -->
      <figure class="item polaroid pinned pol-sm" style="left:12%;top:985px;--r:-3deg;--pc:#E4402A;width:200px;margin:0"><img src="/web-summit-1.webp" alt="Lo stand VibesOut allo Startup Showcase del Web Summit, con il cartello Alpha A2-25" style="object-position:50% 50%" loading="lazy"><figcaption>Lo stand · A2-25</figcaption></figure>
      <figure class="item polaroid pinned pol-sm" style="left:41%;top:980px;--r:-2deg;--pc:#2E9E6B;width:200px;margin:0"><img src="/web-summit-4.webp" alt="Lo schermo dello stand VibesOut con la scritta Ask VibesAI. It knows." style="object-position:40% 50%" loading="lazy"><figcaption>Ask VibesAI. It knows.</figcaption></figure>
      <figure class="item polaroid pinned pol-sm" style="left:70%;top:1005px;--r:3.5deg;--pc:#F2B705;width:200px;margin:0"><img src="/web-summit-2.webp" alt="Danilo Mastropaolo parla con due visitatrici allo stand al Web Summit" style="object-position:50% 30%" loading="lazy"><figcaption>Due chiacchiere allo stand</figcaption></figure>

      <p class="desk-hint">la mia scrivania è sempre in disordine — riordinala tu spostando tutto (tranne il badge, quello penzola e basta ;)</p>
    </div>
  </div>
</section>

<!-- 9 · SAY HI (AirMail 3D Globe Postcard + WhatsApp + Mechanical Keycaps) -->
<section class="hello" id="hello" aria-label="Contatti e collaborazioni">
  <img class="skyimg" src="/restyle/sky.svg" alt="">
  <div class="wrap inner">
    <p class="kicker hello-kicker">${STAR_SVG}Contatti &amp; Collaborazioni</p>
    <h2>Vuoi collaborare? <span class="rq" style="--b:${BRUSH_SUN}" id="helloRq">Scrivimi qui.</span></h2>
    <p>Hai un progetto, un sito, un’app, automazioni AI o una partnership in mente? Compila la cartolina qui sotto per mandarmi un’email diretta (atterra a Campobasso e ti rispondo entro 24 ore) oppure scrivimi subito su WhatsApp.</p>

    <div class="wa-cta-wrap">
      <a class="wa-cta" href="https://wa.me/393911016506?text=Ciao%20Danilo%2C%20ti%20scrivo%20dal%20tuo%20portfolio%20per%20collaborare!" target="_blank" rel="noopener">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2m5.81 13.97c-.24.68-1.42 1.3-1.97 1.38-.51.08-1.15.11-1.85-.11-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.29-5.06-4.49-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.37.79-.37.2 0 .39.01.56.01.18.01.43-.07.67.51.24.59.84 2.05.91 2.2.07.15.12.32.02.52-.1.2-.15.32-.3.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.3.77 1.27 1.66 2.06 1.14 1.02 2.1 1.33 2.4 1.48.3.15.47.12.64-.07.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.97.3.15.5.22.57.34.07.12.07.72-.17 1.4z"/></svg>
        <span>Scrivimi su WhatsApp · +39 391 101 6506 ↗</span>
      </a>
    </div>

    <!-- 3D Globe + Origami AirMail Email Sender -->
    <div id="airMailMount"></div>

    <div class="keys-mat" id="keysMat">
      <p class="keys-hint">oppure usa direttamente la tua tastiera: <kbd>M</kbd> <kbd>I</kbd> <kbd>L</kbd> <kbd>G</kbd> <kbd>V</kbd></p>
      <div class="keys">
        <div class="kw"><span></span><a class="key" data-k="m" href="mailto:danilo.mastropaolo05@gmail.com" style="--kc:#EA4335;--kd:#A92A20" aria-label="Scrivimi via email"><span class="cap"><i>M</i><svg viewBox="0 0 24 24"><path fill="#fff" d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z"/></svg></span></a>
          <p class="knote dn"><svg viewBox="0 0 40 30" aria-hidden="true"><path d="M30 26C26 16 20 8 12 4M12 4l2 8M12 4l8 1"/></svg>Progetti, idee o un saluto.<br><span class="mailrow"><span id="mailText">danilo.mastropaolo05@gmail.com</span><button id="copy" type="button" aria-label="Copia email" title="Copia email"><svg class="i-copy" viewBox="0 0 24 24"><rect x="8.5" y="8.5" width="11.5" height="11.5" rx="3"/><path d="M15.5 8.5V6.5a2.5 2.5 0 0 0-2.5-2.5H6.5A2.5 2.5 0 0 0 4 6.5V13a2.5 2.5 0 0 0 2.5 2.5h2"/></svg><svg class="i-ok" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg></button></span></p>
        </div>

        <div class="kw"><p class="knote up">Dietro le quinte &amp; build.<br>@danilo.mastropaolo<svg viewBox="0 0 40 30" aria-hidden="true"><path d="M10 4C16 12 20 18 22 26M22 26l-7-4M22 26l3-8"/></svg></p><a class="key" data-k="i" href="https://www.instagram.com/danilo.mastropaolo" target="_blank" rel="noopener" style="--kc:#DD2A7B;--kd:#8A1E57;--kbg:linear-gradient(40deg, #F9A13A, #EE2A7B 45%, #8134AF 80%, #515BD4)" aria-label="Instagram"><span class="cap"><i>I</i><svg viewBox="0 0 24 24"><path fill="#fff" d="M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077"/></svg></span></a><span></span></div>

        <div class="kw"><span></span><a class="key" data-k="l" href="https://www.linkedin.com/in/danilo-mastropaolo-3a4498355" target="_blank" rel="noopener" style="--kc:#0A66C2;--kd:#063F7A" aria-label="LinkedIn"><span class="cap"><i>L</i><svg viewBox="0 0 24 24"><path fill="#fff" d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg></span></a>
          <p class="knote dn"><svg viewBox="0 0 40 30" aria-hidden="true"><path d="M20 26C20 18 20 10 20 4M20 4l-5 7M20 4l5 7"/></svg>Esperienze, progetti<br>e network.</p>
        </div>

        <div class="kw"><p class="knote up">Codice, repository<br>e open source.<svg viewBox="0 0 40 30" aria-hidden="true"><path d="M10 4C16 12 20 18 22 26M22 26l-7-4M22 26l3-8"/></svg></p><a class="key" data-k="g" href="https://github.com/danymastro" target="_blank" rel="noopener" style="--kc:#24292F;--kd:#0D1117" aria-label="GitHub"><span class="cap"><i>G</i><svg viewBox="0 0 24 24"><path fill="#fff" d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg></span></a><span></span></div>

        <div class="kw"><span></span><a class="key" data-k="v" href="https://vibesout.com" target="_blank" rel="noopener" style="--kc:#D0FF71;--kd:#84B823;--kfg:#13233A" aria-label="VibesOut"><span class="cap"><i>V</i><svg viewBox="0 0 24 24"><path d="M4.5 5.5L12 19.5L19.5 5.5" fill="none" stroke="#13233A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></span></a>
          <p class="knote dn"><svg viewBox="0 0 40 30" aria-hidden="true"><path d="M20 26C20 18 20 10 20 4M20 4l-5 7M20 4l5 7"/></svg>La mia startup,<br>VibesOut.</p>
        </div>
      </div>
    </div>
  </div>
  <div class="clouds-foot" id="cloudsFoot" aria-hidden="true">
    <img src="/restyle/cloud.svg" alt="" style="left:-14%;width:min(62%, 760px)" data-sp=".18">
    <img src="/restyle/cloud.svg" alt="" style="right:-16%;width:min(66%, 800px);transform:scaleX(-1)" data-sp=".28" data-f="1">
    <img class="front" src="/restyle/cloud.svg" alt="" style="left:50%;margin-left:max(-35%, -430px);width:min(70%, 860px);bottom:-18vh" data-sp=".1">
  </div>
</section>
</main>
`;

const PAGE_HTML = localizeHtml(PAGE_HTML_SRC, PAGE_EN);

export function App() {
  const initializedRef = useRef(false);
  const [mounts, setMounts] = useState<{
    stack: HTMLElement | null;
    badge: HTMLElement | null;
    airmail: HTMLElement | null;
    folders: HTMLElement | null;
  }>({ stack: null, badge: null, airmail: null, folders: null });

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    initRestyleEngine();
    document.getElementById('langBtn')?.addEventListener('click', switchLang);
    setMounts({
      stack: document.getElementById('gsapStackMount'),
      badge: document.getElementById('eventBadgeMount'),
      airmail: document.getElementById('airMailMount'),
      folders: document.getElementById('brandFolderMount'),
    });
  }, []);

  return (
    <>
      <div dangerouslySetInnerHTML={{ __html: PAGE_HTML }} />
      {mounts.stack && createPortal(<GsapStackSection />, mounts.stack)}
      {mounts.folders && createPortal(<SafeBoundary><ProjectsBinder /></SafeBoundary>, mounts.folders)}
      {mounts.badge &&
        createPortal(
          <SafeBoundary>
            <Suspense fallback={null}>
              <DaniloLanyard />
            </Suspense>
          </SafeBoundary>,
          mounts.badge
        )}
      {mounts.airmail &&
        createPortal(
          <SafeBoundary>
            <Suspense fallback={null}>
              <AirMailContact />
            </Suspense>
          </SafeBoundary>,
          mounts.airmail
        )}
    </>
  );
}

export default App;
