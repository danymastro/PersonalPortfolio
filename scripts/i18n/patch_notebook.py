import re
def load(p): return open(p).read()
def save(p,s): open(p,'w').write(s)
# ---- pages.ts: ogni stringa italiana tra apici diventa T('it','en')
p='src/components/notebook/pages.ts'; s=load(p)
PAIRS=[
("La mia startup","My startup"),("Bus e passaggi in Molise","Buses and rides in Molise"),("Gestionale e CMS","Management system & CMS"),("Quello che giro e monto","What I shoot and edit"),
("Web Summit, Lisbona","Web Summit, Lisbon"),("Il problema","The problem"),
("Gli eventi si scorrono invece di viverli. Volevo vedere chi c’è e conoscerlo prima di arrivare.","Events get scrolled instead of lived. I wanted to see who’s there and meet them before arriving."),
("PRESENTATA A LISBONA","PITCHED IN LISBON"),("Cosa ho fatto","What I did"),
("App, brand, sito e motion. Tutto da una mano sola, dall’idea ai feedback degli utenti.","App, brand, website and motion. All by one pair of hands, from the idea to user feedback."),
("apri il sito ↗","open the site ↗"),("apri la web app ↗","open the web app ↗"),
("“Posso","“Can I"),("tornare?”","get back?”"),
("Orari in PDF sparsi su siti diversi. Sai come andare, non sai mai con certezza come tornare. E la sera si resta a piedi.","Timetables in PDFs scattered across different sites. You know how to get there, but never for sure how to get back. And at night you end up stranded."),
("orari e linee in un’unica ricerca, senza account","timetables and lines in a single search, no account"),
("FASE PILOTA 2026","PILOT PHASE 2026"),
("Passaggi in auto condivisi verso eventi e serate. Si dividono solo le spese.","Shared car rides to events and nights out. You only split the costs."),
("Posso tornare?","Can I get back?"),("andata e ritorno, sempre","there and back, always"),
("Cos’è","What it is"),("Uno show dal vivo, con il suo sito.","A live show, with its own website."),
("L’idea visiva","The visual idea"),("Il sito deve sembrare la serata: buio, verde neon, foglie ovunque e il logo al centro del palco.","The site has to feel like the night: dark, neon green, leaves everywhere and the logo at centre stage."),
("Portare online un servizio umano e scientifico senza farlo sembrare il solito sito di fitness.","Taking a human, science-based service online without making it look like the usual fitness site."),
("Prima la fiducia","Trust first"),("pacchetti chiari, recensioni reali, pubblicazioni scientifiche","clear packages, real reviews, scientific publications"),
("PRENOTA","BOOK"),("CONSULENZE INTEGRATE","INTEGRATED CONSULTATIONS"),("allenamento","training"),("nutrizione","nutrition"),
("Design, prenotazione consulenze, blog e contenuti. Dal primo schizzo al dominio live.","Design, consultation booking, blog and content. From the first sketch to the live domain."),
("allenamento e nutrizione","training and nutrition"),
("Atleti, rinnovi, certificati medici e scadenze sparsi ovunque. Ore di lavoro manuale ogni settimana.","Athletes, renewals, medical certificates and deadlines scattered everywhere. Hours of manual work every week."),
("1 pannello","1 panel"),("per tutta la società sportiva","for the whole sports club"),("VERIFICATO","VERIFIED"),("CERTIFICATI E SCADENZE","CERTIFICATES AND DEADLINES"),
("Per il club","For the club"),("News, gare, risultati e gallerie: il club pubblica da solo, in pochi secondi.","News, competitions, results and galleries: the club publishes by itself, in seconds."),
("girati, montati, pubblicati","shot, edited, published"),("in montaggio","being edited"),("presto qui","coming soon"),
("progetti + video","projects + videos"),("questo raccoglitore è di","this binder belongs to"),
("Nota","Note"),("Sfoglia pure. Ogni foto e cartellino si apre.","Flip through. Every photo and tag opens."),
("La prossima","Is the next"),("pagina è tua?","page yours?"),("Da fare","To do"),
("Hai un’idea, un gestionale da rifare o un video da girare? Raccontamela, ne riempiamo una pagina insieme.","Got an idea, a management system to rebuild or a video to shoot? Tell me about it, we’ll fill a page together."),
("Parliamone","Let’s talk"),("scrivimi da qui ↗","write to me here ↗"),
]
for it,en in PAIRS:
    q="'"+it+"'"; q2="`"+it+"`"; hit=False
    # evita doppioni: protezione contro doppia sostituzione
    for a in (q,):
        if a in s:
            s=s.replace(a,"T('%s', '%s')"%(it,en)); hit=True
    assert hit,'MISSING '+it
