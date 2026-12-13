import React from 'react';
import { ArrowUpRight, ArrowUp } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import { useLanguage } from '../i18n/LanguageContext';
import { scrollToTarget } from './SmoothScrollProvider';
import { BrutalistPostcardContact } from './BrutalistPostcardContact';

interface FooterProps {
  onOpenContact: () => void;
}

export const ContactFooter: React.FC<FooterProps> = ({ onOpenContact }) => {
  const { personal } = PORTFOLIO_DATA;
  const { language, t } = useLanguage();
  const isIt = language === 'it';

  return (
    <footer
      id="contact"
      className="bg-[#0E0F11] text-[#FFFDF5] pt-20 sm:pt-24 pb-12 px-4 sm:px-8 border-t-4 border-black relative overflow-hidden"
    >
      <div className="max-w-6xl mx-auto flex flex-col items-center text-center">
        {/* Status Pill with Danilo Mini Profile Photo */}
        <div className="mb-5 flex items-center gap-3">
          <img
            src={personal.avatar}
            alt={personal.name}
            className="w-10 h-10 rounded-full object-cover object-top border-2 border-[#FDE047]"
          />
          <span className="px-4 py-1.5 border-2 border-white/25 bg-white/5 rounded-full text-xs font-mono font-bold uppercase tracking-widest text-[#4ADE80] flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#4ADE80] animate-ping" />
            <span>{t.footer.availableBadge}</span>
          </span>
        </div>

        {/* Bold Brutalist Heading */}
        <h2 className="text-4xl sm:text-7xl font-extrabold tracking-tighter font-syne mb-4 leading-none">
          {t.footer.letsTalk}
        </h2>

        <p className="max-w-xl text-sm sm:text-base text-gray-300 mb-10 font-medium">
          {isIt
            ? 'App, piattaforme, video, grafiche o firmware: mandami una cartolina qui sotto e ti rispondo entro 24 ore.'
            : 'Apps, platforms, video, graphics, or hardware firmware — send me a postcard below and I’ll reply within 24 hours.'}
        </p>

        {/* Neo-Brutalist 3D Earth Folding Postcard Contact Widget */}
        <BrutalistPostcardContact />

        {/* Optional Full Brief Modal Trigger */}
        <button
          onClick={onOpenContact}
          className="mt-8 inline-flex items-center gap-2 px-5 py-2.5 bg-white/10 hover:bg-[#FDE047] text-white hover:text-black border-2 border-white/25 hover:border-black font-mono font-bold text-xs uppercase tracking-wider rounded-full transition-colors"
        >
          <span>{isIt ? 'Oppure apri il form completo' : 'Or open the full brief form'}</span>
          <ArrowUpRight className="w-4 h-4" />
        </button>

        {/* Divider */}
        <div className="w-full h-px bg-white/15 my-14" />

        {/* Bottom Footer Bar */}
        <div className="w-full flex flex-col md:flex-row justify-between items-center gap-6 text-sm font-medium text-gray-400">
          <p>© {new Date().getFullYear()} {personal.name}. {t.footer.allRightsReserved}</p>

          <div className="flex flex-wrap items-center gap-6">
            {personal.socials.map((s) => (
              <a
                key={s.name}
                href={s.url}
                target="_blank"
                rel="noreferrer"
                className="hover:text-white transition-colors flex items-center gap-1 font-mono text-xs uppercase"
              >
                <span>{s.name}</span>
                <ArrowUpRight className="w-3 h-3 opacity-60" />
              </a>
            ))}
          </div>

          <button
            onClick={() => scrollToTarget('#hero')}
            className="p-2.5 rounded-full border-2 border-white/25 bg-white/10 text-white hover:bg-[#FDE047] hover:text-black hover:border-black transition-all"
            aria-label={t.footer.backToTop}
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        </div>
      </div>
    </footer>
  );
};
