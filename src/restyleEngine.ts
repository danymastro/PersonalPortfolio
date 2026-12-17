// @ts-nocheck
import Lenis from 'lenis';
import { EN, T, mergeEn } from './i18n/site';
import { EN_PLACES, EN_STOPS, EN_WORK, EN_PROC } from './i18n/enEngine';

export function initRestyleEngine(): void {
  const $ = (s: string, r: ParentNode = document) => r.querySelector(s);
  const $$ = (s: string, r: ParentNode = document) => [...r.querySelectorAll(s)];
  const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ss = (t: number) => {
    t = clamp(t);
    return t * t * (3 - 2 * t);
  };
  const range = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hoverable = matchMedia('(hover: hover)').matches;
  /* device "low-end": touch primary or few CPU cores → we trim the heavy map effects (mobile/Android lag) */
  const lowEnd = matchMedia('(pointer: coarse)').matches || (navigator.hardwareConcurrency || 8) <= 4;

  const LI = 'https://www.linkedin.com/in/danilo-mastropaolo-3a4498355';
  const IG = 'https://www.instagram.com/danilo.mastropaolo';
  const GH = 'https://github.com/danymastro';
  const VO = 'https://vibesout.com';
  const EMAIL = 'danilo.mastropaolo05@gmail.com';

  /* ---------- content: Danilo Mastropaolo ---------- */
  const PLACES = {
    vibesout: {
      c: '#65A30D',
      side: 'left',
      tag: 'Startup · 2024 → oggi · Sul mercato',
      t: 'VibesOut',
      r: 'Founder & Full-Stack Engineer',
      h: 'Il social layer degli eventi reali, portato sul mercato a 21 anni.',
      st: [
        'Ho iniziato a lavorare a <b>VibesOut</b> a 19 anni e a 21 anni l’ho portata ufficialmente sul mercato: vedi chi c’è a un evento, connetti con le persone prima di arrivare e vivi la serata invece di scorrerla.',
        'A ottobre 2026 siamo stati selezionati nell’<b>Alpha Startup Program del Web Summit di Lisbona</b>, dove oltre alle Mentor Hours ho tenuto uno <b>speech sul palco allo Startup Showcase</b>.'
      ],
      n: [
        ['iOS & Android', 'app sul mercato'],
        ['Web Summit', 'Alpha Startup · Lisbona']
      ],
      photos: [
        ['/danilo-stage.jpg', 'Speech sul palco · Startup Showcase'],
        ['/danilo-websummit.jpg', 'Web Summit Lisbona'],
        ['/danilo-photo-2.jpg', 'Alpha Startup Program']
      ],
      j: 6,
      cs: 'vibesout',
      csL: 'Apri case study'
    },
    me: {
      c: '#F2B705',
      side: 'right',
      tag: 'Su di me',
      t: 'Hey, sono Danilo',
      r: 'Classe 2005 · Builder 360° · Founder di VibesOut',
      h: 'Trasformo problemi in soluzioni vere.',
      st: [],
      fun: [
        [
          'Percorso',
          '#2F7FD8',
          [
            ['A 5 anni masterizzavo CD', 'Gli amici di mio padre mi pagavano per i CD della macchina.'],
            ['ITIS Marconi → UniMol', 'Programmazione a 15 anni, primi siti a 16, Frontend Dev & Informatica a 18.'],
            ['Web Summit Lisbona 2026', 'Alpha Startup Program, Mentor Hours e speech sul palco allo Startup Showcase.']
          ]
        ],
        [
          'Cosa produco',
          '#65A30D',
          [
            ['Codice & Automazioni AI', 'Piattaforme web, app, gestionali e sistemi per rendere automatica un’azienda.'],
            ['Video, Grafiche & Brand', 'Motion graphics 3D, reel, loghi e identità visive complete.'],
            ['Gestione aziendale 360°', 'Dall’idea al mercato, fino alla gestione dei rapporti internazionali.']
          ]
        ],
        [
          'Off the clock',
          '#F97316',
          [
            ['Il mio barboncino nano red', 'Il miglior compagno di terrazza a Campobasso.'],
            ['Viaggi & prospettive', 'Da Campobasso a Lisbona, Londra, Nord Europa e USA.'],
            ['Musica lo-fi & 40 tab aperte', 'Curiosità cronica: se si può costruire, lo costruisco.']
          ]
        ]
      ],
      n: [
        ['5 anni', 'primo progetto al PC'],
        ['360°', 'dall’idea al mercato']
      ],
      j: 0,
      photos: [
        ['/danilo-profile.jpg', 'Danilo Mastropaolo'],
        ['/danilo-stage.jpg', 'Sul palco al Web Summit'],
        ['/danilo-websummit.jpg', 'Web Summit Lisbona']
      ],
      links: true,
      about: true
    }
  };

  const ICONS = {
    cap: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5"/><path d="M22 9v6"/>',
    code: '<path d="M8 6l-6 6 6 6M16 6l6 6-6 6M14 4l-4 16"/>',
    plane: '<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>',
    pin: '<path d="M12 22s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
    ticket: '<path d="M3 7a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-3a2 2 0 0 0 0-4z"/><path d="M14 5v14" stroke-dasharray="2 2"/>',
    bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21a2 2 0 0 0 4 0"/>',
    heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3"/>',
    check: '<path d="M5 12.5l4 4L19 7"/>',
    phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
    bulb: '<path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>',
    rocket: '<path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2"/><path d="M9 15l-3-3c1-4 5-9 12-9 0 7-5 11-9 12z"/><circle cx="15" cy="9" r="1.5"/>',
    pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    in: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>',
    ig: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    cpu: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
    arrowR: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowL: '<path d="M19 12H5M11 6l-6 6 6 6"/>'
  };

  const STOPS = [
    {
      id: 'nascita',
      when: '11 Maggio 2005',
      place: 'Campobasso',
      icon: 'pin',
      c: '#16A34A',
      at: [400, 1420],
      lift: 170,
      name: 'Nato a Campobasso',
      title: 'Tutto inizia l’11 maggio 2005.',
      txt: 'Nasco a <b>Campobasso</b> l’11 maggio 2005. Fin da piccolissimo la curiosità per computer, musica e tecnologia diventa il filo conduttore di ogni mia giornata.',
      photos: [],
      pois: [[-160, -100, 'pin', 'Campobasso · 11 maggio 2005']]
    },
    {
      id: 'cd',
      when: '2010 · 5 anni',
      place: 'Campobasso',
      icon: 'bulb',
      c: '#F59E0B',
      at: [960, 960],
      lift: 165,
      name: 'CD masterizzati a 5 anni',
      title: 'A 5 anni il mio primo “business” al PC.',
      txt: 'Già all’età di <b>5 anni</b> masterizzavo CD e producevo cose al computer: gli amici di mio padre mi pagavano per preparare i CD per la macchina. Lì ho capito quanto mi piaceva creare cose utili per gli altri.',
      photos: [],
      pois: [[155, 85, 'bulb', 'Pagato a 5 anni per masterizzare CD!']]
    },
    {
      id: 'marconi',
      when: '2020 · 15 anni',
      place: 'ITIS Guglielmo Marconi · CB',
      icon: 'code',
      c: '#2563EB',
      at: [1520, 1320],
      lift: 175,
      name: 'ITIS G. Marconi',
      title: 'A 15 anni entro nel mondo del codice.',
      txt: 'Mi affaccio alla programmazione e, iscritto al corso di <b>Informatica dell’ITIS Guglielmo Marconi di Campobasso</b>, entro completamente in questo mondo senza più voltarmi indietro.',
      photos: [],
      pois: [[160, 90, 'code', 'Corso di Informatica · ITIS Guglielmo Marconi']]
    },
    {
      id: 'primisiti',
      when: '2021 · 16 anni',
      place: 'Online',
      icon: 'pen',
      c: '#7B5CD6',
      at: [2080, 880],
      lift: 170,
      name: 'Primi siti web',
      title: 'A 16 anni pubblico i primi siti web.',
      txt: 'Non mi bastava studiare la teoria: a soli <b>16 anni</b> pubblicavo già i miei primi siti web reali online, unendo codice, design, video e grafiche.',
      photos: [],
      pois: [[155, 90, 'pen', 'Primi siti web pubblicati a 16 anni']]
    },
    {
      id: 'frontend',
      when: '2023 · 18 anni',
      place: 'Lavoro & UniMol Pesche',
      icon: 'cap',
      c: '#0284C7',
      at: [2640, 1400],
      lift: 185,
      name: 'Frontend Dev & UniMol',
      title: 'Tirocinio da Frontend Developer e Informatica a Pesche.',
      txt: 'Finita la scuola a <b>18 anni</b> inizio subito a lavorare come tirocinante <b>Frontend Developer</b>, e nel frattempo mi iscrivo all’<b>Università degli Studi del Molise (Polo di Pesche)</b> al corso di Informatica.',
      photos: [],
      pois: [[155, 100, 'cap', 'Frontend Developer + Informatica @ UniMol']]
    },
    {
      id: 'vibesout_start',
      when: '2024 · 19 anni',
      place: 'Startup Mode',
      icon: 'gear',
      c: '#65A30D',
      at: [3260, 1000],
      lift: 185,
      name: 'Nasce VibesOut',
      title: 'A 19 anni inizio a costruire VibesOut.',
      txt: 'A <b>19 anni</b> inizio a lavorare a <b>VibesOut</b>: il social layer degli eventi reali. Progetto architettura, app mobile, backend, brand identity e motion da zero.',
      photos: [],
      pois: [[160, 100, 'gear', 'Dalla prima riga di codice al prodotto']]
    },
    {
      id: 'vibesout_launch',
      when: '2026 · 21 anni',
      place: 'Sul mercato',
      icon: 'rocket',
      c: '#10B981',
      at: [3820, 1460],
      lift: 195,
      name: 'VibesOut sul mercato',
      title: 'A 21 anni porto VibesOut sul mercato.',
      txt: 'A <b>21 anni</b> metto ufficialmente <b>VibesOut sul mercato</b>: app attiva, utenti reali, iterazione continua e infrastruttura pronta a scalare.',
      stats: [
        ['21 anni', 'lancio sul mercato'],
        ['100%', 'costruita end-to-end']
      ],
      work: 'vibesout',
      photos: [],
      pois: [[155, 100, 'rocket', 'VibesOut lanciata sul mercato a 21 anni']]
    },
    {
      id: 'websummit',
      when: 'Ottobre 2026',
      place: 'Lisbona · Web Summit',
      icon: 'plane',
      c: '#E1306C',
      at: [4380, 940],
      lift: 210,
      name: 'Web Summit · Alpha Startup',
      title: 'Alpha Startup Program & Speech sul palco a Lisbona.',
      txt: 'A <b>ottobre 2026</b> vengo selezionato nell’<b>Alpha Startup Program del Web Summit di Lisbona</b>: oltre alle Mentor Hours riesco a fare lo <b>Startup Showcase</b>, tenendo uno <b>speech sul palco</b> davanti a founder e investitori internazionali.',
      stats: [
        ['Alpha', 'Startup Program'],
        ['On Stage', 'Startup Showcase Speech']
      ],
      photos: [
        ['/danilo-websummit.jpg', 'Web Summit Lisbona'],
        ['/danilo-stage.jpg', 'Speech sul palco · Startup Showcase'],
        ['/danilo-photo-2.jpg', 'Alpha Startup Badge']
      ],
      pois: [[155, 100, 'plane', 'Startup Showcase · Speech sul palco a Lisbona']]
    },
    {
      id: 'oggi',
      when: 'Oggi',
      place: '360° · Internazionale',
      icon: 'key',
      c: '#F97316',
      at: [4940, 1260],
      lift: 190,
      name: 'Vendite, Networking & Visione 360°',
      title: 'Gestione aziendale, vendite e networking internazionale.',
      txt: 'Oggi sono in continua crescita sulla <b>gestione aziendale a 360°</b>: dall’idea al prodotto sul mercato, fino ai <b>rapporti internazionali</b>. Sono un vero <b>amante del networking</b> e mi sto specializzando in <b>gestione delle vendite</b> e <b>tecniche di comunicazione</b> per costruire reti di contatti e collaborazioni ad alto impatto.',
      share: true,
      photos: [],
      pois: [
        [-90, 110, 'in', 'LinkedIn', LI, '#0A66C2'],
        [90, 110, 'ig', 'Instagram', IG, '#E1306C']
      ]
    }
  ];

  const WORK = [
    {
      id: 'vibesout',
      bg: 'radial-gradient(120% 80% at 15% 0%, #E7FFAA 0%, transparent 55%), radial-gradient(90% 70% at 100% 100%, #15803D 0%, transparent 60%), linear-gradient(165deg, #A3E635, #16A34A)',
      glow: '#84CC16',
      face: ['big', 'iOS & Web', 'Social layer eventi'],
      name: 'VibesOut',
      co: 'Startup · Founder',
      t: '#ECFCCB',
      c: '#65A30D',
      icon: 'rocket',
      cs: 'https://vibesout.com',
      csLabel: 'Visita vibesout.com',
      status: 'Live su iOS, Android & Web',
      pitch: 'Il social layer degli eventi reali: vedi chi c’è, connetti con le persone prima di arrivare e vivi la serata invece di scorrerla.',
      meta: [
        ['Ruolo', 'Founder · Full-Stack · Prodotto & Brand'],
        ['Anno', '2025 – Presente'],
        ['Stack', 'Next.js, React Native, Node.js, PostgreSQL, Cloudflare, Expo']
      ],
      problem:
        'Costruire da zero un prodotto social completo — app mobile nativa, backend real-time, moderazione, notifiche push e sito web — con le risorse agili di una startup agli inizi.',
      did: [
        'Ideazione del concept, architettura dati PostgreSQL e API real-time Node.js',
        'Sviluppo completo dell’app mobile cross-platform su iOS e Android con React Native & Expo',
        'Design dell’identità visiva, sito web in Next.js e animazione 3D/motion della mascotte',
        'Infrastruttura edge su Cloudflare per latenza minima e scalabilità',
        'Iterazione continua guidata dai feedback reali degli utenti agli eventi'
      ],
      res: [
        ['iOS & Android', 'app pubblicata e attiva sugli store'],
        ['100%', 'sviluppata end-to-end da una sola mano'],
        ['Real-time', 'sincronizzazione eventi e connessioni'],
        ['Web Summit', 'presentata a Lisbona']
      ],
      shots: ['/danilo-stage.jpg', '/danilo-websummit.jpg']
    },
    {
      id: 'mopass',
      bg: 'radial-gradient(120% 80% at 15% 0%, #E7FFAA 0%, transparent 55%), radial-gradient(90% 70% at 100% 100%, #15803D 0%, transparent 60%), linear-gradient(165deg, #D0FF71, #22C55E)',
      glow: '#84CC16',
      face: ['mid', 'Molise', 'Bus & VibesRide'],
      name: 'MoPass',
      co: 'Ecosistema VibesOut · Web App',
      t: '#ECFCCB',
      c: '#4D7C0F',
      icon: 'pin',
      cs: 'https://mopass.app',
      csLabel: 'Apri mopass.app',
      status: 'Live (Fase pilota)',
      pitch: 'Autobus e passaggi in auto in Molise, in un posto solo: via i PDF sparsi per gli orari e carpooling organizzato per le serate verso gli eventi.',
      meta: [
        ['Ruolo', 'Founder & Full-Stack Engineer'],
        ['Anno', '2026'],
        ['Stack', 'React, TypeScript, OpenStreetMap, VibesOut Auth, Cloudflare']
      ],
      problem:
        'In Molise chi doveva prendere un autobus era costretto a cercare tra PDF disorganizzati e siti diversi per capire orari e linee, senza mai sapere con certezza come tornare. In più, la sera molte persone restavano bloccate senza mezzi per questioni logistiche.',
      did: [
        'Aggregazione degli orari pubblici (fase pilota: Campobasso e linee regionali) in un’unica ricerca istantanea con controllo del ritorno («Posso tornare?»)',
        'Mappa interattiva delle fermate vicine su dati OpenStreetMap senza bisogno di login per consultare le corse',
        'Integrazione di VibesRide per offrire o prenotare passaggi in auto condivisi verso eventi e serate con sola condivisione delle spese',
        'Collegamento nativo con l’account VibesOut e chat dedicata solo quando si pubblica o prenota un passaggio'
      ],
      res: [
        ['Zero PDF', 'orari e linee in un’unica ricerca'],
        ['VibesRide', 'passaggi in auto per le serate'],
        ['Open', 'consultazione orari senza account']
      ],
      shots: ['/projects/mopass.webp']
    },
    {
      id: 'budokan',
      bg: 'radial-gradient(120% 80% at 15% 0%, #FFC9A8 0%, transparent 55%), radial-gradient(90% 70% at 100% 100%, #C2410C 0%, transparent 60%), linear-gradient(165deg, #FB923C, #EA580C)',
      glow: '#F97316',
      logo: '/budokan-logo.png',
      face: ['big', '360°', 'Gestionale + CMS'],
      name: 'Budokan Karate',
      co: 'Piattaforma & Gestionale',
      t: '#FFEDD5',
      c: '#EA580C',
      icon: 'key',
      cs: 'https://karatecampobasso.it/',
      csLabel: 'Vedi live',
      status: 'Prodotto live',
      pitch: 'Gestionale completo per la società sportiva unito a un CMS nativo e una UI del sito progettata interamente su misura.',
      meta: [
        ['Ruolo', 'Full-Stack Developer · Progettazione & Sviluppo'],
        ['Anno', '2026'],
        ['Stack', 'Next.js, Gestionale Societario, CMS Nativo, Cloudflare']
      ],
      problem:
        'L’amministrazione della società sportiva — atleti, iscrizioni, rinnovi, certificati medici, scadenze e comunicazioni — era frammentata e richiedeva ore di lavoro manuale ogni settimana.',
      did: [
        'Progettazione del modello dati e gestionale centralizzato per anagrafica atleti e scadenze mediche',
        'Creazione di un CMS nativo per pubblicare in autonomia news, gare, risultati e gallerie fotografiche',
        'Interfaccia grafica del sito disegnata su misura sull’identità storica della società',
        'Deploy su Cloudflare Workers con tempi di risposta istantanei e zero manutenzione server'
      ],
      res: [
        ['1 pannello', 'unica fonte di verità per la società'],
        ['CMS Nativo', 'aggiornamenti autonomi in pochi secondi'],
        ['Edge', 'hosting Cloudflare ad altissima velocità']
      ],
      shots: ['/budokan-hero.jpg', '/budokan-preview.png']
    },
    {
      id: 'dottordifonza',
      bg: 'radial-gradient(110% 70% at 10% 0%, #A7F3D0 0%, transparent 55%), radial-gradient(90% 80% at 100% 100%, #047857 0%, transparent 60%), linear-gradient(165deg, #34D399, #059669)',
      glow: '#10B981',
      face: ['mid', 'DFD Studio', 'Fitness & Longevity'],
      name: 'Dottor Di Fonza',
      co: 'Sito Web & Booking',
      t: '#D1FAE5',
      c: '#059669',
      icon: 'heart',
      cs: 'https://dottordifonza.com',
      csLabel: 'Visita dottordifonza.com',
      status: 'Prodotto live',
      pitch: 'La piattaforma web del DFD Studio: fitness, longevity, educazione alimentare e prenotazione consulenze con coaching integrato.',
      meta: [
        ['Ruolo', 'Full-Stack Developer · Design & Sviluppo'],
        ['Anno', '2026'],
        ['Stack', 'Next.js, Coaching Booking, CMS, Cloudflare']
      ],
      problem:
        'Tradurre un servizio umano e scientifico — allenamento, nutrizione e longevità — in un’esperienza digitale credibile, elegante e immediata da prenotare.',
      did: [
        'Architettura informativa orientata alla fiducia: pacchetti chiari, recensioni reali e pubblicazioni scientifiche',
        'Flusso di prenotazione consulenze integrato e CTA contestuali su ogni sezione',
        'Ottimizzazione Core Web Vitals, SEO tecnica e dati strutturati per massimizzare i contatti organici'
      ],
      res: [
        ['Conversion', 'percorso chiaro dalla visita al booking'],
        ['SEO Ready', 'struttura editoriale e dati strutturati'],
        ['Full-Stack', 'dal design al dominio live']
      ],
      shots: ['/dottordifonza-preview.jpg']
    },
    {
      id: 'ai-agents',
      bg: 'radial-gradient(110% 80% at 0% 0%, #DDD6FE 0%, transparent 55%), radial-gradient(100% 80% at 100% 100%, #4338CA 0%, transparent 60%), linear-gradient(150deg, #A78BFA, #6366F1 55%, #4F46E5)',
      glow: '#8B5CF6',
      face: ['big', '24/7', 'Automazioni & AI'],
      name: 'AI Call Center & Agents',
      co: 'Soluzioni AI · Aziende',
      t: '#EDE9FE',
      c: '#6366F1',
      icon: 'cpu',
      cs: 'mailto:danilo.mastropaolo05@gmail.com?subject=Automazione%20AI',
      csLabel: 'Richiedi una demo',
      status: 'Soluzione su misura',
      pitch: 'Centralini intelligenti e agenti AI sui processi interni: rispondono 24/7, qualificano i contatti e aggiornano il gestionale.',
      meta: [
        ['Ruolo', 'AI Systems Architect & Full-Stack Dev'],
        ['Tempi', '2 – 5 settimane'],
        ['Stack', 'LLM Agents, Voice AI, RAG, CRM Webhooks, Cloudflare']
      ],
      problem:
        'Team bloccati al telefono, copia-incolla manuale tra Excel, WhatsApp e email, e ore perse ogni giorno in attività ripetitive che non generano valore.',
      did: [
        'Agenti vocali e chat attivi 24/7 con qualifica automatica e passaggio immediato all’operatore umano',
        'Trascrizioni, riassunti ed estrazione dati strutturati inviati automaticamente nel CRM',
        'Dashboard live su chiamate, code, log e controlli per mantenere sempre il presidio umano'
      ],
      res: [
        ['24/7', 'copertura continua senza chiamate perse'],
        ['3–5 sett.', 'dal brief al sistema operativo'],
        ['Zero', 'copia-incolla manuale tra sistemi']
      ],
      shots: []
    },
    {
      id: 'spotdiary',
      bg: 'radial-gradient(110% 70% at 15% 0%, #BAE6FD 0%, transparent 55%), radial-gradient(90% 70% at 100% 100%, #1D4ED8 0%, transparent 60%), linear-gradient(165deg, #38BDF8, #2563EB)',
      glow: '#38BDF8',
      face: ['mid', 'Nuovo paradigma.', 'Progetto Riservato · iOS'],
      name: 'SpotDiary',
      co: 'Progetto Proprietario · iOS',
      t: '#E0F2FE',
      c: '#0284C7',
      icon: 'pin',
      cs: 'mailto:danilo.mastropaolo05@gmail.com?subject=SpotDiary%20Early%20Access',
      csLabel: 'Chiedi early access',
      status: 'In sviluppo riservato',
      pitch: 'Un nuovo modo di custodire i ricordi: il diario personale si trasforma in una nuova dimensione viva e condivisa.',
      meta: [
        ['Ruolo', 'Founder & Full-Stack Engineer'],
        ['Piattaforma', 'iOS'],
        ['Stato', 'In sviluppo attivo (stealth)']
      ],
      problem:
        'I ricordi digitali finiscono sepolti in rullini infiniti e archivi statici che nessuno riapre mai.',
      did: [
        'Esplorazione di un nuovo paradigma tra diario intimo e interazione sociale',
        'Prototipazione rapida iOS con attenzione ossessiva a fluidità, gesture e privacy',
        'Sviluppo riservato — nessun dettaglio tecnico pubblico fino al lancio ufficiale'
      ],
      res: [],
      wins: [
        'Esperienza iOS nativa progettata da zero',
        'Nuovo formato tra diario personale e social',
        'Privacy-first by design'
      ],
      goals: [
        ['Stealth', 'in sviluppo attivo'],
        ['2026', 'lancio previsto']
      ],
      shots: []
    }
  ];

  const PROC = [
    ['Chiamata 30 min', 'Capiamo il problema, zero fuffa.', '#FFD23F'],
    ['Piano & prezzo fisso', 'Rilasci chiari, nessuna sorpresa.', '#9FD3FF'],
    ['Prototipo in 7 giorni', 'Subito qualcosa da cliccare.', '#FFB4A0'],
    ['Build full-stack', 'UI, API, DB e automazioni AI.', '#D9CCFF'],
    ['Sprint visibili', 'Un link aggiornato ogni settimana.', '#BDEBC0'],
    ['Deploy sull’edge', 'Cloudflare, DNS, SSL e CI/CD.', '#FFD23F'],
    ['Handover tuo 100%', 'Codice, docs e supporto inclusi.', '#9FD3FF']
  ];

  if (EN) { mergeEn(PLACES, EN_PLACES); mergeEn(STOPS, EN_STOPS); mergeEn(WORK, EN_WORK); mergeEn(PROC, EN_PROC); }

  /* ---------- smooth scroll ---------- */
  const lenis =
    !reduce && innerWidth >= 860 && !matchMedia('(pointer: coarse)').matches
      ? new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.9 })
      : null;
  const Y = () => (lenis ? lenis.scroll : window.scrollY);
  const HW: Record<string, number> = {};
  const goTo = (y: number, dur = 0) => {
    for (const k in HW) delete HW[k];
    return lenis
      ? lenis.scrollTo(y, dur ? { duration: dur, easing: (t: number) => 1 - Math.pow(1 - t, 4) } : { immediate: true, force: true })
      : scrollTo({ top: y, behavior: dur && !reduce ? 'smooth' : 'auto' });
  };
  const DONE: Record<string, number> = {};
  const held = (k: string, y: number, resetAt: number) => {
    if (y <= resetAt || HW[k] === undefined) HW[k] = y;
    else HW[k] = Math.max(HW[k], y);
    return HW[k];
  };
  const top = (el: Element) => el.getBoundingClientRect().top + window.scrollY;

  let vw = innerWidth,
    vh = innerHeight,
    mobile = vw < 860;
  const DIMW = () => (document.documentElement.dataset.theme === 'dark' ? 0.34 : 0.13);
  addEventListener('themechange', () => {
    lastQ = -1;
    llLit = -1;
  });

  /* =========================================================
     1 · THE VALLEY
     ========================================================= */
  /* Header v2 (collage). Metti false per riavere la valle 3D originale. */
  const HERO_V2 = true;
  const heroScrim = $('#heroScrim'),
    stage = $('#stage'),
    cam = $('#cam'),
    scene = $('#scene'),
    valley = $('#top');
  const layers = $$('.ly', scene).map((el) => ({ el, d: +el.dataset.d || 0, t: '' }));
  const chips = document.createElement('div'),
    heroCopy = $('#heroCopy'),
    places = document.createElement('div'),
    cue = $('#cue'),
    hint = $('#hint'),
    sheet = $('#sheet');
  const shade = $('#shade');
  let SW = 0,
    SH = 0,
    baseX = 0,
    baseY = 0,
    ax = 0.5,
    vTop = 0,
    vRange = 1,
    pV = 0;
  const cur = { x: 0, y: 0, s: 1, ok: false },
    ptr = { x: 0, y: 0, sx: 0, sy: 0 };
  let focusId: string | null = null,
    rate = 2;

  let cueT = 0;
  const cueArm = (wait = 1500) => {
    clearTimeout(cueT);
    cueT = window.setTimeout(() => {
      if (pV < 0.002 && !focusId && !document.hidden) cue.classList.add('idle');
    }, wait);
  };
  ['scroll', 'wheel', 'keydown', 'touchstart'].forEach((ev) => addEventListener(ev, () => cueArm(), { passive: true }));
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) cueArm();
  });
  cueArm(Math.max(0, 3500));

  const AR = 16 / 9,
    PAR = [0, 0];
  const SPOT = {
    vibesout: [0.83, 0.34, 0.12, 0.13],
    me: [0.38, 0.74, 0.18, 0.18]
  };
  const glc = $('#glPlate');
  let lastDraw = [0, 0, 0],
    glKey = '',
    nightLoad = null,
    nightReady = false,
    nf = 0,
    gl = null,
    glU = null,
    glReady = false,
    fa = 0,
    hspot = SPOT.vibesout;
  const gain = (e: number, d: number) => 1 + e * (0.02 + d * 0.12);

  setTimeout(function initGL() {
    if (HERO_V2) return;
    if (matchMedia('(max-width: 859px)').matches) {
      addEventListener('resize', () => {
        if (!gl && innerWidth >= 860) initGL();
      });
      return;
    }
    let g;
    try {
      g = glc.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    } catch (_) {}
    if (!g) return;
    const sh = (t, src) => {
      const o = g.createShader(t);
      g.shaderSource(o, src);
      g.compileShader(o);
      if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o));
      return o;
    };
    try {
      const pr = g.createProgram();
      g.attachShader(
        pr,
        sh(
          g.VERTEX_SHADER,
          `#version 300 es
in vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }`
        )
      );
      g.attachShader(
        pr,
        sh(
          g.FRAGMENT_SHADER,
          `#version 300 es
precision highp float;
uniform sampler2D uTex, uTexN, uDep; uniform vec2 uRes, uSize, uOff; uniform vec3 uCam; uniform float uE, uDpr, uFocus, uNight, uDim; uniform vec4 uSpot;
out vec4 o;
const vec2 F = vec2(.52, .58);
float gn(float d) { return 1. + uE * (.02 + d * .12); }
void main() {
  vec2 css = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;
  vec2 uv = ((css - uCam.xy) / uCam.z) / uSize;
  float edge = min(min(uv.x, 1. - uv.x), min(uv.y, 1. - uv.y));
  vec2 off = uOff * smoothstep(0., .05, edge);
  vec2 c = uv;
  for (int i = 0; i < 3; i++) { float d = texture(uDep, clamp(c, 0., 1.)).r; c = F + (uv - off * (d - .45) - F) / gn(d); }
  vec2 oo = max(max(-c, c - 1.), 0.);
  vec2 mc = 1. - abs(1. - mod(c, 2.));
  float od = max(oo.x, oo.y), bias = clamp(od * 40., 0., 2.6);
  vec3 col = textureLod(uTex, mc, bias).rgb;
  if (uNight > .001) col = mix(col, textureLod(uTexN, mc, bias).rgb, uNight);
  col *= 1. - .35 * smoothstep(0., .1, od);
  float m = 1. - smoothstep(.58, 1., length((c - uSpot.xy) / uSpot.zw));
  float l = dot(col, vec3(.299, .587, .114));
  vec3 dim = mix(vec3(l), col, .55) * uDim, lit = mix(vec3(l), col, 1.12) * 1.06;
  col = mix(col, mix(dim, lit, m), uFocus);
  o = vec4(col, 1.);
}`
        )
      );
      g.linkProgram(pr);
      if (!g.getProgramParameter(pr, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(pr));
      g.useProgram(pr);
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
      g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
      const a = g.getAttribLocation(pr, 'p');
      g.enableVertexAttribArray(a);
      g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
      glU = {};
      ['uTex', 'uTexN', 'uDep', 'uRes', 'uSize', 'uOff', 'uCam', 'uE', 'uDpr', 'uFocus', 'uNight', 'uSpot', 'uDim'].forEach(
        (n) => (glU[n] = g.getUniformLocation(pr, n))
      );
      const load = (src, unit, mips) =>
        fetch(src)
          .then((r) => r.blob())
          .then((b) => createImageBitmap(b, { imageOrientation: 'none', premultiplyAlpha: 'none' }))
          .then((bm) => {
            const t = g.createTexture();
            g.activeTexture(g.TEXTURE0 + unit);
            g.bindTexture(g.TEXTURE_2D, t);
            g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, bm);
            g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
            g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
            g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
            if (mips) {
              g.generateMipmap(g.TEXTURE_2D);
              g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
              const an = g.getExtension('EXT_texture_filter_anisotropic');
              if (an) g.texParameterf(g.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, g.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
            } else g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
            bm.close && bm.close();
          });
      g.uniform1i(glU.uTex, 0);
      g.uniform1i(glU.uDep, 1);
      g.uniform1i(glU.uTexN, 2);
      gl = g;
      Promise.all([load('/restyle/campobasso-day.jpg', 0, true), load('/restyle/campobasso-depth.png', 1, false)])
        .then(() => {
          glReady = true;
          sizeGL();
          glKey = '';
          drawGL(lastDraw[0], lastDraw[1], lastDraw[2], 0.016);
          glc.classList.add('on');
          requestAnimationFrame(() => requestAnimationFrame(() => scene.classList.add('gl')));
          const wantN = () => {
            if (nightLoad) return;
            nightLoad = load('/restyle/campobasso-night.jpg', 2, true)
              .then(() => {
                nightReady = true;
                glc.classList.add('nt');
                glKey = '';
                drawGL(lastDraw[0], lastDraw[1], lastDraw[2], 0.016);
              })
              .catch(() => {});
          };
          if (document.documentElement.dataset.theme === 'dark') wantN();
          else setTimeout(() => (window.requestIdleCallback || ((f) => f()))(wantN, { timeout: 4000 }), 4500);
          addEventListener('themechange', () => {
            wantN();
            if (glReady && !mobile) {
              glKey = '';
              drawGL(lastDraw[0], lastDraw[1], lastDraw[2], 0.016);
            }
          });
        })
        .catch(() => {
          gl = null;
        });
    } catch (_) {
      gl = null;
    }
  }, 1400);

  function sizeGL() {
    const dpr = Math.max(1, Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(2.2e6 / (vw * vh)))),
      w = Math.round(vw * dpr),
      h = Math.round(vh * dpr);
    if (glc.width !== w || glc.height !== h) {
      glc.width = w;
      glc.height = h;
      gl.viewport(0, 0, w, h);
      glKey = '';
    }
  }
  function drawGL(e, px, py, dt) {
    if (!gl || !glReady || mobile) return;
    const dpr = glc.width / vw;
    fa += ((focusId ? 1 : 0) - fa) * (reduce ? 1 : clamp(dt * 3.2));
    const nt = nightReady && document.documentElement.dataset.theme === 'dark' ? 1 : 0;
    nf = reduce || document.startViewTransition ? nt : nf + (nt - nf) * clamp(dt * 3);
    lastDraw = [e, px, py];
    if (focusId && SPOT[focusId]) hspot = SPOT[focusId];
    const key = [cur.x, cur.y, cur.s, SW, px, py, e, fa, nf, glc.width, glc.height, hspot[0], hspot[1]].map((v) => v.toFixed(3)).join();
    if (key === glKey) return;
    glKey = key;
    gl.uniform2f(glU.uRes, glc.width, glc.height);
    gl.uniform1f(glU.uDpr, dpr);
    gl.uniform3f(glU.uCam, cur.x, cur.y, cur.s);
    gl.uniform2f(glU.uSize, SW, SH);
    gl.uniform2f(glU.uOff, -px * PAR[0] * (1 - fa), -py * PAR[1] * (1 - fa) * (SW / SH));
    gl.uniform1f(glU.uE, e);
    gl.uniform1f(glU.uFocus, fa);
    gl.uniform1f(glU.uNight, nf);
    gl.uniform4f(glU.uSpot, hspot[0], hspot[1], hspot[2], hspot[3]);
    gl.uniform1f(glU.uDim, 0.86);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function fitCopy() {
    if (mobile || !heroCopy) {
      if (heroCopy) heroCopy.style.removeProperty('--hs');
      return;
    }
    const tags = $$('.pin[data-id]', scene)
      .filter((p) => !p.classList.contains('rpin'))
      .map((p) => {
        const b = $('b', p),
          x = baseX + (parseFloat(p.style.left) / 100) * SW,
          y = baseY + (parseFloat(p.style.top) / 100) * SH;
        return { l: x - b.offsetWidth / 2 - 8, r: x + b.offsetWidth / 2 + 8, t: y - b.offsetHeight - 30, b: y };
      });
    let hs = 1;
    heroCopy.style.setProperty('--hs', '1');
    for (let i = 0; i < 8 && hs > 0.55; i++) {
      const o = (e) => ({
        l: heroCopy.offsetLeft + e.offsetLeft,
        t: heroCopy.offsetTop + e.offsetTop,
        r: heroCopy.offsetLeft + e.offsetLeft + e.offsetWidth,
        b: heroCopy.offsetTop + e.offsetTop + e.offsetHeight
      });
      const boxes = [$('.hey', heroCopy), ...$$('h1 .ln > span', heroCopy), $('.sub', heroCopy)].filter((e) => e && e.offsetWidth).map(o);
      if (!tags.some((t) => boxes.some((r) => r.l < t.r && r.r > t.l && r.t < t.b && r.b > t.t))) break;
      hs = Math.max(0.55, hs * 0.94);
      heroCopy.style.setProperty('--hs', hs.toFixed(3));
    }
  }
  function layoutValley() {
    SW = mobile ? vw * 1.14 : Math.min(vw, vh * AR);
    SH = mobile ? (SW * 944) / 1680 : SW / AR;
    cam.style.width = SW + 'px';
    cam.style.height = SH + 'px';
    if (mobile) ax = clamp(ax, 0, 1);
    baseX = (vw - SW) * (mobile ? ax : 0.5);
    baseY = mobile ? vh - SH - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--navh')) || 92) * 0.55 : (vh - SH) * 0.5;
    if (gl) sizeGL();
    fitCopy();
    if (mobile && !cur.ok) cur.s = 1;
    vTop = top(valley);
    vRange = Math.max(1, valley.offsetHeight - vh);
    if (!cur.ok) {
      cur.x = baseX - (cur.s - 1) * SW * 0.5;
      cur.y = baseY - (cur.s - 1) * SH * 0.55;
      cur.ok = true;
    }
  }
  const fit = (v, size, lo) => (size >= lo ? Math.min(0, Math.max(lo - size, v)) : (lo - size) / 2);
  const clampCam = (o) => {
    o.x = fit(o.x, o.s * SW, vw);
    o.y = fit(o.y, o.s * SH, vh);
    return o;
  };
  function focusCam(id) {
    const r = $(`.hot[data-id="${id}"]`, scene);
    const fx = (parseFloat(r.style.left) + parseFloat(r.style.width) / 2) / 100,
      fy = (parseFloat(r.style.top) + parseFloat(r.style.height) / 2) / 100;
    const s = mobile ? 1.9 : 1.32,
      P = PLACES[id];
    const sx = mobile ? vw * 0.5 : P.side === 'left' ? vw * 0.68 : vw * 0.32,
      sy = mobile ? vh * 0.2 : vh * 0.52;
    if (mobile) return { x: clamp(sx - s * fx * SW, vw - s * SW, 0), y: sy - s * fy * SH, s };
    return clampCam({ x: sx - s * fx * SW, y: sy - s * fy * SH, s });
  }

  function fillSheet(id) {
    const P = PLACES[id],
      S = STOPS[P.j];
    sheet.style.setProperty('--c', P.c);
    $('#s-tag').textContent = P.tag;
    $('#s-t').textContent = P.t;
    $('#s-r').textContent = P.r;
    $('#s-l').textContent = P.h;
    $('#s-d').innerHTML = P.st.map((t) => `<p>${t}</p>`).join('');
    $('#s-d').hidden = !P.st.length;
    const fun = P.fun || [];
    $('#s-f').innerHTML = fun.length
      ? `<div class="sf-tabs" role="tablist">${fun
          .map(([t, c], k) => `<button type="button" role="tab" data-ft="${k}" style="--fc:${c}" aria-selected="${!k}">${t}</button>`)
          .join('')}</div>` +
        fun
          .map(
            ([, c, items], k) =>
              `<ul class="sf-pane" data-fp="${k}" style="--fc:${c}"${k ? ' hidden' : ''}>${items.map(([b, t]) => `<li><b>${b}</b><span>${t}</span></li>`).join('')}</ul>`
          )
          .join('')
      : '';
    $('#s-f').hidden = !fun.length;
    $('#s-n').innerHTML = P.n.map(([b, s]) => `<li><b>${b}</b><span>${s}</span></li>`).join('');
    const ph = P.photos || (S && S.photos) || [];
    $('#s-p').innerHTML = ph.length
      ? `<p>Galleria</p><div style="--n:${ph.length}">${ph
          .map(
            ([src, cap], k) =>
              `<button type="button" class="jc-ph" data-sg="${k}" aria-label="${T('Apri foto', 'Open photo')}: ${cap}" style="--r:${[-3, 2, -1.5][k % 3]}deg"><span class="ph${
                src ? '' : ' empty'
              }">${src ? `<img src="${src}" alt="" loading="lazy">` : `<svg viewBox="0 0 24 24">${ICONS.camera}</svg>`}</span><small>${cap}</small></button>`
          )
          .join('')}</div>`
      : '';
    $('#s-p').hidden = !ph.length;
    $('#s-n').hidden = !P.n.length;
    const cta = P.links
      ? `<a class="s-link" href="${LI}" target="_blank" rel="noopener"><i style="background:#0A66C2"><svg viewBox="0 0 24 24">${ICONS.in}</svg></i>LinkedIn</a><a class="s-link" href="${IG}" target="_blank" rel="noopener"><i style="background:linear-gradient(45deg,#F58529,#DD2A7B,#8134AF)"><svg viewBox="0 0 24 24">${ICONS.ig}</svg></i>Instagram</a><a class="s-link" href="mailto:${EMAIL}"><i style="background:#EA4335"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="#fff" stroke-width="2"/><path d="M3.5 6.5L12 13l8.5-6.5" fill="none" stroke="#fff" stroke-width="2"/></svg></i>Email</a>`
      : P.cs
      ? `<button type="button" class="btn btn-ink s-cta" data-case="${P.cs}">${P.csL} <span aria-hidden="true">→</span></button>`
      : '';
    $('#s-row').innerHTML = cta;
    $('#s-row').hidden = !cta;
  }

  function focus(id) {
    if (!PLACES[id] || pV > 0.04) {
      if (PLACES[id]) {
        goTo(vTop);
        setTimeout(() => focus(id), 900);
      }
      return;
    }
    if (focusId === id) return;
    stage.classList.add('still');
    focusId = id;
    rate = 3;
    fillSheet(id);
    sheet.classList.toggle('left', PLACES[id].side === 'left');
    sheet.classList.add('on');
    scene.classList.add('focusing');
    layers.forEach((L) => {
      const on = L.el.dataset.id === id;
      L.el.classList.toggle('on', on);
      L.el.classList.toggle('lift', on);
    });
    $$('.pin, #places button').forEach((b) => b.classList.toggle('on', b.dataset.id === id));
    heroCopy.style.opacity = '0';
    hint.style.opacity = '0';
    chips.style.opacity = '0';
  }
  function unfocus() {
    if (!focusId) return;
    stage.classList.remove('still');
    focusId = null;
    rate = 2.6;
    sheet.classList.remove('on');
    scene.classList.remove('focusing');
    layers.forEach((L) => L.el.classList.remove('on', 'lift'));
    $$('.pin, #places button').forEach((b) => b.classList.remove('on'));
    heroCopy.style.opacity = '';
    hint.style.opacity = '';
    chips.style.opacity = '';
  }
  $$('.hot, .pin:not(.rpin)', scene).forEach((el) => {
    const pinFor = $(`.pin[data-id="${el.dataset.id}"]`, scene);
    el.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') pinFor.classList.add('hov');
    });
    el.addEventListener('pointerleave', () => pinFor.classList.remove('hov'));
    el.addEventListener('click', () => focus(el.dataset.id));
  });
  places.id = 'places';
  places.className = 'places';
  places.setAttribute('aria-label', T('Luoghi nella valle', 'Places in the valley'));
  places.innerHTML = Object.entries(PLACES)
    .map(([id, P]) => `<button type="button" data-id="${id}" style="--c:${P.c}">${id === 'me' ? 'Danilo' : P.t.replace(/,.*/, '')}</button>`)
    .join('');
  stage.appendChild(places);
  $$('#places button').forEach((b) => b.addEventListener('click', () => (focusId === b.dataset.id ? unfocus() : focus(b.dataset.id))));
  $('#s-x').addEventListener('click', unfocus);
  sheet.addEventListener(
    'wheel',
    (e) => {
      const up = e.deltaY < 0,
        atTop = sheet.scrollTop <= 0,
        end = sheet.scrollTop + sheet.clientHeight >= sheet.scrollHeight - 1;
      if ((up && atTop) || (!up && end)) e.preventDefault();
    },
    { passive: false }
  );
  sheet.addEventListener('click', (e) => {
    const ft = e.target.closest('[data-ft]');
    if (ft) {
      const k = ft.dataset.ft;
      $$('[data-ft]', sheet).forEach((b) => b.setAttribute('aria-selected', String(b === ft)));
      $$('[data-fp]', sheet).forEach((u) => (u.hidden = u.dataset.fp !== k));
      return;
    }
    const g = e.target.closest('[data-sg]');
    if (g && focusId) {
      const P = PLACES[focusId];
      openLB(P.j, +g.dataset.sg, P.photos && { c: P.c, when: P.tag, place: 'galleria', title: P.t, photos: P.photos });
      return;
    }
    const c = e.target.closest('[data-case]');
    if (c) openCaseAt(c.dataset.case, c);
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') unfocus();
  });
  stage.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') {
      ptr.x = (e.clientX / vw) * 2 - 1;
      ptr.y = (e.clientY / vh) * 2 - 1;
    }
  });
  stage.addEventListener('click', (e) => {
    if (focusId && !e.target.closest('.hot, .pin, .sheet, .places')) unfocus();
  });

  // mobile portrait pins
  (() => {
    const ov = document.createElement('div');
    ov.className = 'ph-pins';
    const SPOTS = [
      ['vibesout', 82, 35, 'r'],
      ['me', 34, 66.5, 'l']
    ];
    ov.innerHTML = SPOTS.map(([id, x, y, a]) => {
      const p = $(`.pin[data-id="${id}"]`, scene);
      if (!p) return '';
      const c = p.cloneNode(true);
      $$('.hint', c).forEach((h) => h.remove());
      c.classList.add('ph-pin');
      if (a) c.classList.add(a);
      c.style.left = x + '%';
      c.style.top = y + '%';
      return c.outerHTML;
    }).join('');
    $('.ph-hero', stage).after(ov);
    $$('.ph-pin[data-id]', ov).forEach((b) =>
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        focusId === b.dataset.id ? unfocus() : focus(b.dataset.id);
      })
    );
    const clear = () => {
      const t = $('.hero-copy', stage);
      if (!t || innerWidth >= 860) return;
      const lim = t.getBoundingClientRect().bottom + 6;
      $$('.ph-pin', ov).forEach((p) => {
        p.classList.remove('down');
        if (p.dataset.id === 'vibesout' || p.getBoundingClientRect().top < lim) p.classList.add('down');
      });
      const nav = [...document.querySelectorAll('nav')].find((n) => {
        const r = n.getBoundingClientRect();
        return r.height && r.top > innerHeight * 0.6;
      });
      const floor = (nav ? nav.getBoundingClientRect().top : innerHeight - 92) - 12;
      $$('.ph-pin', ov).forEach((p) => {
        p.style.translate = '';
        const r = p.getBoundingClientRect(),
          over = r.bottom - floor,
          dx = Math.round(Math.min(0, innerWidth - 10 - r.right) + Math.max(0, 10 - r.left));
        if (over > 0 || dx) p.style.translate = `${dx}px ${over > 0 ? -Math.ceil(over) : 0}px`;
      });
    };
    addEventListener('resize', clear);
    addEventListener('load', clear);
    setTimeout(clear, 900);
    setTimeout(clear, 2000);
    if (window.visualViewport) visualViewport.addEventListener('resize', clear);
  })();

  let drag0 = null;
  stage.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' && mobile && !focusId) drag0 = { x: e.clientX, ax };
  });
  stage.addEventListener('pointermove', (e) => {
    if (drag0) {
      ax = clamp(drag0.ax - (e.clientX - drag0.x) / Math.max(1, SW - vw));
      baseX = (vw - SW) * ax;
    }
  });
  addEventListener('pointerup', () => (drag0 = null));
  setTimeout(() => stage.classList.add('ready'), 2600);
  if (!hoverable) hint.innerHTML = hint.innerHTML.replace(T('clicca un luogo', 'click a place'), T('tocca un luogo', 'tap a place'));

  const phHero = $('.ph-hero');
  function frameValley(dt, y) {
    if (HERO_V2) return;
    pV = clamp((y - vTop) / Math.max(1, vRange));
    if (focusId && pV > 0.04) unfocus();
    /* phones: the hero isn't pinned, so drive the same fade-out from the real scroll */
    if (mobile) pV = clamp(scrollY / (vh * 0.9));
    const e = ss(pV);
    rate += ((focusId ? 3 : 2.2) - rate) * clamp(dt);
    if (mobile && phHero) {
      phHero.style.transform = `translate3d(0, ${(e * 36).toFixed(1)}px, 0) scale(${(1 + e * 0.08).toFixed(3)})`;
      phHero.style.opacity = (1 - range(pV, 0.15, 0.85)).toFixed(3);
    }
    const T = focusId ? focusCam(focusId) : { x: baseX, y: baseY, s: 1 };
    const k = reduce ? 1 : 1 - Math.exp(-dt * rate);
    cur.x += (T.x - cur.x) * k;
    cur.y += (T.y - cur.y) * k;
    cur.s += (T.s - cur.s) * k;
    ptr.sx += (ptr.x - ptr.sx) * clamp(dt * 1.6);
    ptr.sy += (ptr.y - ptr.sy) * clamp(dt * 1.6);

    const ct = `translate3d(${cur.x.toFixed(2)}px, ${cur.y.toFixed(2)}px, 0) scale(${cur.s.toFixed(4)})`;
    if (ct !== frameValley.ct) {
      frameValley.ct = ct;
      cam.style.transform = ct;
      cam.style.setProperty('--ps', Math.pow(cur.s, -0.75).toFixed(3));
    }
    const fl = pV > 0.03;
    if (fl !== frameValley.fl) {
      frameValley.fl = fl;
      cam.classList.toggle('flying', fl);
    }
    const px = reduce ? 0 : ptr.sx,
      py = reduce ? 0 : ptr.sy;
    for (const L of layers) {
      const d = L.d,
        sc = gain(e, d),
        kk = (d - 0.45) * (1 - fa);
      const lt = `translate3d(${(-px * PAR[0] * kk * SW).toFixed(1)}px, ${(-py * PAR[1] * kk * SW).toFixed(1)}px, 0) scale(${sc.toFixed(4)})`;
      if (lt !== L.t) {
        L.t = lt;
        L.el.style.transform = lt;
      }
    }
    drawGL(e, px, py, dt);
    const t = range(pV, 0.02, 0.3);
    heroCopy.style.transform = `translate3d(0, ${(mobile ? 0 : -t * vh * 0.35).toFixed(1)}px, 0)`;
    if (!focusId) heroCopy.style.opacity = (1 - t * 1.2).toFixed(3);
    heroScrim.style.opacity = focusId ? '0' : Math.max(0, 1 - t * 1.2).toFixed(3);
    places.style.opacity = pV > 0.002 ? (1 - range(pV, 0.0, 0.08)).toFixed(3) : '';
    places.style.pointerEvents = pV > 0.06 ? 'none' : '';
    if ((pV > 0.002 || focusId) && cue.classList.contains('idle')) cue.classList.remove('idle');
    shade.style.opacity = range(pV, 0.25, 0.65).toFixed(3);
    if (!focusId) {
      const fo = 1 - range(pV, 0.0, 0.12);
      chips.style.opacity = pV > 0.002 ? fo.toFixed(3) : '';
      hint.style.opacity = pV > 0.002 ? fo.toFixed(3) : '';
    }
  }

  /* =========================================================
     2 · HOW I GOT HERE
     ========================================================= */
  const tell = $('#tell'),
    tellBox = $('#tellBox'),
    story = $('#story'),
    svgD = $('#doodles');
  const words = [],
    marks = [];
  (function split(node, mark) {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const f = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((tok) => {
          if (!tok) return;
          if (/^\s+$/.test(tok)) {
            f.appendChild(document.createTextNode(tok));
            return;
          }
          const s = document.createElement('span');
          s.className = 'w';
          s.textContent = tok;
          f.appendChild(s);
          words.push({ el: s, mark });
        });
        n.replaceWith(f);
      } else if (n.classList && n.classList.contains('hl')) {
        const m = { el: n, last: 0, dd: n.dataset.dd, paths: [] };
        marks.push(m);
        split(n, m);
      }
    });
  })(tell, null);
  words.forEach((w, i) => {
    if (w.mark) w.mark.last = i;
  });
  const stickies = $$('.sticky', tellBox);
  let sTop = 0,
    sRange = 1;

  const rnd = (
    (a) => () =>
      (a = (a * 16807) % 2147483647) / 2147483647
  )(7);
  function roughEllipse(cx, cy, rx, ry) {
    let d = '';
    const n = 36,
      turns = 1.12,
      st = -0.4;
    for (let i = 0; i <= n; i++) {
      const t = st + (i / n) * Math.PI * 2 * turns,
        j = 1 + (rnd() - 0.5) * 0.06 + (i / n) * 0.05;
      const x = cx + Math.cos(t) * rx * j,
        y = cy + Math.sin(t) * ry * j;
      d += (i ? ' L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
    }
    return d;
  }
  function buildDoodles() {
    const B = tellBox.getBoundingClientRect();
    svgD.innerHTML = '';
    svgD.setAttribute('viewBox', `0 0 ${B.width} ${B.height}`);
    const add = (d, color, w, m) => {
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d', d);
      p.setAttribute('stroke', color);
      p.setAttribute('stroke-width', w);
      svgD.appendChild(p);
      const L = p.getTotalLength();
      p.style.strokeDasharray = String(L);
      p.style.strokeDashoffset = String(L);
      m.paths.push({ p, L });
    };
    const rectOf = (m) => {
      const rs = [...m.el.getClientRects()];
      const r = rs[rs.length - 1];
      return { x: r.left - B.left, y: r.top - B.top, w: r.width, h: r.height, first: rs[0] };
    };
    marks.forEach((m) => {
      m.paths = [];
      const r = rectOf(m);
      const sw = mobile ? 2.6 : 3.5;
      if (m.dd === 'circle') {
        const rs = [...m.el.getClientRects()];
        const x0 = Math.min(...rs.map((q) => q.left)) - B.left,
          x1 = Math.max(...rs.map((q) => q.right)) - B.left,
          y0 = Math.min(...rs.map((q) => q.top)) - B.top,
          y1 = Math.max(...rs.map((q) => q.bottom)) - B.top;
        const padX = mobile ? 10 : 18;
        const padY = mobile ? 7 : 12;
        add(roughEllipse((x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2 + padX, (y1 - y0) / 2 + padY), '#FF6B4A', mobile ? 3 : 4, m);
      } else if (m.dd === 'gear') {
        const cx = r.x + r.w + (mobile ? 4 : 8),
          cy = r.y - (mobile ? 4 : 6),
          R = Math.max(mobile ? 10 : 14, r.h * (mobile ? 0.24 : 0.28));
        let d = '';
        for (let i = 0; i <= 48; i++) {
          const t = (i / 48) * Math.PI * 2,
            rr = R * (i % 6 < 3 ? 1 : 0.78);
          d += (i ? ' L' : 'M') + (cx + Math.cos(t) * rr).toFixed(1) + ' ' + (cy + Math.sin(t) * rr).toFixed(1);
        }
        add(d, '#13233A', mobile ? 2.4 : 3, m);
        add(roughEllipse(cx, cy, R * 0.35, R * 0.35), '#13233A', mobile ? 2.4 : 3, m);
      } else if (m.dd === 'under') {
        const y = r.y + r.h - 2;
        let d = `M${r.x} ${y}`;
        const seg = mobile ? 18 : 26;
        for (let x = r.x; x < r.x + r.w; x += seg) d += ` q ${seg / 2} ${(x / seg) % 2 ? 7 : -7} ${seg} 0`;
        add(d, '#13233A', sw, m);
      } else if (m.dd === 'stars') {
        const sx = r.x + r.w + (mobile ? 6 : 14),
          sy = r.y + 4,
          sc = mobile ? 0.72 : 1,
          star = (x, y, s) =>
            `M${x} ${y - s}L${x} ${y + s}M${x - s} ${y}L${x + s} ${y}M${x - s * 0.6} ${y - s * 0.6}L${x + s * 0.6} ${y + s * 0.6}M${x + s * 0.6} ${y - s * 0.6}L${x - s * 0.6} ${y + s * 0.6}`;
        add(star(sx + 8 * sc, sy + 5 * sc, 13 * sc), '#FF6B4A', sw, m);
        add(star(sx + 30 * sc, sy - 14 * sc, 8 * sc), '#2F7FD8', mobile ? 2.4 : 3, m);
        add(star(sx + 4 * sc, sy - 20 * sc, 6 * sc), '#13233A', mobile ? 2 : 2.5, m);
      } else if (m.dd === 'scribble') {
        const y = r.y + r.h * 0.98;
        add(
          `M${r.x - 4} ${y} C ${r.x + r.w * 0.3} ${y + 8}, ${r.x + r.w * 0.6} ${y - 5}, ${r.x + r.w + 6} ${y + 4} M${r.x + 3} ${y + 10} C ${r.x + r.w * 0.4} ${y + 14}, ${r.x + r.w * 0.7} ${y + 5}, ${r.x + r.w} ${y + 12}`,
          '#FF6B4A',
          sw,
          m
        );
      }
    });
  }
  const PLAY = {};
  function playIn(el, k, ms) {
    if (!PLAY[k]) {
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.8 && r.bottom > 0) PLAY[k] = performance.now();
      else return 0;
    }
    return clamp((performance.now() - PLAY[k]) / ms);
  }
  function layoutStory() {
    sTop = top(story);
    sRange = Math.max(1, story.offsetHeight - vh);
    const dk = Math.round(tellBox.offsetWidth) + 'x' + Math.round(tellBox.offsetHeight) + ':' + words.length;
    if (dk !== layoutStory.dk) {
      layoutStory.dk = dk;
      buildDoodles();
      lastQ = -1;
    }
  }
  let lastQ = -1;
  function frameStory() {
    const q = playIn(tell, 'st', 2800);
    if (Math.abs(q - lastQ) < 0.001) return;
    lastQ = q;
    const lit = q * words.length * 1.05;
    const b0 = DIMW();
    words.forEach((w, i) => {
      w.el.style.opacity = (b0 + (1 - b0) * clamp(lit - i)).toFixed(3);
    });
    marks.forEach((m) => {
      const on = lit >= m.last + 1;
      m.el.classList.toggle('on', on);
      const t = clamp((lit - m.last - 1) / 3);
      m.paths.forEach((P, k) => {
        const tt = clamp(t * m.paths.length - k);
        P.p.style.strokeDashoffset = (P.L * (1 - ss(tt))).toFixed(1);
      });
    });
    stickies.forEach((s) => {
      if (q >= +s.dataset.at) s.classList.add('in');
    });
    const mh = $('#moveHint');
    if (q > 0.8 && !mh.classList.contains('in')) placeHint();
    mh.classList.toggle('in', q > 0.8);
  }
  function placeHint() {
    const mh = $('#moveHint'),
      note = stickies[0];
    if (!mh || !note) return;
    mh.style.left = note.offsetLeft - mh.offsetWidth + 16 + 'px';
    mh.style.top = note.offsetTop + note.offsetHeight * 0.72 - mh.offsetHeight / 2 + 'px';
  }
  addEventListener('resize', () => {
    if ($('#moveHint').classList.contains('in')) placeHint();
  });
  function draggable(el, onMove) {
    let s = null;
    el.addEventListener('pointerdown', (e) => {
      if (e.target.closest('a, button')) return;
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      el.classList.add('drag');
      const cs = getComputedStyle(el);
      s = { x: e.clientX, y: e.clientY, tx: parseFloat(cs.getPropertyValue('--tx')) || 0, ty: parseFloat(cs.getPropertyValue('--ty')) || 0 };
      el.style.zIndex = ++draggable.z;
    });
    el.addEventListener('pointermove', (e) => {
      if (!s) return;
      el.style.setProperty('--tx', s.tx + e.clientX - s.x + 'px');
      el.style.setProperty('--ty', s.ty + e.clientY - s.y + 'px');
      el.dataset.moved = '1';
      onMove && onMove();
    });
    const end = () => {
      s = null;
      el.classList.remove('drag');
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
  }
  draggable.z = 10;
  stickies.forEach((s) => {
    draggable(s);
    s.addEventListener('pointerdown', () => $('#moveHint').classList.add('done'), { once: true });
  });
  $$('.item', $('#desk')).forEach((el) => {
    el.style.transform = 'translate(var(--tx,0), var(--ty,0)) rotate(var(--r,0deg))';
    draggable(el);
    if (el.classList.contains('arcade-joy')) {
      let a0 = null;
      let moved = false;
      el.addEventListener('pointerdown', (e) => {
        a0 = [e.clientX, e.clientY];
        moved = false;
      });
      el.addEventListener('pointermove', (e) => {
        if (a0 && Math.hypot(e.clientX - a0[0], e.clientY - a0[1]) >= 6) moved = true;
      });
      el.addEventListener('click', (e) => {
        if (moved) {
          e.preventDefault();
          moved = false;
        }
      });
    }
    if (el.classList.contains('vinyl')) {
      let d0 = null;
      el.addEventListener('pointerdown', (e) => {
        d0 = [e.clientX, e.clientY];
      });
      el.addEventListener('pointerup', (e) => {
        if (e.target.closest('a, button')) return;
        if (d0 && Math.hypot(e.clientX - d0[0], e.clientY - d0[1]) < 6) el.classList.toggle('ask');
        d0 = null;
      });
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          el.classList.toggle('ask');
        }
      });
      $('.vn-x', el).addEventListener('click', () => el.classList.remove('ask'));
    }
  });

  /* =========================================================
     3 · THE JOURNEY (5-pointed star route)
     ========================================================= */
  const journey = $('#journey'),
    jTrack = $('#jTrack'),
    mapview = $('#mapview'),
    world3 = $('#world3'),
    mapArt = $('#mapArt'),
    jcard = $('#jcard'),
    jcIn = $('#jcIn'),
    compass = $('#compass'),
    needle = $('#needle'),
    meTip = $('#meTip');
  const N = STOPS.length,
    MW = 4720,
    MH = 3900;
  const HX = MW / 2,
    HY = MH / 2 + 40;
  // Smooth 5-pointed star loop (starts from the bottom-left point and traces all 5 star peaks)
  const starAt = (t) => {
    const a = t - Math.PI / 2;
    const r = 1280 + 440 * Math.cos(5 * t);
    return [HX + Math.cos(a) * r * 1.18, HY + Math.sin(a) * r * 0.96];
  };
  const heartPts = Array.from({ length: 721 }, (_, k) => starAt((2 * Math.PI * k) / 720));
  const heartLen = [0];
  for (let k = 1; k < heartPts.length; k++)
    heartLen.push(heartLen[k - 1] + Math.hypot(heartPts[k][0] - heartPts[k - 1][0], heartPts[k][1] - heartPts[k - 1][1]));
  const heartPoint = (f) => {
    const L = f * heartLen[heartLen.length - 1];
    let k = 1;
    while (k < heartLen.length - 1 && heartLen[k] < L) k++;
    const a = heartPts[k - 1],
      b = heartPts[k],
      u = (L - heartLen[k - 1]) / Math.max(1e-6, heartLen[k] - heartLen[k - 1]);
    return [Math.round(a[0] + (b[0] - a[0]) * u), Math.round(a[1] + (b[1] - a[1]) * u)];
  };
  const HEART_F = [0.04, 0.15, 0.26, 0.37, 0.48, 0.59, 0.7, 0.81, 0.92];
  STOPS.forEach((st, i) => {
    st.at = heartPoint(HEART_F[i]);
  });
  const heartD = 'M' + heartPts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
  const jHead = $('#jHead'),
    jFade = $('#jFade');
  let spot;
  const spotC = { x: STOPS[0].at[0], y: STOPS[0].at[1] };
  let jCar = false,
    jpos = -1,
    jposT = -1,
    jdrag = false,
    jIdx = -1;
  let jTop = 0,
    jRange = 1,
    carve,
    casing,
    ghost,
    pathLen = 0,
    stopL = [],
    jmarks = [],
    pois = [],
    lastCard = -2,
    heading = 0,
    polFor = -2;
  const mrand = (
    (a) => () =>
      (a = (a * 16807) % 2147483647) / 2147483647
  )(42);
  const blob = (cx, cy, rx, ry, amp, seed) => {
    let d = '';
    for (let a = 0; a <= 64; a++) {
      const t = (a / 64) * Math.PI * 2,
        w = 1 + amp * (Math.sin(3 * t + seed) * 0.6 + Math.sin(5 * t + seed * 2) * 0.3 + Math.sin(8 * t + seed) * 0.1);
      d += (a ? 'L' : 'M') + (cx + Math.cos(t) * rx * w).toFixed(1) + ' ' + (cy + Math.sin(t) * ry * w).toFixed(1);
    }
    return d + 'Z';
  };
  const grad = (c) => `linear-gradient(145deg, color-mix(in srgb, ${c} 55%, #fff), ${c})`;

  (function drawMap() {
    const FONT = 'Bricolage Grotesque, sans-serif',
      LAND = '#FDFCF9',
      PARK = '#CDE8C4',
      WATER = '#AAD3F2';
    /* PERF: fogMask was a ~6500×5700 userSpaceOnUse mask (huge GPU layer on mobile) and nothing ever
       referenced it — dropped entirely. The edge vignette mask is kept only on desktop: on touch/low-end
       devices the static "baked" bitmap below carries the vignette, so live SVG never needs a mask there. */
    let h = '';
    h += `<rect x="-3000" y="-3000" width="${MW + 6000}" height="${MH + 6000}" fill="${LAND}"/>`;
    const CITIES = [
      [HX - 1050, HY + 150, 1380],
      [HX + 1050, HY + 150, 1380]
    ];
    const ST = 150,
      AR_G = 600,
      dens = (x, y) => Math.max(...CITIES.map(([cx, cy, R]) => 1 - Math.hypot(x - cx, y - cy) / (R * 1.25)));
    let bld = '',
      minor = '',
      major = '';
    for (let x0 = -ST * 2; x0 < MW + ST * 2; x0 += ST)
      for (let y0 = -ST * 2; y0 < MH + ST * 2; y0 += ST) {
        const dn = dens(x0 + ST / 2, y0 + ST / 2);
        if (mrand() > 0.12 + dn * 0.95) continue;
        const n = dn < 0.2 ? 1 : mrand() < 0.35 ? 1 : 2 + Math.floor(mrand() * 2),
          m = 18;
        for (let q = 0; q < n; q++) {
          const w = (ST - m * 2) / (n > 2 ? 2 : n) - 6,
            hh = n > 2 ? (ST - m * 2) / 2 - 6 : ST - m * 2 - mrand() * 40;
          const bx = x0 + m + (n > 2 ? (q % 2) * (w + 12) : q * (w + 12)),
            by = y0 + m + (n > 2 ? Math.floor(q / 2) * (hh + 12) : 0);
          if (mrand() < 0.9) bld += `<rect x="${bx.toFixed(0)}" y="${by.toFixed(0)}" width="${Math.max(10, w).toFixed(0)}" height="${Math.max(10, hh).toFixed(0)}" rx="4"/>`;
        }
      }
    for (let g = -ST * 2; g <= Math.max(MW, MH) + ST * 2; g += ST) {
      const isA = g % AR_G === 0;
      const seg = (g <= MW + ST * 2 ? `M${g} -400V${MH + 400}` : '') + (g <= MH + ST * 2 ? `M-400 ${g}H${MW + 400}` : '');
      if (isA) major += seg;
      else minor += seg;
    }
    CITIES.forEach(([cx, cy, R]) => {
      major += `M${cx - R} ${cy - R * 0.7}L${cx + R} ${cy + R * 0.8}`;
    });
    if (!lowEnd) {
      h += `<defs><radialGradient id="edgeG" cx=".5" cy=".5" r=".62"><stop offset=".72" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient><mask id="edgeM" maskUnits="userSpaceOnUse" x="-400" y="-400" width="${MW + 800}" height="${MH + 800}"><rect x="-400" y="-400" width="${MW + 800}" height="${MH + 800}" fill="url(#edgeG)"/></mask></defs>
      <g mask="url(#edgeM)"><g fill="#E3DED5">${bld}</g>
      <path d="${minor}" fill="none" stroke="#E2DDD3" stroke-width="12"/><path d="${minor}" fill="none" stroke="#FFFFFF" stroke-width="8"/>
      <path d="${major}" fill="none" stroke="#DCD5C9" stroke-width="22"/><path d="${major}" fill="none" stroke="#FFFFFF" stroke-width="16"/></g>`;
    } else {
      /* mobile: no live SVG mask (main Android rasterization bottleneck) — flat city layer instead */
      h += `<g fill="#E3DED5">${bld}</g>
      <path d="${minor}" fill="none" stroke="#E2DDD3" stroke-width="12"/><path d="${minor}" fill="none" stroke="#FFFFFF" stroke-width="8"/>
      <path d="${major}" fill="none" stroke="#DCD5C9" stroke-width="22"/><path d="${major}" fill="none" stroke="#FFFFFF" stroke-width="16"/>`;
    }
    [
      [HX - 1020, HY + 820, 300, 140],
      [HX + 1000, HY - 60, 280, 160],
      [520, 520, 360, 190],
      [MW - 520, 560, 340, 180],
      [560, MH - 420, 380, 160],
      [MW - 560, MH - 380, 360, 150],
      [HX - 1500, HY + 380, 170, 110],
      [HX + 1420, HY + 700, 190, 110]
    ].forEach(([cx, cy, rx, ry], k) => {
      h += `<path d="${blob(cx, cy, rx, ry, 0.1, k * 1.7)}" fill="${PARK}"/>`;
    });
    h += `<path d="${blob(HX - 1000, HY - 80, 230, 120, 0.1, 3)}" fill="${WATER}"/>`;
    const river = `M${HX - 40} -300 C ${HX + 70} 500, ${HX - 70} 1300, ${HX} 2100 S ${HX + 60} 3200, ${HX - 20} ${MH + 400}`;
    h += `<path d="${river}" fill="none" stroke="${WATER}" stroke-width="80" stroke-linecap="round"/>`;
    const main = `M-300 ${HY + 420} C ${MW * 0.25} ${HY + 360}, ${MW * 0.5} ${HY + 480}, ${MW * 0.75} ${HY + 400} S ${MW + 200} ${HY + 380}, ${MW + 400} ${HY + 420}`;
    h += `<path d="${main}" fill="none" stroke="#EDC458" stroke-width="30" stroke-linecap="round"/><path d="${main}" fill="none" stroke="#FCDE86" stroke-width="24" stroke-linecap="round"/>`;
    h += `<g transform="translate(${HX - 260} ${HY + 420})"><rect x="-30" y="-14" width="60" height="28" rx="6" fill="#fff" stroke="#E4B847" stroke-width="2.5"/><text y="7" text-anchor="middle" font-family="${FONT}" font-weight="800" font-size="17" fill="#8A6A1E">SS87</text></g>`;
    h += `<path d="${heartD}" fill="none" stroke="#DCD5C9" stroke-width="34" stroke-linejoin="round"/><path d="${heartD}" fill="none" stroke="#FFFFFF" stroke-width="27" stroke-linejoin="round"/>`;
    h += `<g font-family="${FONT}" font-weight="700" fill="#8C9096" stroke="${LAND}" stroke-width="10" paint-order="stroke" stroke-linejoin="round" letter-spacing="14" text-anchor="middle" font-size="44"><text x="${HX - 1000}" y="${HY + 250}">CAMPOBASSO</text><text x="${HX + 1000}" y="${HY + 250}">${T('WEB SUMMIT &amp; MONDO', 'WEB SUMMIT &amp; WORLD')}</text></g>`;
    h += `<g font-family="${FONT}" font-weight="600" font-size="22" fill="#6E9FCB" text-anchor="middle"><text x="${HX - 1000}" y="${HY - 72}">${T('11 Maggio 2005 → Oggi', '11 May 2005 → Today')}</text></g>`;

    const d = heartD;
    const gnd = (x, y, w) => `<ellipse cx="${x}" cy="${y + 3}" rx="${w / 2}" ry="${Math.max(10, w * 0.075)}" fill="#3A2A12" opacity=".09"/>`;
    const tr = (x, y, s = 1, c = '#7DB968') =>
      `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-3" y="-24" width="6" height="24" rx="3" fill="#8A6A48"/><circle cy="-42" r="21" fill="${c}"/><circle cx="-8" cy="-49" r="8" fill="#fff" opacity=".2"/></g>`;
    const bush = (x, y, s = 1) =>
      `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="-8" rx="17" ry="10" fill="#8AC474"/><ellipse cx="-5" cy="-12" rx="6" ry="3.5" fill="#fff" opacity=".22"/></g>`;
    const grid = (x, y, cols, rows, w, hh, gx, gy, c, r = 2.5) => {
      let o = '';
      for (let a = 0; a < cols; a++)
        for (let b = 0; b < rows; b++) {
          const X = x + a * (w + gx),
            Y0 = y + b * (hh + gy);
          o += `<rect x="${X}" y="${Y0}" width="${w}" height="${hh}" rx="${r}" fill="${c}"/>`;
        }
      return o;
    };
    const simpleBuilding = (x, y, color, label) =>
      gnd(x, y, 260) +
      tr(x - 125, y, 0.95) +
      bush(x + 115, y) +
      `<rect x="${x - 86}" y="${y - 120}" width="172" height="120" rx="8" fill="#FFFDF7" stroke="${color}" stroke-width="4"/>` +
      `<rect x="${x - 94}" y="${y - 134}" width="188" height="20" rx="6" fill="${color}"/>` +
      grid(x - 66, y - 98, 4, 2, 22, 22, 14, 14, color + '33', 4) +
      `<rect x="${x - 20}" y="${y - 36}" width="40" height="36" rx="4" fill="${color}"/>` +
      `<rect x="${x - 56}" y="${y - 172}" width="112" height="30" rx="8" fill="#fff" stroke="${color}" stroke-width="2.5"/><text x="${x}" y="${y - 151}" text-anchor="middle" font-family="${FONT}" font-weight="800" font-size="16" fill="${color}">${label}</text>`;

    let lmH = '',
      rtH = '';
    STOPS.forEach((st, i) => {
      rtH += `<circle class="ripple" id="rip${i}" cx="${st.at[0]}" cy="${st.at[1] - 60}" r="90" fill="none" stroke="${st.c}" stroke-width="6"/>`;
      lmH += `<g class="lm" id="lm${i}">${simpleBuilding(st.at[0], st.at[1] - 40, st.c, st.when)}</g>`;
    });
    h += `<g font-family="${FONT}" font-weight="800" font-size="22"><g transform="translate(${HX - 70} ${HY - 1660})"><path d="M0 0v-70" stroke="#13233A" stroke-width="4"/><path d="M0 -70h64l-10 14 10 14h-64z" fill="#16A34A"/><text x="8" y="-49" fill="#fff" font-size="15">2005</text></g>
      <g transform="translate(${HX + 40} ${HY - 1660})"><path d="M0 0v-70" stroke="#13233A" stroke-width="4"/><path d="M0 -70h72l-10 14 10 14h-72z" fill="#4285F4"/><text x="8" y="-49" fill="#fff" font-size="15">${T('OGGI', 'TODAY')}</text></g></g>`;
    rtH += `<path id="ghostPath" d="${d}" fill="none" stroke="#4285F4" stroke-opacity=".8" stroke-width="3.5" stroke-dasharray="1 9" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`;
    rtH += `<path id="casing" d="${d}" fill="none" stroke="#1A5FD0" stroke-width="15" stroke-linecap="round"/><path id="carve" d="${d}" fill="none" stroke="#4285F4" stroke-width="10" stroke-linecap="round"/>`;
    mapArt.setAttribute('viewBox', `0 0 ${MW} ${MH}`);
    /* PERF (mobile): the live city SVG is never painted on touch/low-end devices — `h` is only the
       source of the baked bitmap. Painting it and then decoding it again froze Android phones. */
    if (!lowEnd) mapArt.innerHTML = h;
    const liveFallback = () => {
      if (!mapArt.firstChild) mapArt.innerHTML = h;
      mapArt.style.visibility = '';
    };

    (function bakeMap() {
      const DARK = {
        fill: { '#FDFCF9': '#1C1C1C', '#E3DED5': '#262626', '#CDE8C4': '#1E2B22', '#AAD3F2': '#1A2733', '#fff': '#2A2D32', '#8C9096': '#8A9099', '#6E9FCB': '#8A9099', '#8A6A1E': '#C9B27A' },
        stroke: { '#E2DDD3': '#17181A', '#DCD5C9': '#17181A', '#FFFFFF': '#333333', '#AAD3F2': '#1A2733', '#EDC458': '#5C4A1F', '#FCDE86': '#7A6328', '#FDFCF9': '#1C1C1C', '#E4B847': '#7A6328' }
      };
      const R = Math.min(innerWidth < 860 ? 0.42 : lowEnd ? 0.5 : 0.75, 4096 / MW);
      const svgFor = (dark) => {
        /* PERF: the fogMask defs (radialGradient id="hole" … </defs>) no longer exist in `h`, so there is
           nothing to strip here; keep a no-op-safe replace for older cached bundles. */
        let b = h.replace(/<defs><radialGradient id="hole">[\s\S]*?<\/defs>/, '');
        if (dark) {
          const keep = [];
          b = b.replace(/<mask[\s\S]*?<\/mask>/g, (m) => (keep.push(m), `@@M${keep.length - 1}@@`));
          b = b.replace(/(fill|stroke)="(#[0-9A-Fa-f]{3,6})"/g, (m, a, c) => {
            const t = DARK[a][c] || DARK[a][c.toUpperCase()];
            return t ? `${a}="${t}"` : m;
          });
          b = b.replace(/@@M(\d+)@@/g, (_, i) => keep[+i]);
        }
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MW} ${MH}" width="${Math.round(MW * R)}" height="${Math.round(MH * R)}">${b}</svg>`;
      };
      const cache = {};
      let cv = null;
      const bake = () => {
        const dark = document.documentElement.dataset.theme === 'dark',
          key = dark ? 'd' : 'l';
        const show = (c) => {
          if (cv && cv !== c) cv.remove();
          cv = c;
          if (!c.isConnected) mapArt.after(c);
          mapArt.style.visibility = 'hidden';
        };
        if (cache[key]) return show(cache[key]);
        const im = new Image();
        im.decoding = 'async';
        im.onload = () => {
          const c = document.createElement('canvas');
          c.className = 'mapbake';
          c.width = Math.round(MW * R);
          c.height = Math.round(MH * R);
          const x = c.getContext('2d');
          if (!x) {
            liveFallback();
            return;
          }
          x.drawImage(im, 0, 0, c.width, c.height);
          x.scale(R, R);
          URL.revokeObjectURL(im.src);
          x.globalCompositeOperation = 'destination-in';
          x.save();
          x.translate(MW / 2, MH / 2);
          x.scale(MW / 2, MH / 2);
          const g = x.createRadialGradient(0, 0, 0, 0, 0, 1);
          g.addColorStop(0, '#000');
          g.addColorStop(0.58, '#000');
          g.addColorStop(0.8, 'rgba(0,0,0,.55)');
          g.addColorStop(0.97, 'rgba(0,0,0,0)');
          x.fillStyle = g;
          x.fillRect(-1, -1, 2, 2);
          x.restore();
          x.globalCompositeOperation = 'source-over';
          c.toBlob(
            (b) => {
              const out = new Image();
              out.className = 'mapbake';
              out.alt = '';
              out.decoding = 'async';
              const done = () => {
                c.width = c.height = 0;
                cache[key] = out;
                if ((document.documentElement.dataset.theme === 'dark') === dark) show(out);
              };
              if (!b) {
                cache[key] = c;
                if ((document.documentElement.dataset.theme === 'dark') === dark) show(c);
                return;
              }
              /* decode before swapping it in, so it paints right away */
              out.onload = () => (out.decode ? out.decode().then(done, done) : done());
              out.onerror = () => {
                liveFallback();
              };
              out.src = URL.createObjectURL(b);
            },
            'image/webp',
            0.9
          );
        };
        im.onerror = () => {
          liveFallback();
        };
        im.src = URL.createObjectURL(new Blob([svgFor(dark)], { type: 'image/svg+xml' }));
      };
      let baked = false;
      const bakeLater = () => {
        baked = true;
        (window.requestIdleCallback || ((f) => setTimeout(f, 60)))(bake, { timeout: 1500 });
      };
      /* PERF: phones have no live SVG behind the pins, so the bitmap must be ready before the user gets
         there: bake when the section scrolls near, or anyway once the hero intro is over. */
      if (lowEnd && 'IntersectionObserver' in window) {
        const ioBake = new IntersectionObserver(
          (es) => {
            if (es.some((e) => e.isIntersecting)) {
              ioBake.disconnect();
              if (!baked) bakeLater();
            }
          },
          { rootMargin: '100% 0px' }
        );
        ioBake.observe(journey);
        setTimeout(() => {
          ioBake.disconnect();
          if (!baked) bakeLater();
        }, 3000);
      } else {
        setTimeout(bakeLater, 2200);
      }
      addEventListener('themechange', () => {
        if (baked) bake();
      });
    })();

    const layer = (id, html) => {
      const el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      el.id = id;
      el.setAttribute('class', 'maplayer');
      el.setAttribute('viewBox', `0 0 ${MW} ${MH}`);
      el.setAttribute('aria-hidden', 'true');
      el.innerHTML = html;
      world3.insertBefore(el, meTip);
      return el;
    };
    layer('routeArt', rtH);
    layer('lmArt', lmH);
    const sp = document.createElement('div');
    sp.className = 'spot2';
    sp.id = 'spot';
    $('#jPin').insertBefore(sp, $('#jFade'));
    world3.style.width = MW + 'px';
    world3.style.height = MH + 'px';
    spot = $('#spot');
    carve = $('#carve');
    casing = $('#casing');
    ghost = $('#ghostPath');
    pathLen = carve.getTotalLength();
    [carve, casing].forEach((p) => {
      p.style.strokeDasharray = String(pathLen);
      p.style.strokeDashoffset = String(pathLen);
    });
    {
      const STEP = 16,
        pts = [];
      for (let l = 0; l <= pathLen; l += STEP) pts.push(carve.getPointAtLength(l));
      stopL = STOPS.map((st) => {
        let bi = 0,
          bd = 1e12;
        pts.forEach((q, i) => {
          const dd = (q.x - st.at[0]) ** 2 + (q.y - st.at[1]) ** 2;
          if (dd < bd) {
            bd = dd;
            bi = i;
          }
        });
        let best = bi * STEP;
        bd = 1e12;
        for (let l = Math.max(0, best - STEP); l <= Math.min(pathLen, best + STEP); l += 2) {
          const q = carve.getPointAtLength(l),
            dd = (q.x - st.at[0]) ** 2 + (q.y - st.at[1]) ** 2;
          if (dd < bd) {
            bd = dd;
            best = l;
          }
        }
        return best;
      });
    }
    const pinShape = (c) => `<svg viewBox="0 0 54 66"><path d="M27 64C27 64 4 40 4 25a23 23 0 0 1 46 0c0 15-23 39-23 39z" fill="${c}" stroke="#fff" stroke-width="3"/></svg>`;
    STOPS.forEach((st, i) => {
      const m = document.createElement('button');
      m.className = 'mk';
      m.type = 'button';
      m.style.setProperty('--c', st.c);
      m.style.left = st.at[0] + 'px';
      m.style.top = st.at[1] + 'px';
      m.setAttribute('aria-label', `${T('Vai a', 'Go to')} ${st.when}: ${st.name}`);
      m.innerHTML = `<span class="halo"></span><span class="dot"></span><span class="pinhead">${pinShape(st.c)}<span class="ic"><svg viewBox="0 0 24 24">${ICONS[st.icon]}</svg></span></span><span class="nm">${st.name}</span>`;
      m.addEventListener('click', () => {
        if (!dragMoved) walkTo(i);
      });
      world3.insertBefore(m, meTip);
      jmarks.push(m);
      st.pois.forEach(([x, y, ic, tip, url, col]) => {
        const p = document.createElement(url ? 'a' : 'button');
        p.className = 'poi' + (url ? ' link' : '');
        p.style.setProperty('--c', col || st.c);
        p.style.left = st.at[0] + x + 'px';
        p.style.top = st.at[1] + y + 'px';
        p.dataset.stop = String(i);
        if (url) {
          p.href = url;
          p.target = '_blank';
          p.rel = 'noopener';
          p.innerHTML = `<svg viewBox="0 0 24 24">${ICONS[ic]}</svg>${tip} ↗`;
        } else {
          p.type = 'button';
          p.setAttribute('aria-label', tip);
          p.innerHTML = `<svg viewBox="0 0 24 24">${ICONS[ic]}</svg><span class="tip">${tip}</span>`;
          p.addEventListener('click', (e) => {
            e.stopPropagation();
            if (dragMoved) return;
            const on = !p.classList.contains('tipon');
            pois.forEach((q) => q.classList.remove('tipon'));
            p.classList.toggle('tipon', on);
          });
        }
        world3.insertBefore(p, meTip);
        pois.push(p);
      });
    });
  })();

  const lms = STOPS.map((_, i) => $('#lm' + i)),
    rips = STOPS.map((_, i) => $('#rip' + i)),
    found = STOPS.map(() => false);
  const jtlDots = $('#jtlDots'),
    jtlYr = $('#jtlYr');
  const tlBtns = STOPS.map((st, i) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.style.setProperty('--c', st.c);
    b.setAttribute('aria-label', `${st.when}, ${st.name}`);
    b.title = `${st.when} · ${st.name}`;
    b.addEventListener('click', () => walkTo(i));
    li.appendChild(b);
    jtlDots.appendChild(li);
    return b;
  });

  const lb = $('#lb'),
    lbTrack = $('#lbTrack'),
    lbCount = $('#lbCount');
  let lbN = 0;
  function openLB(i, start, alt) {
    const st = alt || STOPS[i];
    lbN = st.photos.length;
    lb.style.setProperty('--g', grad(st.c));
    $('#lbWhen').textContent = `${st.when} · ${st.place}`;
    $('#lbTitle').textContent = st.title;
    lbTrack.innerHTML = st.photos
      .map(
        ([src, cap], n) =>
          `<figure class="lb-slide" style="margin:0"><div class="frame" style="--rot:${[-1.6, 1.2, -0.8][n % 3]}deg">${
            src ? `<img src="${src}" alt="${cap}">` : `<div class="empty"><svg viewBox="0 0 24 24">${ICONS.camera}</svg>${T('Foto in arrivo', 'Photo coming soon')}</div>`
          }<figcaption>${cap}</figcaption></div></figure>`
      )
      .join('');
    lb.classList.add('open');
    lenis && lenis.stop();
    document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(() => {
      lbTrack.scrollLeft = start * lbTrack.clientWidth;
      lbCount.textContent = `${start + 1} / ${lbN}`;
      $('#lbX').focus({ preventScroll: true });
    });
  }
  function closeLB() {
    if (!lb.classList.contains('open')) return;
    lb.classList.remove('open');
    document.documentElement.style.overflow = '';
    lenis && lenis.start();
  }
  const lbGo = (d) => lbTrack.scrollBy({ left: d * lbTrack.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
  lbTrack.addEventListener(
    'scroll',
    () => {
      lbCount.textContent = `${Math.round(lbTrack.scrollLeft / Math.max(1, lbTrack.clientWidth)) + 1} / ${lbN}`;
    },
    { passive: true }
  );
  $('#lbPrev').addEventListener('click', () => lbGo(-1));
  $('#lbNext').addEventListener('click', () => lbGo(1));
  $('#lbX').addEventListener('click', closeLB);
  lb.addEventListener('click', (e) => {
    if (e.target === lb || e.target.classList.contains('lb-slide') || e.target === lbTrack) closeLB();
  });
  addEventListener('keydown', (e) => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') closeLB();
    if (e.key === 'ArrowRight') lbGo(1);
    if (e.key === 'ArrowLeft') lbGo(-1);
  });

  function cardHTML(i) {
    const st = STOPS[i];
    const tile = `<span class="tile"><svg viewBox="0 0 24 24">${ICONS[st.icon]}</svg></span>`;
    return `<div class="jc-top">${tile}<p><b>${st.name}</b>${st.when} · ${st.place}</p><span class="jc-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span><em>${String(i + 1).padStart(2, '0')} / ${String(N).padStart(2, '0')}</em></div>
      <div class="jc-bd"><h3>${st.title}</h3><p class="txt">${st.txt}</p><button type="button" class="jc-more" aria-expanded="false">Leggi di più</button>
      ${
        st.share
          ? `<div class="jc-share"><a href="${IG}" target="_blank" rel="noopener"><i style="background:linear-gradient(45deg,#F58529,#DD2A7B,#8134AF)"><svg viewBox="0 0 24 24">${ICONS.ig}</svg></i><div>@danilo.mastropaolo<span>${T('Build in public su Instagram', 'Building in public on Instagram')}</span></div><em>↗</em></a><a href="${LI}" target="_blank" rel="noopener"><i style="background:#0A66C2"><svg viewBox="0 0 24 24">${ICONS.in}</svg></i><div>Danilo Mastropaolo<span>${T('Progetti e network su LinkedIn', 'Projects and network on LinkedIn')}</span></div><em>↗</em></a></div>`
          : ''
      }
      ${st.stats ? `<ul class="jc-stats">${st.stats.map(([b, t]) => `<li><b>${b}</b><span>${t}</span></li>`).join('')}</ul>` : ''}
      ${
        st.photos && st.photos.length
          ? `<div class="jc-gal"><p>Galleria</p><div style="--n:${st.photos.length}">${st.photos
              .map(
                ([src, cap], k) =>
                  `<button type="button" class="jc-ph" data-lb="${k}" aria-label="${T('Apri foto', 'Open photo')}: ${cap}" style="--r:${[-3, 2, -1.5][k % 3]}deg"><span class="ph"><img src="${src}" alt="" loading="lazy"></span><small>${cap}</small></button>`
              )
              .join('')}</div></div>`
          : ''
      }
      ${st.work ? `<div class="jc-act"><button type="button" class="cbtn" data-case="${st.work}">${T('Apri case study', 'Open case study')}<svg viewBox="0 0 24 24">${ICONS.arrowR}</svg></button></div>` : ''}</div>`;
  }
  function showCard(i) {
    if (lastCard === i) return;
    const first = lastCard < 0;
    lastCard = i;
    jcard.classList.toggle('in', i >= 0);
    if (i < 0) return;
    jcard.style.setProperty('--c', STOPS[i].c);
    // Sound + acoustic ripple animation on each map life milestone
    if (window.__sfx) window.__sfx('journey', i);
    /* PERF (mobile): the forced reflows (`void offsetWidth`) used to restart the ping/beat animations
       happen once per stop — inside a scroll-driven RAF loop they can stall a frame on Android. */
    if (!lowEnd) {
      const activeMk = jmarks[i];
      if (activeMk) {
        activeMk.classList.remove('snd-ping');
        void activeMk.offsetWidth;
        activeMk.classList.add('snd-ping');
      }
      jcard.classList.remove('snd-beat');
      void jcard.offsetWidth;
      jcard.classList.add('snd-beat');
    }
    if (jCar) {
      clearTimeout(showCard.t);
      showCard.t = setTimeout(() => {
        jcIn.innerHTML = cardHTML(i);
        jcard.scrollTop = 0;
        jcard.classList.remove('open', 'swap');
      }, first ? 0 : 160);
      return;
    }
    jcard.classList.add('swap');
    clearTimeout(showCard.t);
    showCard.t = setTimeout(() => {
      jcIn.innerHTML = cardHTML(i);
      jcard.scrollTop = 0;
      jcard.classList.remove('swap');
    }, first ? 0 : 260);
  }
  jcard.addEventListener('click', (e) => {
    const oc = e.target.closest('[data-case]');
    if (oc) {
      openCaseAt(oc.dataset.case, oc);
      return;
    }
    const mo = e.target.closest('.jc-more');
    if (mo) {
      const o = jcard.classList.toggle('open');
      mo.setAttribute('aria-expanded', String(o));
      mo.textContent = o ? T('Mostra meno', 'Show less') : T('Leggi di più', 'Read more');
      if (!o) jcard.scrollTop = 0;
      return;
    }
    const g = e.target.closest('[data-lb]');
    if (g && lastCard >= 0) openLB(lastCard, +g.dataset.lb);
  });

  let uz = 1,
    pan = { x: 0, y: 0 },
    dragMoved = false,
    drag = null,
    lastActive = -2;
  $('#mapIn').addEventListener('click', () => (uz = clamp(uz * 1.3, 0.55, 2.4)));
  $('#mapOut').addEventListener('click', () => (uz = clamp(uz / 1.3, 0.55, 2.4)));
  $('#mapRe').addEventListener('click', () => {
    uz = 1;
    pan.x = 0;
    pan.y = 0;
  });
  mapview.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.target.closest('.poi, .mk, .pol')) return;
    drag = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y };
    dragMoved = false;
    mapview.classList.add('drag');
  });
  /* PERF: passive so the compositor never waits on this handler during touch scrolling */
  addEventListener(
    'pointermove',
    (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) dragMoved = true;
      pan.x = drag.px + dx;
      pan.y = drag.py + dy;
    },
    { passive: true }
  );
  addEventListener('pointerup', () => {
    if (drag) {
      drag = null;
      mapview.classList.remove('drag');
      setTimeout(() => (dragMoved = false), 0);
    }
  });
  mapview.addEventListener('click', (e) => {
    if (!e.target.closest('.poi')) pois.forEach((q) => q.classList.remove('tipon'));
  });
  function layoutJourney() {
    jCar = vw <= 1100;
    journey.classList.toggle('jcm', jCar);
    $('.j-how').textContent = jCar ? T('Tocca le tappe o scorri la mappa.', 'Tap the stops or drag the map.') : T('Scorri per camminare lungo il percorso.', 'Scroll to walk along the path.');
    jTrack.style.height = jCar ? '' : DONE.j ? '100vh' : N * 84 + 200 + 'vh';
    jTop = top(jTrack);
    jRange = Math.max(1, jTrack.offsetHeight - vh);
    headB = jHead.offsetTop + jHead.offsetHeight;
    jFade.style.setProperty('--hb', headB + 'px');
  }
  const PH = { hold: 0.012, zoom: 0.115, walk: 0.91 };
  function phase(p) {
    if (p < PH.hold) return { pos: -1, k: 0, out: 0 };
    if (p < PH.zoom) {
      const k = ss((p - PH.hold) / (PH.zoom - PH.hold));
      return { pos: -1 + k, k, out: 0 };
    }
    if (p < PH.walk) {
      const t = ((p - PH.zoom) / (PH.walk - PH.zoom)) * (N - 1),
        i = Math.min(N - 2, Math.floor(t)),
        f = t - i;
      return { pos: i + f - (0.55 * Math.sin(2 * Math.PI * f)) / (2 * Math.PI), k: 1, out: 0 };
    }
    return { pos: N - 1, k: 1, out: ss(clamp((p - PH.walk) / 0.07)) };
  }
  const lenAt = (pos) => {
    if (pos <= 0) return pos < -0.999 ? 0 : stopL[0] * (1 + pos);
    const i = Math.min(N - 2, Math.floor(pos)),
      f = pos - i;
    return stopL[i] + (stopL[i + 1] - stopL[i]) * f;
  };
  const cam3 = { x: 0, y: 0, s: 0, ok: false };
  const cardW = () => (mobile ? 0 : Math.min(26 * 16, vw - 32) + 44);
  function viewFor(cx, cy, s) {
    const L = cardW(),
      fx = mobile ? vw * 0.5 : L + (vw - L) * 0.36,
      fy = mobile ? vh * 0.33 : vh * 0.58;
    return { x: fx - cx * s, y: fy - cy * s, s };
  }
  let headB = 240;
  function overview() {
    const t = headB + 10,
      b = mobile ? 70 : 90,
      s = Math.min((vw - 48) / MW, (vh - t - b) / MH) * (mobile ? 1.12 : 1);
    return { x: (vw - MW * s) / 2, y: t + (vh - t - b - MH * s) / 2, s };
  }
  const tg = (el, c, on) => {
    on = !!on;
    if (el.classList.contains(c) !== on) el.classList.toggle(c, on);
  };
  {
    const jc = $('#jcard');
    jc.addEventListener(
      'wheel',
      (e) => {
        const can = jc.scrollHeight > jc.clientHeight + 2 && (e.deltaY > 0 ? jc.scrollTop + jc.clientHeight < jc.scrollHeight - 1 : jc.scrollTop > 0);
        if (can) jc.setAttribute('data-lenis-prevent', '');
        else jc.removeAttribute('data-lenis-prevent');
        jc.style.overscrollBehavior = can ? 'contain' : 'auto';
      },
      { passive: true, capture: true }
    );
  }
  function frameJourney(dt, y) {
    if (jCar) {
      const ke = reduce ? 1 : 1 - Math.exp(-dt * (jdrag ? 22 : 4.6));
      jpos += (jposT - jpos) * ke;
      if (Math.abs(jposT - jpos) < 0.0005) jpos = jposT;
    }
    const p = jCar ? (jpos <= -0.999 ? 0 : 0.5) : clamp((y - jTop) / jRange),
      ph = jCar ? (jpos < 0 ? { pos: jpos, k: ss(jpos + 1), out: 0 } : { pos: jpos, k: 1, out: 0 }) : phase(p);
    const L = lenAt(Math.max(ph.pos, 0));
    /* PERF (mobile/Android): quantize the route length so we run getPointAtLength + stroke-dashoffset
       repaints only when the value actually changes by ~2px of path, not on every eased frame. */
    const Lq = lowEnd ? Math.round(L / 2) * 2 : L;
    const tip = carve.getPointAtLength(Math.max(0.01, Lq));
    const O = overview(),
      Z = (mobile ? 0.5 : jCar ? 0.52 : clamp(vw / 3000, 0.44, 0.6)) * uz;
    const F = viewFor(tip.x, tip.y, Z);
    const k = ph.out ? 1 - ph.out : ph.k;
    const hk = ss(clamp(k * 1.6));
    jHead.style.opacity = (1 - hk).toFixed(3);
    jHead.style.transform = `translate3d(0, ${(-hk * 40).toFixed(1)}px, 0)`;
    jFade.style.opacity = (1 - ss(k)).toFixed(3);
    tg(world3, 'far', k < 0.5);
    tg(journey, 'jfar', k < 0.5);
    tg(journey, 'jstart', ph.pos <= -0.995 && !ph.out);
    const T = { x: O.x + (F.x - O.x) * k + pan.x, y: O.y + (F.y - O.y) * k + pan.y, s: O.s + (F.s - O.s) * k };
    if (!cam3.ok) Object.assign(cam3, T, { ok: true });
    const e = reduce ? 1 : 1 - Math.exp(-dt * 6);
    cam3.x += (T.x - cam3.x) * e;
    cam3.y += (T.y - cam3.y) * e;
    cam3.s += (T.s - cam3.s) * e;
    world3.style.transform = `translate3d(${cam3.x.toFixed(1)}px, ${cam3.y.toFixed(1)}px, 0) scale(${cam3.s.toFixed(4)})`;
    const inv = Math.round(clamp(1 / cam3.s, 0.55, 3) * 20) / 20;
    if (inv !== frameJourney.inv) {
      frameJourney.inv = inv;
      world3.style.setProperty('--inv', inv.toFixed(3));
    }
    const carved = jCar && mobile ? (jposT < 0 ? 0 : lenAt(jposT)) : ph.pos < 0 ? stopL[0] * clamp(ph.pos + 1) : L;
    const q = mobile ? 14 : 4,
      off = (Math.round((pathLen - carved) / q) * q).toFixed(0);
    if (off !== frameJourney.off) {
      frameJourney.off = off;
      carve.style.strokeDashoffset = off;
      casing.style.strokeDashoffset = off;
    }
    const go = (1 - ph.k * 0.8 + ph.out * 0.8).toFixed(2);
    if (go !== frameJourney.go) {
      frameJourney.go = go;
      ghost.style.opacity = go;
    }
    const active = ph.pos < -0.35 || ph.out > 0.3 ? -1 : Math.round(ph.pos);
    if (active !== lastActive) {
      lastActive = active;
      pan.x = 0;
      pan.y = 0;
      pois.forEach((q) => q.classList.remove('tipon'));
    }
    /* PERF (mobile): lmArt, .poi and .ripple are display:none below 1100px — iterating them every frame
       (and calling getBBox on ripples) was pure wasted JS + layout work on Android. */
    if (!lowEnd) {
      lms.forEach((g, i) => {
        const reached = ph.pos >= i - 0.08 && ph.k > 0.5 && ph.out < 0.3;
        tg(g, 'seen', reached);
        tg(g, 'all', ph.k < 0.5 || ph.out > 0.3);
        tg(g, 'act', i === Math.round(ph.pos) && ph.k > 0.9 && ph.out < 0.3);
        if (reached && !found[i]) {
          found[i] = true;
          rips[i].classList.remove('go');
          void rips[i].getBBox();
          rips[i].classList.add('go');
        }
        if (!reached && ph.pos < i - 0.5) found[i] = false;
      });
    }
    jmarks.forEach((m, i) => {
      const seen = ph.k < 0.5 || ph.out > 0.3 || ph.pos >= i - 0.08;
      tg(m, 'seen', seen);
      tg(m, 'on', i === active);
      tg(m, 'dim', ph.k > 0.5 && !ph.out && ph.pos < i - 0.08);
    });
    if (!lowEnd) {
      pois.forEach((q) => {
        tg(q, 'seen', ph.pos >= +q.dataset.stop - 0.08 && ph.k > 0.9 && !ph.out);
        tg(q, 'here', +q.dataset.stop === active);
      });
    }
    tg(world3, 'focus', active >= 0);
    if (active >= 0) {
      const a = STOPS[active].at,
        e2 = reduce ? 1 : clamp(dt * 3.5);
      spotC.x += (a[0] + 190 - spotC.x) * e2;
      spotC.y += (a[1] - 120 - spotC.y) * e2;
      const sx = (cam3.x + spotC.x * cam3.s).toFixed(0),
        sy = (cam3.y + spotC.y * cam3.s).toFixed(0),
        sr = (900 * cam3.s).toFixed(0),
        key = sx + ',' + sy + ',' + sr;
      if (key !== frameJourney.sp) {
        frameJourney.sp = key;
        spot.style.setProperty('--sx', sx + 'px');
        spot.style.setProperty('--sy', sy + 'px');
        spot.style.setProperty('--sr', sr + 'px');
      }
    }
    tg(spot, 'on', active >= 0 && ph.k > 0.9);
    meTip.style.opacity = ph.pos > -0.5 && ph.out < 0.5 ? '1' : '0';
    {
      const mt = `translate3d(${tip.x.toFixed(1)}px, ${tip.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(var(--inv, 1))`;
      if (mt !== frameJourney.mt) {
        frameJourney.mt = mt;
        meTip.style.transform = mt;
      }
    }
    const ahead = carve.getPointAtLength(Math.min(pathLen, Lq + 40)),
      want = ph.pos < 0 || ph.out ? 0 : (Math.atan2(ahead.x - tip.x, -(ahead.y - tip.y)) * 180) / Math.PI;
    let dh = ((want - heading + 540) % 360) - 180;
    heading += dh * (reduce ? 1 : clamp(dt * 4));
    /* PERF: quantize rotation to 0.5° so the needle/me-tip don't repaint every single frame */
    const hd = (Math.round(heading * 2) / 2).toFixed(1);
    if (hd !== frameJourney.hd) {
      frameJourney.hd = hd;
      needle.style.transform = `rotate(${hd}deg)`;
      meTip.style.setProperty('--hd', hd + 'deg');
    }
    tg(compass, 'in', p > 0.005 && p < 0.999);
    tlBtns.forEach((b, i) => {
      tg(b, 'on', i === active);
      tg(b, 'done', ph.pos >= i - 0.08 && ph.k > 0.5);
    });
    {
      const yt = active >= 0 ? `${STOPS[active].when} · ${STOPS[active].place}` : T('2005 → oggi', '2005 → today');
      if (yt !== frameJourney.yt) {
        frameJourney.yt = yt;
        jtlYr.textContent = yt;
      }
    }
    showCard(active);
    if (jCar) {
      const f = ph.pos < 0 ? 0 : ph.pos - Math.round(ph.pos),
        dx = (-f * 150).toFixed(1),
        da = Math.max(0, 1 - Math.abs(f) * 2.1).toFixed(3);
      if (dx !== frameJourney.dx || da !== frameJourney.da) {
        frameJourney.dx = dx;
        frameJourney.da = da;
        jcIn.style.transform = `translate3d(${dx}px, 0, 0)`;
        jcIn.style.opacity = da;
      }
    }
    tg(journey, 'over', !jCar && ph.out > 0.6);
  }
  const stopP = (i) => (i < 0 ? 0 : PH.zoom + (Math.min(N - 1.001, i + 0.1) / (N - 1)) * (PH.walk - PH.zoom));
  function carTo(i) {
    if (jIdx < 0 && i >= 0 && Math.abs(Y() - jTop) > 20) goTo(jTop, 1);
    jIdx = clamp(i, -1, N - 1);
    jposT = jIdx;
    $('#jcPrev').disabled = jIdx < 0;
    $('#jcCount').textContent = jIdx < 0 ? '' : `${jIdx + 1} / ${N}`;
    $('#jcNext').innerHTML =
      jIdx < 0 ? T('Inizia il percorso', 'Start the journey') + ' <span aria-hidden="true">→</span>' : jIdx === N - 1 ? T('Vedi i progetti', 'See the projects') + ' <span aria-hidden="true">↓</span>' : T('Prossima tappa', 'Next stop') + ' <span aria-hidden="true">→</span>';
    journey.classList.toggle('started', jIdx >= 0);
  }
  function walkTo(i) {
    if (jCar) {
      carTo(i);
      return;
    }
    if (DONE.j) {
      delete DONE.j;
      jTrack.style.height = N * 84 + 200 + 'vh';
      layout();
    }
    goTo(jTop + stopP(i) * jRange, 1.4);
  }
  $('#jtlView').addEventListener('click', () => {
    if (jCar) {
      carTo(0);
      goTo(jTop);
    } else walkTo(0);
  });
  $('#jcPrev').addEventListener('click', () => carTo(jIdx - 1));
  $('#jcNext').addEventListener('click', () => {
    if (jIdx === N - 1) goTo(top($('#brand')));
    else carTo(jIdx + 1);
  });

  /* =========================================================
     4 · CASE STUDY MODAL (3D box temporaneamente commentato in App.tsx)
     ========================================================= */
  const csEl = $('#cs');
  let picked = null;
  function csBar(w) {
    const bar = $('.cs-bar', csEl);
    if (!bar) return;
    const close = $('#csClose', bar);
    if (close) {
      close.setAttribute('aria-label', T('Indietro', 'Back'));
      close.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
    }
    [...bar.children].forEach((c) => {
      if (c !== close) c.classList.add('cs-old');
    });
    const r = document.createElement('div');
    r.className = 'cs-right';
    r.innerHTML = `<span class="cs-ttl">${w.name}</span><button type="button" class="cs-theme" aria-label="${T('Cambia tema', 'Switch theme')}"><span class="ct-i"><svg class="sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg><svg class="moon" viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg></span><span class="ct-l"><span class="ct-n">${T('Notte', 'Night')}</span><span class="ct-d">${T('Giorno', 'Day')}</span></span></button>`;
    bar.appendChild(r);
    if (!$('.cs-prog', csEl)) {
      const pg = document.createElement('div');
      pg.className = 'cs-prog';
      pg.innerHTML = '<i></i>';
      csEl.prepend(pg);
    }
    $('.cs-prog', csEl).style.setProperty('--pc', w.c || 'var(--coral)');
    if (!csBar.sc)
      csEl.addEventListener(
        'scroll',
        (csBar.sc = () => {
          const pg = $('.cs-prog i', csEl);
          if (!pg) return;
          const y = csEl.scrollTop,
            max = Math.max(1, csEl.scrollHeight - csEl.clientHeight),
            raw = y >= max - 2 ? 1 : y / max;
          pg.style.transform = `scaleX(${raw.toFixed(4)})`;
        }),
        { passive: true }
      );
    $('.cs-theme', r).addEventListener('click', () => {
      const t = $('#themeBtn');
      if (t) t.click();
    });
  }

  function csHTML(w) {
    const i = WORK.indexOf(w);
    const others = WORK.filter((x) => x.id !== w.id).slice(0, 3);
    return `<div class="cs-bar"><button class="cs-close" id="csClose" type="button"><span class="ar" aria-hidden="true">←</span>${T('Chiudi', 'Close')}</button><a class="cs-full" href="${w.cs}" target="_blank" rel="noopener">${w.csLabel || T('Vedi progetto', 'View project')} ↗</a></div>
      <header class="cs-hero cs-in"><span class="k"><i><svg viewBox="0 0 24 24">${ICONS[w.icon]}</svg></i>${String(i + 1).padStart(2, '0')} · ${w.co}</span><h2>${w.name}</h2><p class="pitch">${w.pitch}</p>
        <ul class="cs-meta">${w.meta.map(([b, t]) => `<li><b>${b}</b>${t}</li>`).join('')}</ul></header>
      ${w.shots.length ? `<div class="cs-shots cs-in">${w.shots.map((src) => `<img src="${src}" alt="${w.name}" loading="lazy">`).join('')}</div>` : ''}
      <div class="cs-body cs-in"><div>
        <section class="cs-sec"><h3>Il problema</h3><p>${w.problem}</p></section>
        <section class="cs-sec"><h3>${T('Cosa ho costruito', 'What I built')}</h3><ol>${w.did.map((t) => `<li>${t}</li>`).join('')}</ol></section>
        ${w.res.length ? `<section class="cs-sec"><h3>${T('Risultati', 'Results')}</h3><ul class="cs-res">${w.res.map(([b, t]) => `<li><b>${b}</b><span>${t}</span></li>`).join('')}</ul></section>` : ''}
        <section class="cs-sec"><h3>Altri progetti</h3><div class="cs-end">${others.map((o) => `<button type="button" data-switch="${o.id}">${o.name} →</button>`).join('')}</div></section>
        <section class="cs-sec"><h3>${T('Vuoi vedere di più?', 'Want to see more?')}</h3><div class="cs-end"><a href="${w.cs}" target="_blank" rel="noopener">${w.csLabel || T('Apri progetto', 'Open project')} ↗</a><button type="button" data-close>${T('Chiudi', 'Close')}</button></div></section>
      </div></div>`;
  }

  const rectClip = (r) => `inset(${r.top.toFixed(1)}px ${(innerWidth - r.right).toFixed(1)}px ${(innerHeight - r.bottom).toFixed(1)}px ${r.left.toFixed(1)}px round 18px)`;
  let csFrom = null;
  function openCaseAt(id, from) {
    const w = WORK.find((x) => x.id === id);
    if (!w || picked) return;
    picked = { w };
    csFrom = from;
    const r = from.getBoundingClientRect();
    csEl.style.setProperty('--t', w.t);
    csEl.style.setProperty('--c', w.c);
    csEl.innerHTML = csHTML(w);
    csEl.scrollTop = 0;
    csBar(w);
    csEl.style.transition = 'none';
    csEl.style.clipPath = rectClip(r);
    csEl.classList.add('open');
    void csEl.offsetWidth;
    csEl.style.transition = 'clip-path .85s cubic-bezier(.7, 0, .2, 1)';
    csEl.style.clipPath = 'inset(0px 0px 0px 0px round 0px)';
    lenis && lenis.stop();
    document.documentElement.style.overflow = 'hidden';
    setTimeout(() => {
      csEl.classList.add('ready');
      $('#csClose')?.focus({ preventScroll: true });
    }, 480);
  }
  function closeCase() {
    if (!picked) return;
    const from = csFrom;
    csFrom = null;
    csEl.classList.remove('ready');
    const r = from ? from.getBoundingClientRect() : { top: vh / 2, right: vw / 2, bottom: vh / 2, left: vw / 2 };
    csEl.style.transition = 'clip-path .7s cubic-bezier(.7, 0, .2, 1)';
    csEl.style.clipPath = rectClip(r);
    setTimeout(() => {
      csEl.classList.remove('open');
      csEl.innerHTML = '';
      document.documentElement.style.overflow = '';
      lenis && lenis.start();
      picked = null;
    }, 720);
  }
  function switchCase(id) {
    const w = WORK.find((x) => x.id === id);
    if (!w || !picked || w === picked.w) return;
    picked = { w };
    csEl.style.setProperty('--t', w.t);
    csEl.style.setProperty('--c', w.c);
    csEl.innerHTML = csHTML(w);
    csEl.scrollTop = 0;
    csBar(w);
    $('#csClose')?.focus({ preventScroll: true });
  }
  csEl.addEventListener('click', (e) => {
    if (e.target.closest('#csClose, [data-close]')) closeCase();
    const sw = e.target.closest('[data-switch]');
    if (sw) switchCase(sw.dataset.switch);
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && picked) closeCase();
  });

  /* 4b · Progetti: ora una griglia di cartelle React (ProjectsFolders.tsx) */

  /* =========================================================
     6 · MY STACK (powered by GsapStackSection.tsx + ScrollTrigger)
     ========================================================= */

  /* =========================================================
     7 · HOW I WORK (process wave)
     ========================================================= */
  const procLine = $('#procLine'),
    procFg = $('#procFg'),
    procBg = $('#procBg');
  const pNodes = [];
  let pLen = 0,
    pTop = 0;
  PROC.forEach(([b, s, c], i) => {
    const n = document.createElement('div');
    n.className = 'pnode' + (i % 2 ? ' up' : '');
    n.style.setProperty('--c', c);
    n.innerHTML = `<span class="dot"></span><b>${b}</b><span>${s}</span>`;
    procLine.appendChild(n);
    pNodes.push(n);
  });
  const pNodeTops: number[] = [];
  function layoutProc() {
    pTop = top(procLine);
    if (mobile) {
      pNodes.forEach((n, i) => (pNodeTops[i] = top(n)));
      return;
    }
    const w = procLine.clientWidth,
      h = procLine.clientHeight,
      mid = h * 0.5,
      amp = h * 0.16,
      n = PROC.length;
    const pts = PROC.map((_, i) => [w * (0.04 + (0.92 * i) / (n - 1)), mid + (i % 2 ? -amp : amp)]);
    let d = `M 0 ${mid}`;
    let prev = [0, mid];
    pts.forEach((p) => {
      const mx = (prev[0] + p[0]) / 2;
      d += ` C ${mx} ${prev[1]}, ${mx} ${p[1]}, ${p[0]} ${p[1]}`;
      prev = p;
    });
    d += ` C ${w} ${prev[1]}, ${w} ${mid}, ${w + 20} ${mid}`;
    procBg.setAttribute('d', d);
    procFg.setAttribute('d', d);
    $('#procSvg').setAttribute('viewBox', `0 0 ${w} ${h}`);
    pLen = procFg.getTotalLength();
    procFg.style.strokeDasharray = String(pLen);
    procFg.style.strokeDashoffset = String(pLen);
    pNodes.forEach((nd, i) => {
      nd.style.left = pts[i][0] + 'px';
      nd.style.top = pts[i][1] - 13 + 'px';
      if (i % 2) nd.style.top = pts[i][1] + 13 + 'px';
    });
  }
  function frameProc(y) {
    const q = clamp((y + vh * 0.8 - pTop) / (procLine.offsetHeight + vh * 0.35));
    if (!mobile && pLen) procFg.style.strokeDashoffset = (pLen * (1 - q)).toFixed(1);
    pNodes.forEach((n, i) => n.classList.toggle('in', mobile ? n.getBoundingClientRect().top < vh * 0.85 || n.classList.contains('in') : q > (i + 0.3) / PROC.length));
  }

  /* =========================================================
     NAV, HIGHLIGHTS, COPY EMAIL, VIBESOUT REVEAL
     ========================================================= */
  const lateHl = ['#journeyHl', '#brandHl', '#stackHl', '#llHl', '#procHl', '#lifeHl'].map((s) => $(s));
  const helloRq = $('#helloRq');
  helloRq.style.animation = 'none';
  const cloudsFoot = $$('#cloudsFoot img'),
    cloudsFootEl = $('#cloudsFoot'),
    helloSec = $('#hello');
  const dock = $('.bar .nav'),
    navLinks = $$('.bar .nav a[data-go]'),
    navInd = $('#navInd');
  let navOn = null,
    navTops = [];
  function frameMisc(y) {
    if (!navTops.length) navTops = navLinks.map((a) => top($('#' + a.dataset.go)));
    let curNav = null;
    navLinks.forEach((a, k) => {
      if (a.offsetParent && navTops[k] <= y + vh * 0.5) curNav = a;
    });
    if (y < vh * 0.5) curNav = navLinks.find((a) => a.dataset.go === 'top') || null;
    if (navOn && navOn === curNav && navInd.offsetWidth !== navOn.offsetWidth) {
      navInd.style.width = navOn.offsetWidth + 'px';
      navInd.style.transform = `translateX(${navOn.offsetLeft}px)`;
    }
    if (curNav !== navOn) {
      navOn = curNav;
      navLinks.forEach((a) => a.classList.toggle('on', a === curNav));
      navInd.classList.toggle('on', !!curNav);
      if (curNav) {
        navInd.style.width = curNav.offsetWidth + 'px';
        navInd.style.transform = `translateX(${curNav.offsetLeft}px)`;
      }
    }
    if (dock.classList.contains('away')) dock.classList.remove('away');
    lateHl.forEach((h) => {
      if (h && !h.classList.contains('on') && h.getBoundingClientRect().top < vh * 0.78) h.classList.add('on');
    });
    if (!helloRq.dataset.done && helloRq.getBoundingClientRect().top < vh * 0.8) {
      helloRq.dataset.done = '1';
      helloRq.classList.add('painted');
    }
    /* PERF: read the footer rect only while the footer is on screen (no per-frame layout elsewhere) */
    if (helloSec.classList.contains('offscreen')) return;
    const fq = clamp(1 - cloudsFootEl.getBoundingClientRect().top / vh),
      fk = fq.toFixed(3);
    if (fk !== frameMisc.fk) {
      frameMisc.fk = fk;
      cloudsFoot.forEach((im) => (im.style.transform = `translate3d(0, ${(-fq * vh * +im.dataset.sp).toFixed(1)}px, 0)` + (im.dataset.f ? ' scaleX(-1)' : '')));
    }
  }
  const stEl = document.createElement('style');
  stEl.textContent = '#helloRq::before{animation:none}#helloRq.painted::before{animation:paint 1s var(--ease) .1s forwards}';
  document.head.appendChild(stEl);

  $('#copy').addEventListener('click', (e) => {
    const b = e.currentTarget,
      text = $('#mailText').textContent;
    const done = () => {
      b.classList.add('ok');
      b.title = T('Copiata!', 'Copied!');
      setTimeout(() => {
        b.classList.remove('ok');
        b.title = T('Copia email', 'Copy email');
      }, 1800);
    };
    try {
      navigator.clipboard.writeText(text).then(done);
    } catch (_) {}
  });

  const llRevTrack = $('#llRevTrack'),
    llRevEl = $('#llRev');
  let llTop = 0,
    llRange = 1,
    llLit = -1;
  const llWords = [];
  (function split(node) {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const f = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((tok) => {
          if (!tok) return;
          if (/^\s+$/.test(tok)) {
            f.appendChild(document.createTextNode(tok));
            return;
          }
          const w = document.createElement('span');
          w.className = 'w';
          w.textContent = tok;
          llWords.push(w);
          f.appendChild(w);
        });
        n.replaceWith(f);
      } else if (n.classList && n.classList.contains('w')) llWords.push(n);
      else split(n);
    });
  })(llRevEl);
  const llMarks = $$('.hl', llRevEl).map((el) => ({ el, last: llWords.indexOf($$('.w', el).pop()) }));
  function layoutLL() {
    const sec = $('#lastlook');
    llTop = top(sec);
    llRange = Math.max(1, sec.offsetHeight - vh);
  }
  const llRoles = $('#llRoles');
  function frameLL() {
    if (!llRoles.classList.contains('in') && llRoles.getBoundingClientRect().top < vh * 0.82) llRoles.classList.add('in');
    // scrubbed dallo scroll: la frase si accende mentre sale nel viewport (e si spegne scorrendo indietro)
    const rr = llRevEl.getBoundingClientRect(),
      p = clamp((vh * 0.86 - rr.top) / (vh * 0.5)),
      lit = p * llWords.length * 1.05;
    if (Math.abs(lit - llLit) < 0.05) return;
    llLit = lit;
    const b1 = DIMW();
    llWords.forEach((w, i) => {
      w.style.opacity = (b1 + (1 - b1) * clamp(lit - i)).toFixed(3);
    });
    llMarks.forEach((m) => m.el.classList.toggle('on', lit >= m.last + 1));
  }
  const lookEyes = $$('#llRev .oo s');
  addEventListener(
    'pointermove',
    (e) => {
      const r = llRevEl.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      lookEyes.forEach((b) => {
        const p = b.parentElement.getBoundingClientRect(),
          dx = e.clientX - (p.left + p.width / 2),
          dy = e.clientY - (p.top + p.height / 2),
          a = Math.atan2(dy, dx),
          m = Math.min(1, Math.hypot(dx, dy) / 260) * p.width * 0.2;
        b.style.setProperty('--ex', (Math.cos(a) * m).toFixed(1) + 'px');
        b.style.setProperty('--ey', (Math.sin(a) * m * 1.2).toFixed(1) + 'px');
      });
    },
    { passive: true }
  );

  /* =========================================================
     9 · BOOK A FREE CALL MODAL
     ========================================================= */
  const BK_SVC = T(['Piattaforma / Gestionale', 'Sito web o E-commerce', 'App iOS & Android', 'Automazione / Agente AI', 'Video, Motion & Brand', 'Firmware & IoT'], ['Platform / Management system', 'Website or E-commerce', 'iOS & Android app', 'AI Automation / Agent', 'Video, Motion & Brand', 'Firmware & IoT']);
  let bkEl = null,
    bkLast = null;
  const bkClose = () => {
    if (!bkEl) return;
    bkEl.classList.remove('open');
    bkEl.setAttribute('aria-hidden', 'true');
    if (bkLast) bkLast.focus();
  };
  const bkBuild = () => {
    bkEl = document.createElement('div');
    bkEl.className = 'nw-modal bk-modal';
    bkEl.setAttribute('role', 'dialog');
    bkEl.setAttribute('aria-modal', 'true');
    bkEl.setAttribute('aria-labelledby', 'bkTitle');
    bkEl.dataset.lenisPrevent = '';
    bkEl.innerHTML = `<form class="nw-sheet bk-sheet" novalidate>
      <button class="nw-x" type="button" data-bk-x aria-label="${T('Chiudi', 'Close')}">&times;</button>
      <div class="bk-step1">
        <p class="nw-k">${T('Chiamata gratuita · 30 minuti', 'Free call · 30 minutes')}</p>
        <h3 id="bkTitle">${T('Raccontami il problema.', 'Tell me the problem.')}</h3>
        <p class="bk-lead">${T('Ti rispondo entro <b>24 ore</b> con una prima ipotesi di soluzione, tempistiche e costi chiari.', 'I’ll reply within <b>24 hours</b> with a first idea of the solution, clear timelines and costs.')}</p>
        <div class="nw-two">
          <label class="nw-f"><span>${T('Nome / Azienda', 'Name / Company')}</span><input name="co" maxlength="60" required></label>
          <label class="nw-f"><span>${T('La tua email', 'Your email')}</span><input name="role" type="email" maxlength="80" required></label>
        </div>
        <div class="nw-f"><span>${T('Di cosa hai bisogno?', 'What do you need?')} <em>${T('scegli una o più', 'pick one or more')}</em></span><div class="bk-svc" role="group">${BK_SVC.map((t) => `<button type="button" aria-pressed="false">${t}</button>`).join('')}</div></div>
        <p class="nw-err" role="alert"></p>
        <button class="nw-go" type="submit">${T('Invia richiesta via Email →', 'Send request by email →')}</button>
      </div>
    </form>`;
    document.body.appendChild(bkEl);
    const f = $('form', bkEl),
      err = $('.nw-err', bkEl);
    bkEl.addEventListener('click', (e) => {
      if (e.target === bkEl || e.target.closest('[data-bk-x]')) bkClose();
    });
    $$('.bk-svc button', bkEl).forEach((b) =>
      b.addEventListener('click', () => {
        b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
        err.textContent = '';
      })
    );
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const co = f.co.value.trim(),
        role = f.role.value.trim(),
        svc = $$('.bk-svc button[aria-pressed="true"]', bkEl).map((b) => b.textContent);
      if (!co) {
        err.textContent = T('Inserisci il tuo nome o azienda.', 'Please enter your name or company.');
        f.co.focus();
        return;
      }
      if (!svc.length) {
        err.textContent = T('Seleziona almeno un’area.', 'Please select at least one area.');
        return;
      }
      const subj = encodeURIComponent(T(`Nuovo progetto — ${co}`, `New project — ${co}`));
      const body = encodeURIComponent(T(`Ciao Danilo,\n\nNome / Azienda: ${co}\nEmail: ${role}\nInteresse: ${svc.join(', ')}\n\nTi racconto il problema:\n`, `Hi Danilo,\n\nName / Company: ${co}\nEmail: ${role}\nInterested in: ${svc.join(', ')}\n\nHere's the problem:\n`));
      window.location.href = `mailto:${EMAIL}?subject=${subj}&body=${body}`;
      bkClose();
    });
    addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && bkEl.classList.contains('open')) bkClose();
    });
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-book]');
    if (!a) return;
    e.preventDefault();
    bkLast = a;
    if (!bkEl) bkBuild();
    bkEl.classList.add('open');
    bkEl.setAttribute('aria-hidden', 'false');
    setTimeout(() => $('input[name="co"]', bkEl)?.focus(), 60);
  });

  /* ---------- synthesized WebAudio UI SFX ---------- */
  (() => {
    let ctx = null,
      muted = false;
    try {
      muted = localStorage.getItem('dm-sfx') === '0';
    } catch (_) {}
    const btn = $('#sfxBtn');
    const paint = () => {
      if (!btn) return;
      btn.setAttribute('aria-pressed', String(!muted));
      btn.setAttribute('aria-label', muted ? T('Effetti sonori spenti', 'Sound effects off') : T('Effetti sonori attivi', 'Sound effects on'));
    };
    const ensure = () => {
      if (!ctx) {
        try {
          ctx = new (window.AudioContext || window.webkitAudioContext)();
        } catch (_) {}
      }
      if (ctx && ctx.state === 'suspended') ctx.resume();
    };
    const JOURNEY_SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98];
    const play = (n, idx = 0) => {
      if (muted || document.hidden) return;
      ensure();
      if (!ctx) return;
      const t = ctx.currentTime;
      if (n === 'journey') {
        const freq = JOURNEY_SCALE[Math.max(0, Math.min(JOURNEY_SCALE.length - 1, idx | 0))];
        // Warm pentatonic marimba/chime
        const o1 = ctx.createOscillator(),
          g1 = ctx.createGain();
        o1.type = 'sine';
        o1.frequency.setValueAtTime(freq, t);
        g1.gain.setValueAtTime(0.0001, t);
        g1.gain.linearRampToValueAtTime(0.065, t + 0.015);
        g1.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
        o1.connect(g1);
        g1.connect(ctx.destination);
        o1.start(t);
        o1.stop(t + 0.45);
        // Gentle harmonic fifth shimmer (extra bright on Web Summit & final milestone)
        const o2 = ctx.createOscillator(),
          g2 = ctx.createGain();
        o2.type = 'triangle';
        o2.frequency.setValueAtTime(freq * 1.5, t + 0.035);
        g2.gain.setValueAtTime(0.0001, t + 0.035);
        g2.gain.linearRampToValueAtTime(idx >= 7 ? 0.045 : 0.024, t + 0.055);
        g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.48);
        o2.connect(g2);
        g2.connect(ctx.destination);
        o2.start(t + 0.035);
        o2.stop(t + 0.5);
        return;
      }
      if (n === 'scribble') {
        /* pennarello che cerchia una parola: rumore filtrato che zigzaga, con un leggero tremolo */
        if (ctx.state !== 'running') return; /* senza gesto dell'utente il browser tiene l'audio sospeso: meglio nessun suono che uno in ritardo */
        const dur = 0.66,
          len = Math.floor(ctx.sampleRate * dur),
          buf = ctx.createBuffer(1, len, ctx.sampleRate),
          dat = buf.getChannelData(0);
        for (let i = 0; i < len; i++) dat[i] = Math.random() * 2 - 1;
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.Q.value = 1.2;
        bp.frequency.setValueAtTime(2200, t);
        for (let k = 1; k <= 5; k++) bp.frequency.linearRampToValueAtTime(k % 2 ? 3600 : 2000, t + (k * dur) / 5);
        const sg = ctx.createGain();
        sg.gain.setValueAtTime(0.0001, t);
        sg.gain.linearRampToValueAtTime(0.05, t + 0.05);
        sg.gain.setValueAtTime(0.05, t + dur - 0.12);
        sg.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        const lfo = ctx.createOscillator(),
          lg = ctx.createGain();
        lfo.frequency.value = 13;
        lg.gain.value = 0.018;
        lfo.connect(lg);
        lg.connect(sg.gain);
        src.connect(bp);
        bp.connect(sg);
        sg.connect(ctx.destination);
        src.start(t);
        src.stop(t + dur);
        lfo.start(t);
        lfo.stop(t + dur);
        return;
      }
      const o = ctx.createOscillator(),
        g = ctx.createGain();
      if (n === 'bell') {
        o.type = 'sine';
        o.frequency.setValueAtTime(880, t);
        o.frequency.exponentialRampToValueAtTime(1320, t + 0.14);
        g.gain.setValueAtTime(0.06, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      } else if (n === 'toggle') {
        o.type = 'triangle';
        o.frequency.setValueAtTime(420, t);
        o.frequency.exponentialRampToValueAtTime(640, t + 0.08);
        g.gain.setValueAtTime(0.05, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      } else if (n === 'close') {
        o.type = 'sine';
        o.frequency.setValueAtTime(380, t);
        o.frequency.exponentialRampToValueAtTime(220, t + 0.08);
        g.gain.setValueAtTime(0.04, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
      } else if (n === 'hover') {
        o.type = 'sine';
        o.frequency.setValueAtTime(680 + Math.random() * 60, t);
        g.gain.setValueAtTime(0.015, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
      } else {
        o.type = 'triangle';
        o.frequency.setValueAtTime(520 + Math.random() * 40, t);
        g.gain.setValueAtTime(0.035, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
      }
      o.connect(g);
      g.connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.4);
    };
    window.__sfx = play;
    if (btn)
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        muted = !muted;
        try {
          localStorage.setItem('dm-sfx', muted ? '0' : '1');
        } catch (_) {}
        paint();
        if (!muted) play('click');
      });
    paint();
    const CLOSE = '.cs-close, .nw-x, .nw-rd-x, .nw-all-x, #s-x, .sheet .x';
    const TAP = 'a, button, summary, [role="button"]';
    document.addEventListener(
      'click',
      (e) => {
        const t = e.target;
        if (!t.closest || t.closest('#sfxBtn')) return;
        if (t.closest(CLOSE)) play('close');
        else if (t.closest('.theme-btn')) play('toggle');
        else if (t.closest(TAP)) play('click');
      },
      true
    );
    let lastEl = null;
    document.addEventListener(
      'pointerover',
      (e) => {
        if (e.pointerType !== 'mouse') return;
        const el = e.target.closest && e.target.closest('.pin:not(.ph-pin), .wk');
        if (el && el !== lastEl) play('hover');
        lastEl = el || null;
      },
      true
    );
  })();

  /* ---------- custom magnetic cursor ---------- */
  (() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const root = document.documentElement,
      still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ball = document.createElement('div');
    ball.className = 'cc-ball off';
    ball.setAttribute('aria-hidden', 'true');
    ball.appendChild(document.createElement('i'));
    const word = document.createElement('b');
    ball.appendChild(word);
    document.body.appendChild(ball);
    const CLICK = 'a, button, summary, select, label, [role="button"], [data-read], [data-open], [data-case], .pin, .hot, .wk';
    const TEXT = 'input, textarea, select, [contenteditable="true"], iframe';
    const WORDS = [
      ['.cs-close, .nw-x, .nw-rd-x, .nw-all-x, #s-x, .sheet .x', T('Chiudi', 'Close')],
      ['.nw-card[data-read]', T('Leggi', 'Read')],
      ['.nw-ghost, #nwOpen', T('Scrivi', 'Write')],
      ['.pin, .ph-pin', T('Apri', 'Open')],
      ['[data-case], .wk, #nwView', T('Vedi', 'View')],
      ['.arcade-joy', T('Gioca!', 'Play!')],
      ['.sticky, .desk .item', T('Sposta', 'Move')],
      ['.theme-btn', T('Tema', 'Theme')],
      ['a[data-book], a[data-go-contact]', T('Parliamone', 'Let’s talk')]
    ];
    let x = 0,
      y = 0,
      rx = 0,
      ry = 0,
      on = false,
      raf = 0;
    const loop = () => {
      rx += (x - rx) * (still ? 1 : 0.28);
      ry += (y - ry) * (still ? 1 : 0.28);
      ball.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      raf = Math.abs(x - rx) + Math.abs(y - ry) > 0.2 ? requestAnimationFrame(loop) : 0;
    };
    const show = (v) => ball.classList.toggle('off', !v || innerWidth < 860);
    addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType !== 'mouse') return;
        x = e.clientX;
        y = e.clientY;
        if (!on) {
          on = true;
          rx = x;
          ry = y;
          root.classList.add('cc');
          show(true);
        }
        if (!raf) raf = requestAnimationFrame(loop);
      },
      { passive: true }
    );
    document.addEventListener(
      'pointerover',
      (e) => {
        if (!on || e.pointerType !== 'mouse') return;
        const t = e.target;
        if (t.closest && t.closest(TEXT)) {
          show(false);
          return;
        }
        show(true);
        const hit = t.closest && WORDS.find(([q]) => t.closest(q));
        word.textContent = hit ? hit[1] : '';
        ball.classList.toggle('lbl', !!hit);
        ball.classList.toggle('link', !hit && !!(t.closest && t.closest(CLICK)));
      },
      true
    );
    document.addEventListener(
      'pointerdown',
      (e) => {
        if (e.pointerType === 'mouse') ball.classList.add('down');
      },
      true
    );
    addEventListener('pointerup', () => ball.classList.remove('down'), true);
    root.addEventListener('mouseleave', () => show(false));
    root.addEventListener('mouseenter', () => on && show(true));
  })();

  /* ---------- visitors pill placement & animation ---------- */
  (() => {
    const el = $('#vc'),
      tb = $('#themeBtn'),
      np = $('#np');
    if (!el || !tb) return;
    const GAP = 16;
    const place = () => {
      if (innerWidth < 860) {
        el.style.height = el.style.right = el.style.top = '';
        el.classList.remove('tight');
        return;
      }
      const c = getComputedStyle(tb);
      let edge = parseFloat(c.right) + tb.offsetWidth;
      if (np && !np.hidden && np.offsetWidth) {
        np.style.right = Math.round(edge + GAP) + 'px';
        edge += GAP + np.offsetWidth;
      }
      el.style.height = tb.offsetHeight + 'px';
      el.style.right = Math.round(edge + GAP) + 'px';
      el.style.top = c.top;
    };
    addEventListener('resize', place);
    addEventListener('themechange', () => setTimeout(place, 50));
    const hero = $('#top');
    const away = () => {
      const want = innerWidth < 860 ? scrollY > 24 : !!hero && hero.getBoundingClientRect().bottom < innerHeight * 0.85;
      el.classList.toggle('away', want);
    };
    addEventListener('scroll', away, { passive: true });
    addEventListener('resize', away);
    away();
    setTimeout(() => {
      place();
      let count = 1284;
      try {
        const saved = parseInt(localStorage.getItem('dm-visits') || '1284', 10);
        count = isNaN(saved) ? 1284 : saved + 1;
        localStorage.setItem('dm-visits', String(count));
      } catch (_) {}
      const b = el.querySelector('b'),
        t0 = performance.now(),
        D = reduce ? 0 : 1200;
      el.classList.add('in');
      const tick = (now) => {
        const k = D ? Math.min(1, (now - t0) / D) : 1,
          e = 1 - Math.pow(1 - k, 3);
        const v = Math.round(count * e);
        b.textContent = v.toLocaleString('it-IT');
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, 1000);
  })();

  /* ---------- sky birds ---------- */
  (() => {
    const box = $('#skyBirds'),
      copy = $('#heroCopy');
    if (!box || reduce) return;
    const B = Array.from({ length: mobile ? 1 : 2 }, () => {
      const el = document.createElement('div');
      el.className = 'sb';
      const sz = (mobile ? 18 : 22) + Math.random() * 14;
      el.style.width = sz + 'px';
      el.style.setProperty('--fl', (0.32 + Math.random() * 0.26).toFixed(2) + 's');
      el.innerHTML = '<svg viewBox="0 0 24 12"><path class="w" d="M1 7Q6 1 12 7Q18 1 23 7"/></svg>';
      box.appendChild(el);
      return { el, x: Math.random() * vw * 0.6, y: vh * (0.05 + Math.random() * 0.3), a: Math.random() * Math.PI * 2, v: 34 + Math.random() * 26, t: Math.random() * 10, g: 0 };
    });
    let lastB = performance.now();
    (function fly(now) {
      const dt = Math.min(0.05, (now - lastB) / 1000);
      lastB = now;
      if (Y() < vh && !box.parentElement.classList.contains('still')) {
        const r = copy.getBoundingClientRect(),
          L = Math.max(0, r.left - 60),
          R = Math.min(vw, r.right + vw * 0.12),
          T = Math.max(20, r.top - vh * 0.14),
          Bo = Math.min(vh * 0.62, r.bottom + vh * 0.06);
        const cx = B.reduce((s, b) => s + b.x, 0) / B.length,
          cy = B.reduce((s, b) => s + b.y, 0) / B.length;
        B.forEach((b) => {
          b.t += dt;
          b.a += (Math.sin(b.t * 0.7 + b.v) * 0.9 + Math.sin(b.t * 1.9) * 0.4) * dt;
          const want = (dx, dy) => {
            const da = Math.atan2(dy, dx) - b.a;
            b.a += Math.atan2(Math.sin(da), Math.cos(da)) * dt * 1.4;
          };
          if (b.x < L || b.x > R || b.y < T || b.y > Bo) want((L + R) / 2 - b.x, (T + Bo) / 2 - b.y);
          else if (Math.hypot(cx - b.x, cy - b.y) > 90) want(cx - b.x, cy - b.y);
          if (b.g > 0) b.g -= dt;
          else if (Math.random() < dt * 0.4) b.g = 1.6 + Math.random() * 2;
          const sp = b.v * (b.g > 0 ? 0.85 : 1);
          b.x += Math.cos(b.a) * sp * dt;
          b.y += Math.sin(b.a) * sp * dt * 0.55;
          b.el.classList.toggle('glide', b.g > 0);
          const flip = Math.cos(b.a) < 0 ? -1 : 1,
            tilt = Math.sin(b.a) * 14 * flip;
          b.el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) scaleX(${flip}) rotate(${tilt.toFixed(1)}deg)`;
        });
      }
      requestAnimationFrame(fly);
    })(lastB);
  })();

  /* ---------- Beat It (Michael Jackson) music player ---------- */
  (() => {
    const npBtn = $('#np'),
      radio = $('#radio'),
      pinR = $('#radioPin'),
      vinylPlay = $('#vinylPlay');
    let audio: HTMLAudioElement | null = null;
    let on = false;

    function ensureAudio() {
      if (audio) return audio;
      audio = new Audio('/sounds/beat-it.mp3');
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0.65;
      audio.addEventListener('pause', () => {
        if (on) {
          on = false;
          ui();
        }
      });
      audio.addEventListener('play', () => {
        if (!on) {
          on = true;
          ui();
        }
      });
      return audio;
    }

    function ui() {
      radio && radio.classList.toggle('on', on);
      pinR && pinR.classList.toggle('on', on);
      if (npBtn) {
        npBtn.classList.toggle('playing', on);
        const t = $('.np-t', npBtn);
        if (t) t.textContent = on ? 'Beat It · Playing ♪' : 'Beat It · MJ';
      }
      if (vinylPlay) {
        vinylPlay.textContent = on ? T('Metti in pausa Beat It', 'Pause Beat It') : T('Riproduci Beat It ♪', 'Play Beat It ♪');
      }
    }

    function toggle(e) {
      e && e.preventDefault();
      e && e.stopPropagation();
      const el = ensureAudio();
      if (on) {
        on = false;
        el.pause();
      } else {
        on = true;
        el.play().catch(() => {
          on = false;
          ui();
        });
      }
      ui();
    }

    npBtn && npBtn.addEventListener('click', toggle);
    pinR && pinR.addEventListener('click', toggle);
    vinylPlay && vinylPlay.addEventListener('click', toggle);
  })();

  /* ---------- mechanical keycaps on keyboard ---------- */
  const keysMat = $('#keysMat');
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || /input|textarea/i.test(document.activeElement?.tagName || '')) return;
    const r = keysMat.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh) return;
    const k = $(`.key[data-k="${e.key.toLowerCase()}"]`, keysMat);
    if (!k) return;
    k.classList.add('down');
    window.__sfx && window.__sfx('click');
    setTimeout(() => {
      k.classList.remove('down');
      k.target ? window.open(k.href, '_blank', 'noopener') : (location.href = k.href);
    }, 170);
  });

  /* ---------- nav links ---------- */
  $$('[data-go]').forEach((a) =>
    a.addEventListener('click', (e) => {
      e.preventDefault();
      unfocus();
      const id = a.dataset.go;
      const target = $('#' + id);
      if (target) goTo(id === 'top' ? 0 : top(target) + (id === 'journey' ? 4 : 0));
    })
  );
  $$('[data-go-contact]').forEach((a) =>
    a.addEventListener('click', (e) => {
      e.preventDefault();
      unfocus();
      const target = $('#hello');
      if (target) {
        goTo(top(target));
        setTimeout(() => {
          const inp = $('.am-in', target) as HTMLInputElement | null;
          inp?.focus({ preventScroll: true });
        }, 700);
      }
    })
  );

  /* ---------- dark / light theme circle reveal ---------- */
  (() => {
    const root = document.documentElement,
      btn = $('#themeBtn');
    const label = () => btn.setAttribute('aria-label', root.dataset.theme === 'dark' ? T('Passa alla modalità giorno', 'Switch to day mode') : T('Passa alla modalità notte', 'Switch to night mode'));
    const set = (t) => {
      root.dataset.theme = t;
      label();
      try {
        localStorage.setItem('dm-theme', t);
      } catch (_) {}
      dispatchEvent(new Event('themechange'));
    };
    label();
    btn.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      const r = btn.getBoundingClientRect(),
        x = r.left + r.width / 2,
        y = r.top + r.height / 2,
        R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      if (reduce) {
        set(next);
        return;
      }
      if (!document.startViewTransition) {
        root.classList.add('theme-fade');
        set(next);
        setTimeout(() => root.classList.remove('theme-fade'), 900);
        return;
      }
      const vt = document.startViewTransition(() => set(next));
      vt.ready.then(() =>
        root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] }, {
          duration: 1400,
          easing: 'cubic-bezier(.65, 0, .35, 1)',
          pseudoElement: '::view-transition-new(root)'
        })
      );
    });
  })();

  /* ---------- scrolled class + offscreen observer ---------- */
  (() => {
    const r = document.documentElement;
    let on = null;
    const f = () => {
      const v = scrollY > 60;
      if (v !== on) {
        on = v;
        r.classList.toggle('scrolled', v);
      }
    };
    addEventListener('scroll', f, { passive: true });
    f();
  })();
  /* phones: top bar slides away on scroll down, returns smoothly on scroll up (accumulated delta + hysteresis, no jitter) */
  (() => {
    const r = document.documentElement;
    let last = scrollY,
      acc = 0,
      hid = false,
      raf = 0;
    const set = (v: boolean) => {
      if (v !== hid) {
        hid = v;
        r.classList.toggle('bar-hide', v);
      }
    };
    const g = () => {
      raf = 0;
      const y = Math.max(0, scrollY),
        d = y - last;
      last = y;
      if (innerWidth >= 860 || y <= 80) {
        acc = 0;
        return set(false);
      }
      if (Math.sign(d) !== Math.sign(acc)) acc = 0;
      acc += d;
      if (acc > 40) set(true);
      else if (acc < -14) set(false);
    };
    addEventListener('scroll', () => raf || (raf = requestAnimationFrame(g)), { passive: true });
    addEventListener('resize', g);
  })();
  (() => {
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('offscreen', !e.isIntersecting)), { rootMargin: '120px 0px' });
    document.querySelectorAll('#top, #story, #journey, #brand, #lastlook, #stack, #process, #life, #hello').forEach((el) => io.observe(el));
  })();

  /* ---------- main RAF loop ---------- */
  function layout() {
    vw = innerWidth;
    vh = innerHeight;
    mobile = vw < 860;
    navTops = [];
    navOn = undefined;
    layoutValley();
    layoutStory();
    layoutJourney();
    layoutLL();
    layoutProc();
  }
  let last = performance.now();
  function fold(k, el, ref, extra) {
    if (!el || !ref || DONE[k] || el.getBoundingClientRect().bottom > vh + 2) return;
    const y = Y(),
      before = top(ref);
    el.style.height = '100svh';
    if (extra) extra();
    DONE[k] = 1;
    const delta = before - top(ref);
    if (lenis) lenis.scrollTo(y - delta, { immediate: true, force: true });
    else scrollTo(0, y - delta);
    layout();
  }
  const guard = (name, fn) => {
    try {
      fn();
    } catch (err) {
      if (!guard.seen[name]) {
        guard.seen[name] = 1;
        console.error('[frame:' + name + ']', err);
      }
    }
  };
  guard.seen = {};
  const nearScreen = (el) => {
    const r = el.getBoundingClientRect();
    return r.bottom > -vh && r.top < vh * 2;
  };
  function frame(t) {
    /* il prossimo frame si prenota PRIMA di tutto: un errore in una sezione non deve mai fermare le altre animazioni (su iOS succedeva) */
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    if (lenis) guard('lenis', () => lenis.raf(t));
    let y = Y();
    guard('fold', () => {
      fold('v', valley, $('#journey'), () => {
        story.style.marginTop = '0px';
      });
      fold('s', story, $('#journey'));
      if (!jCar) fold('j', jTrack, $('#brand'));
      fold('ll', llRevTrack, llRoles);
    });
    y = Y();
    if (y < vTop + vRange + vh) guard('valley', () => frameValley(dt, DONE.v ? 0 : y));
    if (y > sTop - vh && y < sTop + sRange + vh) guard('story', frameStory);
    if (y > jTop - vh && y < jTop + jRange + vh) guard('journey', () => frameJourney(dt, y));
    if (nearScreen(llRevEl)) guard('ll', frameLL);
    if (nearScreen(procLine)) guard('proc', () => frameProc(held('p', y, pTop - vh * 1.2)));
    guard('misc', () => frameMisc(y));
  }
  /* ---------- Header v2: parallax leggero (solo desktop) + pausa fuori schermo ---------- */
  if (HERO_V2) {
    DONE.v = 1; /* la hero è già 100svh: niente "fold" (spostava lo scroll al caricamento) */
    story.style.marginTop = '0px';
    const art = $('#v2Art');
    const sec = $('#top');
    /* annotazioni a mano ancorate alle parole del titolo */
    const hcEl = $('#heroCopy');
    const placeAnn = () => {
      const pb = hcEl.querySelector('.w-pb') as HTMLElement | null,
        rq = hcEl.querySelector('.rq') as HTMLElement | null,
        c = $('#annCircle') as HTMLElement,
        n = $('#annNote') as HTMLElement,
        sp = $('#annSpark') as HTMLElement;
      if (!pb || !rq || !c) return;
      /* rect dell'ultima riga di un elemento, SENZA la traslazione di entrata (rise) del titolo */
      const rectOf = (el: HTMLElement) => {
        const rs = el.getClientRects(),
          r = rs[rs.length - 1];
        const ln = el.closest('.ln') as HTMLElement | null,
          sp2 = el.closest('.ln > span') as HTMLElement | null;
        let ty = 0;
        if (ln && sp2) ty = sp2.getBoundingClientRect().top - (ln.getBoundingClientRect().top + parseFloat(getComputedStyle(ln).paddingTop || '0'));
        return { left: r.left, right: r.right, top: r.top - ty, bottom: r.bottom - ty, width: r.width, height: r.height };
      };
      const H = hcEl.getBoundingClientRect(),
        P = rectOf(pb),
        R = rectOf(rq);
      /* cerchio disegnato in pixel sul vero ingombro dei glifi (misurato col canvas), così la linea è sempre intorno alla parola */
      const cs = getComputedStyle(pb),
        fs = parseFloat(cs.fontSize),
        cv = (placeAnn as unknown as { cv?: CanvasRenderingContext2D }).cv || ((placeAnn as unknown as { cv?: CanvasRenderingContext2D }).cv = document.createElement('canvas').getContext('2d')!);
      cv.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const m = cv.measureText(pb.textContent || 'problemi');
      const fa = m.fontBoundingBoxAscent ?? fs * 0.95,
        asc = m.actualBoundingBoxAscent || fs * 0.75,
        desc = m.actualBoundingBoxDescent || fs * 0.2;
      const base = P.top + fa,
        gy = ((base - asc) + (base + desc)) / 2,
        cx = (P.left + P.right) / 2,
        rx = P.width / 2 + fs * 0.2,
        ry = (asc + desc) / 2 + fs * 0.12;
      const w = rx * 2 + fs * 0.6,
        h = ry * 2 + fs * 0.6,
        ox = cx - w / 2,
        oy = gy - h / 2;
      let d = '';
      const N = 48;
      for (let i = 0; i <= N; i++) {
        const t = i / N,
          ang = -2.5 + t * Math.PI * 2 * 1.1,
          k = 0.98 + t * 0.05 + Math.sin(t * 9) * 0.01;
        /* superellisse: angoli pieni, così il cerchio abbraccia la parola senza tagliarla */
        const co = Math.cos(ang),
          si = Math.sin(ang),
          q = 2 / 3.4;
        const x = w / 2 + Math.sign(co) * Math.abs(co) ** q * rx * k,
          y = h / 2 + Math.sign(si) * Math.abs(si) ** q * ry * k;
        d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
      }
      c.style.left = ox - H.left + 'px';
      c.style.top = oy - H.top + 'px';
      c.style.width = w + 'px';
      c.style.height = h + 'px';
      c.setAttribute('viewBox', `0 0 ${w.toFixed(0)} ${h.toFixed(0)}`);
      c.setAttribute('preserveAspectRatio', 'none');
      if (c.dataset.d !== d) {
        c.dataset.d = d;
        c.innerHTML = `<path d="${d}" pathLength="1"/>`;
      }
      if (innerWidth < 860) {
        /* mobile: la nota vive accanto al cerchio ("…e io lo sistemo ✓"), mai oltre il bordo */
        const nw = n.offsetWidth || 70;
        let nl = ox + w - H.left + 3;
        const maxL = innerWidth - H.left - nw - 8;
        if (nl > maxL) nl = maxL;
        n.style.left = nl + 'px';
        n.style.top = gy - H.top - 12 + 'px';
      } else {
        n.style.left = R.right - H.left - 8 + 'px';
        n.style.top = R.bottom - H.top - 14 + 'px';
      }
      sp.style.left = R.right - H.left + 6 + 'px';
      sp.style.top = R.top - H.top - 4 + 'px';
      sp.style.width = '38px';
    };
    /* aeroplanino di carta: traiettoria con un giro della morte, solo desktop */
    const plane = $('#v2Plane') as HTMLElement,
      trail = $('#v2Trail') as SVGSVGElement;
    const placePlane = () => {
      if (!plane || mobile || !hoverable || reduce) return;
      const W = innerWidth,
        Hh = innerHeight,
        x = (v: number) => (v * W).toFixed(0),
        y = (v: number) => (v * Hh).toFixed(0);
      const d = `M${x(-0.04)} ${y(0.72)} C${x(0.1)} ${y(0.5)} ${x(0.16)} ${y(0.26)} ${x(0.34)} ${y(0.2)} C${x(0.46)} ${y(0.16)} ${x(0.56)} ${y(0.1)} ${x(0.6)} ${y(0.2)} C${x(0.64)} ${y(0.3)} ${x(0.5)} ${y(0.3)} ${x(0.5)} ${y(0.2)} C${x(0.5)} ${y(0.08)} ${x(0.7)} ${y(0.1)} ${x(0.82)} ${y(0.16)} C${x(0.92)} ${y(0.2)} ${x(1.0)} ${y(0.14)} ${x(1.06)} ${y(0.08)}`;
      plane.style.offsetPath = `path("${d}")`;
      trail.setAttribute('viewBox', `0 0 ${W} ${Hh}`);
      trail.querySelector('path')!.setAttribute('d', d);
    };
    const placeAll = () => {
      placeAnn();
      placePlane();
    };
    /* suono di pennarello quando parte il cerchio su "problemi" (animationstart risale dal path fino all'svg) */
    ($('#annCircle') as HTMLElement).addEventListener('animationstart', () => {
      (window as unknown as { __sfx?: (n: string) => void }).__sfx?.('scribble');
    });
    new ResizeObserver(placeAll).observe(hcEl);
    addEventListener('resize', placeAll);
    document.fonts && document.fonts.ready.then(placeAll);
    placeAll();
    /* il loader chiede una misura fresca un attimo prima di far partire la sequenza */
    addEventListener('hero:prep', placeAll);
    (window as unknown as { __heroReady?: boolean }).__heroReady = true;
    dispatchEvent(new Event('hero:ready')); /* il loader aspetta questo: listener e prima misura sono pronti */
    [600, 1500].forEach((t) => setTimeout(placeAll, t));
    if (art && sec) {
      if ('IntersectionObserver' in window)
        new IntersectionObserver(([en]) => art.classList.toggle('paused', !en.isIntersecting), { threshold: 0 }).observe(sec);
      /* desktop: la hero resta ferma (sticky) e la sezione dopo la ricopre; l'arte si ferma quando è coperta e il testo sale piano (parallasse) */
      if (!mobile && matchMedia('(min-width: 860px)').matches) {
        let tk = false;
        const onSc = () => {
          tk = false;
          const yy = scrollY,
            p = Math.min(1, Math.max(0, yy / vh));
          sec.style.setProperty('--vp', p.toFixed(3));
          art.classList.toggle('paused', yy > vh * 1.05);
        };
        addEventListener(
          'scroll',
          () => {
            if (!tk) {
              tk = true;
              requestAnimationFrame(onSc);
            }
          },
          { passive: true }
        );
        onSc();
      }
      if (hoverable && !reduce) {
        let pr = 0,
          mx = 0,
          my = 0;
        sec.addEventListener(
          'pointermove',
          (e) => {
            mx = (e.clientX / innerWidth - 0.5) * 2;
            my = (e.clientY / innerHeight - 0.5) * 2;
            if (!pr)
              pr = requestAnimationFrame(() => {
                pr = 0;
                art.style.setProperty('--px', mx.toFixed(3));
                art.style.setProperty('--py', my.toFixed(3));
              });
          },
          { passive: true }
        );
      }
    }
  }
  let lt = 0;
  const ro = new ResizeObserver(() => {
    cancelAnimationFrame(lt);
    lt = requestAnimationFrame(layout);
  });
  ro.observe(document.body);
  addEventListener('load', layout);
  document.fonts && document.fonts.ready.then(layout);
  layout();
  requestAnimationFrame(frame);
}
