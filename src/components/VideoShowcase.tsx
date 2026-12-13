import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Film, Play, Youtube, Clapperboard, X } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import { useLanguage } from '../i18n/LanguageContext';

gsap.registerPlugin(ScrollTrigger);

export const VideoShowcase: React.FC = () => {
  const { videos, personal } = PORTFOLIO_DATA;
  const { language } = useLanguage();
  const isIt = language === 'it';

  const sectionRef = useRef<HTMLElement>(null);
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.video-reel-card', {
        y: 44,
        opacity: 0,
        stagger: 0.12,
        duration: 0.65,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.video-reels-grid',
          start: 'top 84%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="videos"
      className="relative py-20 sm:py-28 px-4 sm:px-8 notebook-paper border-t-2 border-black/15 overflow-hidden"
    >
      <div className="max-w-6xl mx-auto">
        {/* Header Row */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6 mb-12 sm:mb-16">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F4C430] border-2 border-black text-[10px] font-mono font-bold uppercase tracking-[0.2em] neo-shadow-sm text-black">
              <Clapperboard className="w-3.5 h-3.5" />
              <span>{isIt ? 'PRODUZIONI VIDEO & MOTION' : 'VIDEO & MOTION REELS'}</span>
            </span>

            <h2 className="text-4xl sm:text-6xl font-extrabold font-syne tracking-tighter text-[#1A1918] leading-[0.95]">
              {isIt ? 'NON SOLO' : 'NOT JUST'}{' '}
              <span className="text-[#2563EB]">{isIt ? 'CODICE.' : 'CODE.'}</span>
            </h2>
          </div>

          <div className="flex items-center gap-4 max-w-md">
            {/* Scattered Polaroid of Web Summit ALPHA badge (IMG_5814.HEIC) */}
            <div className="hidden sm:block shrink-0 w-16 h-20 rounded-lg overflow-hidden border-2 border-black bg-white p-1 -rotate-6 neo-shadow-sm">
              <img
                src={personal.webSummitBadgePhoto}
                alt="Web Summit ALPHA Badge"
                className="w-full h-full object-cover object-bottom rounded-[3px]"
              />
            </div>

            <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed">
              {isIt
                ? 'Video promozionali, motion graphics, animazioni 3D e grafiche: una selezione dei contenuti che produco, pronti per lo streaming dal mio canale YouTube.'
                : 'Promo videos, motion graphics, 3D animations, and visual assets — a selection of productions embedded straight from my YouTube channel.'}
            </p>
          </div>
        </div>

        {/* Video Cards Grid */}
        <div className="video-reels-grid grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-7">
          {videos.map((video, idx) => {
            const title = isIt ? video.titleIt : video.titleEn;
            const category = isIt ? video.categoryIt : video.categoryEn;
            const isPlaying = activeVideoId === video.id;
            const hasYoutube = Boolean(video.youtubeId && video.youtubeId.trim().length > 0);
            const hasLocalMp4 = Boolean(video.localPreviewMp4);

            return (
              <article
                key={video.id}
                className="video-reel-card group relative flex flex-col bg-white border-2 border-black rounded-2xl overflow-hidden neo-shadow hover:-translate-y-1.5 transition-transform duration-300"
              >
                {/* Brutalist Top Tape Bar */}
                <div
                  className="px-4 py-2 border-b-2 border-black flex items-center justify-between text-[10px] font-mono font-bold uppercase tracking-widest text-black"
                  style={{ backgroundColor: video.accent }}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Film className="w-3.5 h-3.5" />
                    <span>REEL 0{idx + 1}</span>
                  </span>
                  <span className="px-2 py-0.5 bg-black text-white rounded text-[9px]">
                    {video.duration}
                  </span>
                </div>

                {/* Video Viewport (16:9) */}
                <div className="relative aspect-video bg-[#141414] overflow-hidden">
                  {hasYoutube && isPlaying ? (
                    <div className="relative w-full h-full">
                      <iframe
                        src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&rel=0`}
                        title={title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="w-full h-full border-0"
                      />
                      <button
                        onClick={() => setActiveVideoId(null)}
                        aria-label="Close video"
                        className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/80 text-white border border-white/30 flex items-center justify-center hover:bg-black"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : hasLocalMp4 && !hasYoutube ? (
                    <video
                      src={video.localPreviewMp4}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div
                      onClick={() => {
                        if (hasYoutube) setActiveVideoId(video.id);
                      }}
                      className={`relative w-full h-full ${hasYoutube ? 'cursor-pointer' : ''}`}
                    >
                      <img
                        src={
                          hasYoutube
                            ? `https://img.youtube.com/vi/${video.youtubeId}/hqdefault.jpg`
                            : video.poster
                        }
                        alt={title}
                        className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent flex flex-col items-center justify-center p-4 text-center">
                        <div
                          className="w-14 h-14 rounded-full border-2 border-black flex items-center justify-center neo-shadow-sm transition-transform group-hover:scale-110"
                          style={{ backgroundColor: video.accent }}
                        >
                          <Play className="w-6 h-6 fill-black text-black ml-0.5" />
                        </div>

                        {!hasYoutube && (
                          <span className="mt-3 px-2.5 py-1 rounded bg-black/85 border border-white/25 text-[10px] font-mono font-bold text-white uppercase tracking-wider inline-flex items-center gap-1.5">
                            <Youtube className="w-3.5 h-3.5 text-[#EF4444]" />
                            <span>{isIt ? 'Embed YouTube pronto' : 'YouTube embed ready'}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between gap-3 bg-[#FFFDF5]">
                  <div>
                    <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-slate-500">
                      {category}
                    </span>
                    <h3 className="font-syne font-extrabold text-xl text-slate-900 leading-tight mt-1">
                      {title}
                    </h3>
                  </div>

                  <div className="pt-3 border-t border-black/10 flex items-center justify-between text-[11px] font-mono font-bold text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <Youtube className="w-3.5 h-3.5 text-[#EF4444]" />
                      <span>{hasYoutube ? 'YouTube HD' : hasLocalMp4 ? 'Live Preview' : 'YouTube Embed'}</span>
                    </span>
                    {hasYoutube && !isPlaying && (
                      <button
                        onClick={() => setActiveVideoId(video.id)}
                        className="underline decoration-2 underline-offset-2 text-black hover:text-[#2563EB]"
                      >
                        {isIt ? 'Guarda ora ↗' : 'Watch now ↗'}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