# pezzi con template string
def R(a,b):
    global s
    assert a in s,a[:70]; s=s.replace(a,b)
R("`Apri ${name}`","`${T('Apri', 'Open')} ${name}`")
R("`Guarda ${v.m.title}`","`${T('Guarda', 'Watch')} ${v.m.title}`")
R("`Vai a ${n}`","`${T('Vai a', 'Go to')} ${n}`")
R("name: n > 1 ? `Video e reel ${s + 1}` : 'Video e reel'","name: n > 1 ? `${T('Video e reel', 'Videos & reels')} ${s + 1}` : T('Video e reel', 'Videos & reels')")
R("f.text('girati","f.text('girati") if False else None
R("import type { ResolvedMedia } from '../../data/notebookMedia';","import type { ResolvedMedia } from '../../data/notebookMedia';\nimport { T } from '../../i18n/site';")
save(p,s)
# ---- ProjectsBinder.tsx
p='src/components/ProjectsBinder.tsx'; s=load(p)
R("'trascina per girargli intorno'","T('trascina per girargli intorno', 'drag to spin it around')")
R("'tocca per sfogliare'","T('tocca per sfogliare', 'tap to flip through')")
R("'trascina per aprirlo'","T('trascina per aprirlo', 'drag to open it')")
R("(st.turned === 1 ? 'Indice' : 'Ultima pagina')","(st.turned === 1 ? T('Indice', 'Contents') : T('Ultima pagina', 'Last page'))")
R('aria-label="Danilo’s Notebook, raccoglitore dei progetti"',"aria-label={T('Danilo’s Notebook, raccoglitore dei progetti', 'Danilo’s Notebook, a binder of projects')}")
R('aria-label="Usa le frecce per sfogliare"',"aria-label={T('Usa le frecce per sfogliare', 'Use the arrow keys to flip through')}")
R("sto prendendo il quaderno…","{T('sto prendendo il quaderno…', 'grabbing the notebook…')}")
R('aria-label="Pagina precedente"',"aria-label={T('Pagina precedente', 'Previous page')}")
R('aria-label="Pagina successiva"',"aria-label={T('Pagina successiva', 'Next page')}")
R(">Sfoglia</button>",">{T('Sfoglia', 'Flip')}</button>")
R(">Ventaglio</button>",">{T('Ventaglio', 'Fan')}</button>")
R(">Ruota</button>",">{T('Ruota', 'Spin')}</button>")
R("disabled={st.turned === 0}>Chiudi</button>","disabled={st.turned === 0}>{T('Chiudi', 'Close')}</button>")
R("Guarda il video: {m.title}","{T('Guarda il video', 'Watch the video')}: {m.title}")
R("Apri su {m.kind === 'youtube' ? 'YouTube' : 'Instagram'} ↗","{T('Apri su', 'Open on')} {m.kind === 'youtube' ? 'YouTube' : 'Instagram'} ↗")
R("onClick={onClose}>Chiudi</button>","onClick={onClose}>{T('Chiudi', 'Close')}</button>")
R("import { createPortal }","import { T } from '../i18n/site';\nimport { createPortal }") if "import { createPortal }" in s else None
save(p,s)
p='src/components/notebook/scene.ts'; s=load(p)
R("this.o.onHover('cerco la pagina…')","this.o.onHover(T('cerco la pagina…', 'finding the page…'))")
s="import { T } from '../../i18n/site';\n"+s
save(p,s)
p='src/data/notebookMedia.ts'; s=load(p)
R("title: 'Ci vediamo stasera'","title: T('Ci vediamo stasera', 'See you tonight')")
R("title: 'Lo stand, in loop'","title: T('Lo stand, in loop', 'The booth, on loop')")
R("title: 'Mascotte VibesOut, motion'","title: T('Mascotte VibesOut, motion', 'VibesOut mascot, motion')")
s=s.replace("export interface Media {","import { T } from '../i18n/site';\n\nexport interface Media {",1)
save(p,s)
print('ok')
