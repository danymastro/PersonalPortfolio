import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Code2,
  Bot,
  Film,
  Cpu,
  Palette,
  ArrowUpRight,
  Github,
  Linkedin,
  Instagram,
} from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import { useLanguage } from '../i18n/LanguageContext';
import { TravelGlobe } from './TravelGlobe';

gsap.registerPlugin(ScrollTrigger);

interface AboutProps {
  onOpenContact: () => void;
}

export const AboutSection: React.FC<AboutProps> = ({ onOpenContact }) => {
  const { personal, aboutStats } = PORTFOLIO_DATA;
  const { language, t } = useLanguage();
  const isIt = language === 'it';
  const sectionRef = useRef<HTMLElement>(null);

  // GSAP ScrollTrigger animations for Polaroids, skill stamps & metrics
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.polaroid-left',
        { y: 50, rotation: -8, opacity: 0.7 },
        {
          y: -18,
          rotation: -2,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
            end: 'center 35%',
            scrub: 1,
          },
        }
      );

      gsap.fromTo(
        '.polaroid-right',
        { y: 70, rotation: 8, opacity: 0.7 },
        {
          y: -24,
          rotation: 3,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
            end: 'center 35%',
            scrub: 1,
          },
        }
      );

      gsap.from('.skill-stamp-item', {
        y: 20,
        scale: 0.88,
        opacity: 0,
        stagger: 0.08,
        duration: 0.5,
        ease: 'back.out(1.6)',
        scrollTrigger: {
          trigger: '.skill-stamps-wrap',
          start: 'top 86%',
          once: true,
        },
      });

      gsap.from('.about-stat-card', {
        y: 26,
        opacity: 0,
        stagger: 0.09,
        duration: 0.55,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.about-stats-grid',
          start: 'top 88%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const skillStamps = [
    {
      label: isIt ? 'Software & App' : 'Software & Apps',
      bg: '#F4C430',
      text: '#1A1918',
      icon: Code2,
      iconBg: '#FDE047',
    },
    {
      label: isIt ? 'Video & Motion' : 'Video & Motion',
      bg: '#EC4899',
      text: '#FFFFFF',
      icon: Film,
      iconBg: '#F472B6',
    },
    {
      label: isIt ? 'Grafiche & Brand' : 'Graphics & Brand',
      bg: '#16A34A',
      text: '#FFFFFF',
      icon: Palette,
      iconBg: '#22C55E',
    },
    {
      label: isIt ? 'Firmware & Hardware' : 'Firmware & Hardware',
      bg: '#2563EB',
      text: '#FFFFFF',
      icon: Cpu,
      iconBg: '#3B82F6',
    },
    {
      label: isIt ? 'AI & Automazioni' : 'AI & Automations',
      bg: '#9333EA',
      text: '#FFFFFF',
      icon: Bot,
      iconBg: '#A855F7',
    },
  ];

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative pb-20 sm:pb-28 pt-4 px-4 sm:px-8 notebook-paper overflow-hidden"
    >
      <div className="max-w-6xl mx-auto">
        {/* Hand-drawn Curved Divider + "about me!" label */}
        <div className="relative mb-12 sm:mb-16">
          <svg
            viewBox="0 0 1200 44"
            className="w-full h-7 sm:h-10 text-slate-900/20"
            fill="none"
            preserveAspectRatio="none"
          >
            <path
              d="M0 36 Q 600 -10 1200 36"
              stroke="currentColor"
              strokeWidth="1.5"
            />
          </svg>
          <span className="inline-block font-hand text-xl sm:text-2xl text-slate-600 -mt-1 ml-2 sm:ml-6 -rotate-2">
            {isIt ? 'chi sono!' : 'about me!'}
          </span>
        </div>

        {/* Boxed Section Title */}
        <div className="flex justify-center mb-10 sm:mb-12">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="px-6 py-1.5 bg-[#FAF9F5] border-[1.5px] border-slate-900 rounded-[2px] shadow-[2px_2px_0_rgba(0,0,0,0.08)]"
          >
            <h2 className="font-space font-semibold text-2xl sm:text-3xl tracking-tight text-slate-900">
              {isIt ? 'chi sono' : "what's up"}
            </h2>
          </motion.div>
        </div>

        {/* Scrapbook 3-Column Grid: Polaroid Left | Narrative & Stamps Center | Polaroid Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center">
          {/* Left Polaroid: Danilo on Stage (IMG_6133.JPG) */}
          <div className="lg:col-span-3 flex justify-center order-2 lg:order-1">
            <div className="polaroid-left relative w-56 sm:w-60 will-change-transform">
              <span className="absolute -top-3 -left-3 w-12 h-4 bg-[#93C5FD]/75 -rotate-45 z-20 pointer-events-none" />
              <span className="absolute -top-3 -right-3 w-12 h-4 bg-[#FDE68A]/85 rotate-45 z-20 pointer-events-none" />

              <div className="polaroid-card hover:scale-[1.03] transition-transform duration-300">
                <div className="aspect-[4/4.3] w-full overflow-hidden bg-slate-900">
                  <img
                    src={personal.stagePhoto}
                    alt="Danilo Mastropaolo — Startup Showcase"
                    className="w-full h-full object-cover object-[35%_28%]"
                  />
                </div>
                <p className="mt-2.5 text-center font-hand text-base text-slate-600">
                  Startup Showcase · VibesOut
                </p>
              </div>
            </div>
          </div>

          {/* Center Narrative & Postage-Stamp Skill Tags */}
          <div className="lg:col-span-6 text-center space-y-6 order-1 lg:order-2 px-1 sm:px-4">
            {/* Expressive Handwritten Lead */}
            <p className="font-hand text-2xl sm:text-[30px] leading-[1.35] text-slate-800">
              {isIt ? (
                <>
                  Non faccio solo siti o piattaforme: costruisco{' '}
                  <span className="underline decoration-[#F4C430] decoration-4 underline-offset-2">
                    qualsiasi prodotto digitale
                  </span>
                  . ✨ Dal software full-stack ai video e alle grafiche, fino al firmware per hardware. Studio Informatica a UniMol e ho fondato{' '}
                  <span className="underline decoration-[#D0FF71] decoration-4 underline-offset-2">
                    VibesOut
                  </span>
                  . 🚀
                </>
              ) : (
                <>
                  I don&apos;t just build platforms — I create{' '}
                  <span className="underline decoration-[#F4C430] decoration-4 underline-offset-2">
                    anything digital
                  </span>
                  . ✨ From full-stack apps to video production, graphics, and even hardware firmware. Studying CS at UniMol &amp; founder of{' '}
                  <span className="underline decoration-[#D0FF71] decoration-4 underline-offset-2">
                    VibesOut
                  </span>
                  . 🚀
                </>
              )}
            </p>

            {/* Postage-Stamp Scalloped Skill Stickers */}
            <div className="skill-stamps-wrap flex flex-wrap items-center justify-center gap-2.5 pt-2">
              {skillStamps.map((stamp) => {
                const Icon = stamp.icon;
                return (
                  <div
                    key={stamp.label}
                    className="skill-stamp-item inline-flex items-center gap-1.5"
                  >
                    <span
                      className="stamp-pill px-3.5 py-1.5 text-xs sm:text-sm font-space font-bold tracking-tight"
                      style={{ backgroundColor: stamp.bg, color: stamp.text }}
                    >
                      {stamp.label}
                    </span>
                    <span
                      className="stamp-pill w-8 h-8 inline-flex items-center justify-center"
                      style={{ backgroundColor: stamp.iconBg, color: stamp.text }}
                      aria-hidden="true"
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Secondary concise bio note */}
            <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-xl mx-auto">
              {t.about.paragraphs[1]}
            </p>

            {/* Inline Quick Links */}
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <a
                href="https://github.com/danymastro"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-black/20 text-xs font-mono font-bold text-slate-800 hover:border-black hover:bg-[#F4C430]/30 transition-colors"
              >
                <Github className="w-3.5 h-3.5" />
                <span>GitHub</span>
              </a>
              <a
                href="https://www.linkedin.com/in/danilo-mastropaolo-3a4498355"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-black/20 text-xs font-mono font-bold text-slate-800 hover:border-black hover:bg-[#93C5FD]/30 transition-colors"
              >
                <Linkedin className="w-3.5 h-3.5" />
                <span>LinkedIn</span>
              </a>
              <a
                href="https://www.instagram.com/danilo.mastropaolo"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-black/20 text-xs font-mono font-bold text-slate-800 hover:border-black hover:bg-[#F9A8D4]/30 transition-colors"
              >
                <Instagram className="w-3.5 h-3.5" />
                <span>Instagram</span>
              </a>
              <button
                onClick={onOpenContact}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1A1918] text-white text-xs font-mono font-bold hover:bg-[#2563EB] transition-colors"
              >
                <span>{t.about.getInTouch}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Right Polaroid: Danilo at Web Summit Lisbon */}
          <div className="lg:col-span-3 flex justify-center order-3">
            <div className="polaroid-right relative w-56 sm:w-60 will-change-transform">
              <span className="absolute -top-3 -left-3 w-12 h-4 bg-[#F9A8D4]/75 -rotate-45 z-20 pointer-events-none" />
              <span className="absolute -top-3 -right-3 w-12 h-4 bg-[#A7F3D0]/85 rotate-45 z-20 pointer-events-none" />

              <div className="polaroid-card hover:scale-[1.03] transition-transform duration-300">
                <div className="aspect-[4/4.3] w-full overflow-hidden bg-[#0F172A]">
                  <img
                    src={personal.webSummitPhoto}
                    alt="Danilo Mastropaolo — Web Summit Lisbon"
                    className="w-full h-full object-cover object-[68%_32%]"
                  />
                </div>
                <p className="mt-2.5 text-center font-hand text-base text-slate-600">
                  Web Summit · Lisbon
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Compact Tactile Metrics Row */}
        <div className="about-stats-grid grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mt-14 sm:mt-16 max-w-4xl mx-auto">
          {aboutStats.map((s) => {
            const copy = t.about.stats[s.id as keyof typeof t.about.stats];
            if (!copy) return null;
            return (
              <div
                key={s.id}
                className="about-stat-card p-4 rounded-xl bg-white/95 border-2 border-black shadow-[3px_3px_0_rgba(0,0,0,1)] text-center"
              >
                <p
                  className="font-syne font-extrabold text-3xl sm:text-4xl text-slate-900"
                  style={{ color: s.accent === '#FDE047' ? '#1A1918' : s.accent }}
                >
                  {s.value}
                </p>
                <p className="text-[11px] font-mono font-bold text-slate-600 uppercase tracking-tight mt-1">
                  {copy}
                </p>
              </div>
            );
          })}
        </div>

        {/* Travel & Exploration 3D Globe */}
        <div className="pt-14 sm:pt-18">
          <TravelGlobe />
        </div>
      </div>
    </section>
  );
};
