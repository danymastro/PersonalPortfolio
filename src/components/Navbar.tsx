import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu,
  X,
  ArrowUpRight,
  User,
  Briefcase,
  Film,
  Sparkles,
  Wrench,
  Heart,
  Github,
  Linkedin,
  Instagram,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import { scrollToTarget } from './SmoothScrollProvider';

interface NavbarProps {
  onOpenContact: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenContact }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('#hero');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { language, setLanguage, t } = useLanguage();
  const { personal } = PORTFOLIO_DATA;

  const navItems = [
    { label: 'HOME', target: '#hero', icon: null },
    { label: t.nav.about.toUpperCase(), target: '#about', icon: User },
    { label: t.nav.work.toUpperCase(), target: '#work', icon: Briefcase },
    { label: 'VIDEO', target: '#videos', icon: Film },
    { label: t.nav.venture.toUpperCase(), target: '#venture', icon: Sparkles },
    { label: t.nav.solutions.toUpperCase(), target: '#solutions', icon: Wrench },
  ];

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 12);

      const sections = ['#solutions', '#venture', '#videos', '#work', '#about', '#hero'];
      const scrollPos = window.scrollY + 180;
      for (const selector of sections) {
        const el = document.querySelector(selector) as HTMLElement | null;
        if (el && el.offsetTop <= scrollPos) {
          setActiveSection(selector);
          break;
        }
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (target: string) => {
    setMobileMenuOpen(false);
    setActiveSection(target);
    scrollToTarget(target);
  };

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled
            ? 'bg-[#FAF9F5]/95 backdrop-blur-md border-b border-black/15 shadow-[0_1px_0_rgba(0,0,0,0.06)]'
            : 'bg-[#FAF9F5]/85 backdrop-blur-sm border-b border-black/10'
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3">
          {/* Left: Mini Avatar + Tab Navigation */}
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <a
              href="#hero"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('#hero');
              }}
              className="flex items-center gap-2 pr-2 sm:pr-3 group shrink-0"
              aria-label="Danilo Mastropaolo Home"
            >
              <div className="w-8 h-8 rounded-full overflow-hidden border-[1.5px] border-black ring-2 ring-[#F4C430]/70 group-hover:scale-105 transition-transform bg-[#1A1918]">
                <img
                  src={personal.avatar}
                  alt={personal.name}
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <span className="md:hidden font-pixel text-xs font-bold tracking-tight text-slate-900">
                DANILO
              </span>
            </a>

            {/* Desktop Tab Links */}
            <div className="hidden md:flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.target;
                return (
                  <button
                    key={item.target}
                    onClick={() => handleNavClick(item.target)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-mono font-bold tracking-wider uppercase transition-all rounded-[4px] ${
                      isActive
                        ? 'bg-[#F4C430] text-black shadow-[0_1px_0_rgba(0,0,0,0.18)]'
                        : 'text-slate-600 hover:text-black hover:bg-black/5'
                    }`}
                  >
                    {Icon && <Icon className="w-3 h-3 opacity-80" />}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Social Badges + Language Toggle + Contact Button */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Colorful Circular Social Badges (inspired by reference) */}
            <div className="hidden lg:flex items-center gap-1.5 mr-1">
              <a
                href="https://www.linkedin.com/in/danilo-mastropaolo-3a4498355"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                title="LinkedIn"
                className="w-7 h-7 rounded-full bg-[#F4C430] text-black border border-black/20 flex items-center justify-center hover:-translate-y-0.5 hover:border-black transition-all"
              >
                <Linkedin className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://www.instagram.com/danilo.mastropaolo"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                title="Instagram"
                className="w-7 h-7 rounded-full bg-[#F472B6] text-white border border-black/20 flex items-center justify-center hover:-translate-y-0.5 hover:border-black transition-all"
              >
                <Instagram className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://github.com/danymastro"
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                title="GitHub"
                className="w-7 h-7 rounded-full bg-[#22C55E] text-white border border-black/20 flex items-center justify-center hover:-translate-y-0.5 hover:border-black transition-all"
              >
                <Github className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Compact IT / EN Toggle */}
            <div className="flex items-center bg-white border border-black/25 rounded-[5px] p-0.5">
              <button
                onClick={() => setLanguage('it')}
                className={`px-2 py-0.5 rounded-[3px] text-[10px] font-mono font-bold transition-all ${
                  language === 'it'
                    ? 'bg-black text-white'
                    : 'text-slate-500 hover:text-black'
                }`}
              >
                IT
              </button>
              <button
                onClick={() => setLanguage('en')}
                className={`px-2 py-0.5 rounded-[3px] text-[10px] font-mono font-bold transition-all ${
                  language === 'en'
                    ? 'bg-black text-white'
                    : 'text-slate-500 hover:text-black'
                }`}
              >
                EN
              </button>
            </div>

            {/* Crisp Bordered Contact CTA */}
            <button
              onClick={onOpenContact}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-white border-[1.5px] border-black text-black font-mono font-bold text-[11px] uppercase tracking-wider rounded-[4px] hover:bg-black hover:text-white transition-all duration-200 shadow-[2px_2px_0_0_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-[1px] hover:translate-y-[1px]"
            >
              <Heart className="w-3 h-3 fill-current" />
              <span>{language === 'it' ? 'CONTATTI' : 'CONTACT'}</span>
            </button>

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden w-8 h-8 flex items-center justify-center rounded-[5px] bg-white text-slate-900 border border-black/25"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="fixed inset-0 z-40 notebook-paper md:hidden pt-20 px-6 flex flex-col justify-between pb-10 border-b-2 border-black"
          >
            <div className="space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-black/15">
                <img
                  src={personal.avatar}
                  alt={personal.name}
                  className="w-11 h-11 rounded-full object-cover object-top border-2 border-black"
                />
                <div>
                  <p className="font-syne font-extrabold text-base text-slate-900">
                    {personal.name}
                  </p>
                  <p className="font-mono text-[11px] text-slate-500">
                    Full-Stack Dev · Founder VibesOut
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                {navItems.map((item) => {
                  const isActive = activeSection === item.target;
                  return (
                    <button
                      key={item.target}
                      onClick={() => handleNavClick(item.target)}
                      className={`text-left text-2xl font-syne font-bold py-2.5 px-3 rounded-lg flex items-center justify-between transition-colors ${
                        isActive
                          ? 'bg-[#F4C430] text-black border border-black'
                          : 'text-slate-900 hover:bg-black/5'
                      }`}
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight className="w-5 h-5 opacity-60" />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-center gap-3">
                <a
                  href="https://www.linkedin.com/in/danilo-mastropaolo-3a4498355"
                  target="_blank"
                  rel="noreferrer"
                  className="w-10 h-10 rounded-full bg-[#F4C430] text-black border border-black flex items-center justify-center"
                  aria-label="LinkedIn"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
                <a
                  href="https://www.instagram.com/danilo.mastropaolo"
                  target="_blank"
                  rel="noreferrer"
                  className="w-10 h-10 rounded-full bg-[#F472B6] text-white border border-black flex items-center justify-center"
                  aria-label="Instagram"
                >
                  <Instagram className="w-4 h-4" />
                </a>
                <a
                  href="https://github.com/danymastro"
                  target="_blank"
                  rel="noreferrer"
                  className="w-10 h-10 rounded-full bg-[#22C55E] text-white border border-black flex items-center justify-center"
                  aria-label="GitHub"
                >
                  <Github className="w-4 h-4" />
                </a>
              </div>

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenContact();
                }}
                className="w-full py-3.5 rounded-lg bg-[#1A1918] text-white font-mono font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2 border-2 border-black"
              >
                <Heart className="w-4 h-4 fill-[#F4C430] text-[#F4C430]" />
                <span>{t.nav.letsTalk}</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
