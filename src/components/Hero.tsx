import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, Cpu, Film, Mail, Sparkles } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import { scrollToTarget } from './SmoothScrollProvider';

gsap.registerPlugin(ScrollTrigger);

interface HeroProps {
  onOpenContact: () => void;
}

const RotatingWord: React.FC<{ words: string[] }> = ({ words }) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % words.length);
    }, 2500);
    return () => window.clearInterval(id);
  }, [words.length]);

  useEffect(() => {
    setIndex(0);
  }, [words]);

  return (
    <span className="relative inline-flex align-bottom overflow-hidden h-[1.4em] min-w-[10ch]">
      <AnimatePresence mode="wait">
        <motion.span
          key={words[index]}
          initial={{ y: '105%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: '-105%', opacity: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="whitespace-nowrap font-bold text-[#2563EB]"
        >
          {words[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
};

export const Hero: React.FC<HeroProps> = ({ onOpenContact }) => {
  const { language, t } = useLanguage();
  const { personal } = PORTFOLIO_DATA;
  const isIt = language === 'it';

  const heroRef = useRef<HTMLElement>(null);

  // GSAP ScrollTrigger parallax on Hero elements
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to('.hero-float-left', {
        y: -48,
        x: -18,
        rotation: -14,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 1,
        },
      });

      gsap.to('.hero-float-right', {
        y: -56,
        x: 18,
        rotation: 14,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 1,
        },
      });

      gsap.to('.hero-name-box', {
        y: -24,
        scale: 0.96,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 1,
        },
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <header
      ref={heroRef}
      id="hero"
      className="relative w-full pt-28 sm:pt-32 pb-14 sm:pb-20 px-4 sm:px-8 overflow-hidden notebook-paper"
    >
      <div className="max-w-4xl mx-auto relative flex flex-col items-center text-center">
        {/* Top floating stickers */}
        <div className="w-full max-w-2xl flex items-center justify-between mb-3 sm:mb-2 px-1 sm:px-6">
          <motion.span
            initial={{ opacity: 0, rotate: -6, y: -8 }}
            animate={{ opacity: 1, rotate: -3, y: 0 }}
            transition={{ duration: 0.5 }}
            className="hero-float-left inline-block px-3 py-1 rounded-full bg-[#B7E4C7] text-[#1B4332] text-[10px] sm:text-[11px] font-mono font-bold uppercase tracking-wider shadow-xs border border-black/15"
          >
            {isIt ? 'CODE · VIDEO · HARDWARE' : 'CODE · VIDEO · HARDWARE'}
          </motion.span>

          <motion.span
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.05 }}
            className="font-hand text-xl sm:text-2xl text-slate-700 leading-none relative"
          >
            {isIt ? 'mi chiamo' : 'my name is'}
            <svg
              viewBox="0 0 110 10"
              className="w-20 sm:w-24 h-2.5 mx-auto -mt-0.5 text-slate-800/70"
              fill="none"
            >
              <path
                d="M2 6.5C32 3 76 3.5 108 5.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </motion.span>

          <motion.span
            initial={{ opacity: 0, rotate: 6, y: -8 }}
            animate={{ opacity: 1, rotate: 2, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="hero-float-right inline-block px-3 py-1 rounded-full bg-[#FDE68A] text-[#78350F] text-[10px] sm:text-[11px] font-mono font-bold uppercase tracking-wider shadow-xs border border-black/15"
          >
            {isIt ? '360° DIGITALE' : '360° DIGITAL'}
          </motion.span>
        </div>

        {/* Centerpiece: Framed Pixel/Blocky Name Box */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="hero-name-box relative my-2 sm:my-3"
        >
          <div className="px-7 sm:px-14 py-3 sm:py-5 border-[1.5px] border-[#E07A5F] bg-[#FAF9F5]/85 rounded-[4px] shadow-[0_2px_0_rgba(224,122,95,0.2)]">
            <h1 className="font-pixel font-bold text-5xl sm:text-7xl md:text-[84px] leading-none tracking-tight text-[#1A1918] select-none">
              DANILO
            </h1>
          </div>

          {/* Left annotation sticker + hand-drawn arrow */}
          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.25, duration: 0.5 }}
            className="hidden sm:flex items-center gap-1.5 absolute -left-36 -bottom-6"
          >
            <span className="px-2.5 py-1 bg-[#F4C430] text-[#1A1918] font-hand font-bold text-lg leading-none -rotate-3 shadow-xs border border-black/15 rounded-[3px]">
              Digital Builder
            </span>
            <svg width="26" height="22" viewBox="0 0 26 22" fill="none" className="text-slate-700 -mt-3">
              <path
                d="M2 19C9 15 16 10 23 3M23 3L16 3.5M23 3L21.5 10"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </motion.div>

          {/* Right annotation sticker + hand-drawn arrow */}
          <motion.div
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="hidden sm:flex items-center gap-1.5 absolute -right-36 -bottom-6"
          >
            <svg width="26" height="22" viewBox="0 0 26 22" fill="none" className="text-slate-700 -mt-3">
              <path
                d="M24 19C17 15 10 10 3 3M3 3L10 3.5M3 3L4.5 10"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="px-2.5 py-1 bg-[#A7F3D0] text-[#064E3B] font-hand font-bold text-lg leading-none rotate-3 shadow-xs border border-black/15 rounded-[3px]">
              Campobasso, IT
            </span>
          </motion.div>
        </motion.div>

        {/* Live Status Line */}
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.45 }}
          className="mt-4 sm:mt-5 inline-flex items-center gap-2 text-[10px] sm:text-xs font-mono font-bold uppercase tracking-[0.16em] text-slate-700"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#2563EB] opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#2563EB]" />
          </span>
          <span>
            {isIt
              ? 'APERTO A NUOVI PROGETTI E SFIDE INTERESSANTI'
              : 'OPEN TO NEW WORK AND GOOD PROBLEMS'}
          </span>
        </motion.div>

        {/* Floating Small Profile Medallions + Main Statement */}
        <div className="relative w-full max-w-3xl mt-7 sm:mt-9 flex flex-col items-center">
          {/* Left Floating Circular Profile Photo (IMG_6133.JPG) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, type: 'spring', stiffness: 220 }}
            whileHover={{ scale: 1.12, rotate: -6 }}
            onClick={() => scrollToTarget('#about')}
            title="Danilo Mastropaolo"
            className="hero-float-left hidden md:block absolute left-2 lg:-left-4 -top-4 w-14 h-14 rounded-full p-0.5 bg-gradient-to-tr from-[#E07A5F] to-[#F4C430] shadow-md cursor-pointer"
          >
            <img
              src={personal.avatar}
              alt={personal.name}
              className="w-full h-full rounded-full object-cover object-top border-2 border-[#FAF9F5]"
            />
          </motion.div>

          {/* Right Floating Circular Photo (Web Summit Lisbon) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.38, type: 'spring', stiffness: 220 }}
            whileHover={{ scale: 1.12, rotate: 6 }}
            onClick={() => scrollToTarget('#venture')}
            title="Danilo @ Web Summit Lisbon"
            className="hero-float-right hidden md:block absolute right-2 lg:-right-4 top-3 w-14 h-14 rounded-full p-0.5 bg-gradient-to-tr from-[#2563EB] to-[#D0FF71] shadow-md cursor-pointer"
          >
            <img
              src={personal.webSummitPhoto}
              alt="Danilo Web Summit"
              className="w-full h-full rounded-full object-cover object-[70%_28%] border-2 border-[#FAF9F5]"
            />
          </motion.div>

          {/* Mobile small profile badge */}
          <div className="flex md:hidden items-center gap-2.5 mb-4 px-3 py-1.5 rounded-full bg-white border border-black/15 shadow-xs">
            <img
              src={personal.avatar}
              alt={personal.name}
              className="w-8 h-8 rounded-full object-cover object-top border border-black/20"
            />
            <span className="text-xs font-mono font-bold text-slate-700">
              Code · Video · Grafiche · Firmware
            </span>
          </div>

          {/* Crisp 360° Digital Statement Headline */}
          <motion.h2
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.55 }}
            className="text-3xl sm:text-5xl md:text-[50px] font-bold font-space tracking-tight text-[#1A1918] leading-[1.12] max-w-2xl"
          >
            {isIt ? (
              <>
                Creo qualsiasi prodotto digitale{' '}
                <span className="inline-flex align-middle items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#22C55E] text-white border-2 border-black -rotate-6 mx-0.5 shadow-xs">
                  <Film className="w-4 h-4 sm:w-5 sm:h-5" />
                </span>
                <br className="hidden sm:block" /> dal codice ai video, fino al firmware.{' '}
                <span className="inline-flex align-middle items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#F472B6] text-white border-2 border-black rotate-12 mx-0.5 shadow-xs">
                  <Cpu className="w-4 h-4 sm:w-5 sm:h-5" />
                </span>
              </>
            ) : (
              <>
                I build anything digital{' '}
                <span className="inline-flex align-middle items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#22C55E] text-white border-2 border-black -rotate-6 mx-0.5 shadow-xs">
                  <Film className="w-4 h-4 sm:w-5 sm:h-5" />
                </span>
                <br className="hidden sm:block" /> from apps &amp; video to hardware firmware.{' '}
                <span className="inline-flex align-middle items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-[#F472B6] text-white border-2 border-black rotate-12 mx-0.5 shadow-xs">
                  <Cpu className="w-4 h-4 sm:w-5 sm:h-5" />
                </span>
              </>
            )}
          </motion.h2>

          {/* Rotating focus line */}
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.5 }}
            className="mt-4 text-sm sm:text-base font-medium text-slate-600 flex flex-wrap items-baseline justify-center gap-x-1.5"
          >
            <span>{t.hero.rotatingPrefix}:</span>
            <RotatingWord words={t.hero.rotatingWords} />
          </motion.p>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.42, duration: 0.5 }}
            className="mt-7 sm:mt-8 flex flex-wrap items-center justify-center gap-3"
          >
            <button
              onClick={() => scrollToTarget('#contact')}
              className="group inline-flex items-center gap-2.5 pl-2.5 pr-5 py-2.5 bg-[#1A1918] text-white font-mono font-bold text-xs sm:text-sm uppercase tracking-wider rounded-[4px] border border-black shadow-[3px_3px_0_0_rgba(37,99,235,0.85)] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all"
            >
              <span className="w-6 h-6 rounded-[3px] bg-[#2563EB] flex items-center justify-center">
                <Mail className="w-3.5 h-3.5 text-white" />
              </span>
              <span>{isIt ? 'SCRIVIMI' : 'CONTACT ME'}</span>
            </button>

            <button
              onClick={() => scrollToTarget('#work')}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-[#1A1918] font-mono font-bold text-xs sm:text-sm uppercase tracking-wider rounded-[4px] border border-black/30 hover:border-black hover:bg-[#F4C430]/30 transition-all"
            >
              <span>{isIt ? 'VEDI I LAVORI' : 'SEE MY WORK'}</span>
              <ArrowDown className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => scrollToTarget('#videos')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#D0FF71]/70 text-[#1A1918] font-mono font-bold text-xs sm:text-sm uppercase tracking-wider rounded-[4px] border border-black/30 hover:border-black hover:bg-[#D0FF71] transition-all"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isIt ? 'VIDEO & REEL' : 'VIDEOS'}</span>
            </button>
          </motion.div>
        </div>
      </div>
    </header>
  );
};
