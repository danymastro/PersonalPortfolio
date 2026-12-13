import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Lock } from 'lucide-react';
import { PORTFOLIO_DATA, Project } from '../data/portfolioData';
import { useLanguage } from '../i18n/LanguageContext';
import { ProjectMockup } from './ProjectMockup';
import { DecryptedText } from './DecryptedText';

gsap.registerPlugin(ScrollTrigger);

interface SelectedWorksProps {
  onSelectProject: (project: Project) => void;
}

interface FolderTheme {
  tabBg: string;
  tabText: string;
  bodyBg: string;
  titleText: string;
  mutedText: string;
  pillBg: string;
  pillText: string;
  dotColor: string;
  linkBorder: string;
  tabOffsetClass: string;
}

const FOLDER_THEMES: FolderTheme[] = [
  // Project 01 — Deep Charcoal (like "Tandem" in reference)
  {
    tabBg: '#2563EB',
    tabText: '#FFFFFF',
    bodyBg: '#181715',
    titleText: '#FAF9F5',
    mutedText: 'rgba(250,249,245,0.72)',
    pillBg: 'rgba(255,255,255,0.1)',
    pillText: '#FAF9F5',
    dotColor: '#D0FF71',
    linkBorder: 'rgba(250,249,245,0.4)',
    tabOffsetClass: 'ml-0 sm:ml-4',
  },
  // Project 02 — Warm Golden Yellow (like "Forge" in reference)
  {
    tabBg: '#F4C430',
    tabText: '#1A1918',
    bodyBg: '#F4C430',
    titleText: '#1A1918',
    mutedText: 'rgba(26,25,24,0.78)',
    pillBg: 'rgba(26,25,24,0.1)',
    pillText: '#1A1918',
    dotColor: '#1A1918',
    linkBorder: 'rgba(26,25,24,0.45)',
    tabOffsetClass: 'ml-4 sm:ml-44',
  },
  // Project 03 — Deep Forest Teal
  {
    tabBg: '#0F3D3E',
    tabText: '#FFFFFF',
    bodyBg: '#0F3D3E',
    titleText: '#FAF9F5',
    mutedText: 'rgba(250,249,245,0.75)',
    pillBg: 'rgba(255,255,255,0.12)',
    pillText: '#FAF9F5',
    dotColor: '#5EEAD4',
    linkBorder: 'rgba(250,249,245,0.45)',
    tabOffsetClass: 'ml-8 sm:ml-80',
  },
  // Project 04 — Soft Editorial Sage
  {
    tabBg: '#D8EFE5',
    tabText: '#134E4A',
    bodyBg: '#D8EFE5',
    titleText: '#134E4A',
    mutedText: 'rgba(19,78,74,0.78)',
    pillBg: 'rgba(19,78,74,0.1)',
    pillText: '#134E4A',
    dotColor: '#134E4A',
    linkBorder: 'rgba(19,78,74,0.45)',
    tabOffsetClass: 'ml-2 sm:ml-24',
  },
];

export const SelectedWorks: React.FC<SelectedWorksProps> = ({ onSelectProject }) => {
  const { projects } = PORTFOLIO_DATA;
  const { language, t } = useLanguage();
  const isIt = language === 'it';
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.work-folder-card').forEach((card, i) => {
        gsap.fromTo(
          card,
          { y: 55, scale: 0.97 },
          {
            y: 0,
            scale: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 90%',
              end: 'top 50%',
              scrub: 0.8,
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [projects.length]);

  return (
    <section ref={sectionRef} id="work" className="py-16 sm:py-24 px-4 sm:px-8 notebook-paper relative">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-12 sm:mb-16 gap-5">
          <div>
            <span className="inline-block font-hand text-xl sm:text-2xl text-slate-600 -rotate-2 mb-1">
              {isIt ? 'i miei lavori selezionati ↓' : 'selected projects ↓'}
            </span>
            <h2 className="text-4xl sm:text-6xl font-extrabold font-syne tracking-tighter text-[#1A1918] leading-[0.95]">
              {t.works.titleMain}{' '}
              <span className="text-[#2563EB]">{t.works.titleHighlight}</span>
            </h2>
          </div>

          <p className="text-sm sm:text-base font-medium text-slate-600 max-w-md md:text-right leading-relaxed">
            {t.works.subtitle}
          </p>
        </div>

        {/* Stacked Manila Folder Cards */}
        <div className="flex flex-col">
          {projects.map((project, idx) => {
            const copy = t.works.projects[project.id];
            if (!copy) return null;

            const theme = FOLDER_THEMES[idx % FOLDER_THEMES.length];
            const isProduct = project.kind === 'product';
            const isStealth = project.id === 'spotdiary';
            const projectNum = String(idx + 1).padStart(2, '0');

            return (
              <motion.article
                key={project.id}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.5, delay: idx * 0.05 }}
                className={`work-folder-card relative group will-change-transform ${idx > 0 ? '-mt-5 sm:-mt-7' : ''}`}
                style={{ zIndex: idx + 1 }}
              >
                {/* Folder Tab */}
                <div className={`flex items-end ${theme.tabOffsetClass}`}>
                  <button
                    onClick={() => onSelectProject(project)}
                    className="folder-tab px-6 sm:px-8 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.14em] inline-flex items-center gap-1.5 transition-transform group-hover:-translate-y-0.5"
                    style={{
                      backgroundColor: theme.tabBg,
                      color: theme.tabText,
                    }}
                  >
                    <span>+ PROJECT {projectNum}</span>
                  </button>
                </div>

                {/* Folder Body */}
                <div
                  className="rounded-t-xl rounded-b-2xl p-6 sm:p-10 md:p-12 shadow-[0_-4px_24px_rgba(0,0,0,0.12)] border border-black/15 transition-transform duration-300 group-hover:-translate-y-1.5"
                  style={{ backgroundColor: theme.bodyBg }}
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                    {/* Left Info Column */}
                    <div className="lg:col-span-5 space-y-5">
                      {/* Year & Category */}
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span
                          className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-widest"
                          style={{ color: theme.mutedText }}
                        >
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: theme.dotColor }}
                          />
                          {project.year}
                        </span>
                        <span
                          className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider"
                          style={{
                            backgroundColor: theme.pillBg,
                            color: theme.pillText,
                          }}
                        >
                          {copy.category}
                        </span>
                        {isStealth && (
                          <span
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase"
                            style={{
                              backgroundColor: theme.pillBg,
                              color: theme.pillText,
                            }}
                          >
                            <Lock className="w-2.5 h-2.5" />
                            Stealth
                          </span>
                        )}
                      </div>

                      {/* Project Title */}
                      <h3
                        className="text-3xl sm:text-5xl font-extrabold font-syne tracking-tight leading-none"
                        style={{ color: theme.titleText }}
                      >
                        {isStealth ? (
                          <DecryptedText className="text-3xl sm:text-5xl text-[#FAF9F5]" />
                        ) : (
                          copy.title
                        )}
                      </h3>

                      {/* Subtitle */}
                      <p
                        className="text-sm sm:text-base leading-relaxed"
                        style={{ color: theme.mutedText }}
                      >
                        {copy.subtitle}
                      </p>

                      {/* Stack pills */}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {project.stack.slice(0, 4).map((tech) => (
                          <span
                            key={tech}
                            className="px-2.5 py-1 rounded text-[10px] font-mono font-semibold"
                            style={{
                              backgroundColor: theme.pillBg,
                              color: theme.pillText,
                            }}
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      {/* CTA Links */}
                      <div className="pt-2 flex flex-wrap items-center gap-5">
                        <button
                          onClick={() => onSelectProject(project)}
                          className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-widest pb-1 border-b hover:opacity-80 transition-opacity"
                          style={{
                            color: theme.titleText,
                            borderColor: theme.linkBorder,
                          }}
                        >
                          <span>{isIt ? 'VEDI PROGETTO' : 'VIEW PROJECT'}</span>
                          <ArrowUpRight className="w-4 h-4" />
                        </button>

                        {!isStealth && isProduct && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-mono text-xs font-semibold uppercase tracking-wider opacity-75 hover:opacity-100 transition-opacity"
                            style={{ color: theme.titleText }}
                          >
                            <span>{t.works.liveProject}</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </div>

                    {/* Right Preview Mockup with Masking Tape Corners */}
                    <div className="lg:col-span-7">
                      <div className="relative">
                        {/* Translucent tape strips (inspired by screenshot) */}
                        <span className="hidden sm:block absolute -top-2.5 left-5 w-14 h-4 bg-white/55 -rotate-6 z-20 pointer-events-none backdrop-blur-[1px]" />
                        <span className="hidden sm:block absolute -top-2.5 right-5 w-14 h-4 bg-white/55 rotate-6 z-20 pointer-events-none backdrop-blur-[1px]" />

                        <div
                          onClick={() => onSelectProject(project)}
                          className="aspect-video rounded-xl overflow-hidden relative cursor-pointer border-2 border-black/25 shadow-xl group/preview bg-black/10"
                        >
                          <ProjectMockup projectId={project.id} />

                          <div className="absolute inset-0 bg-black/25 opacity-0 group-hover/preview:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                            <span className="px-4 py-2 rounded-full bg-black text-white font-mono text-xs font-bold">
                              {t.works.exploreCaseStudy}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        <p className="mt-12 text-center text-xs sm:text-sm font-mono text-slate-500 max-w-2xl mx-auto">
          {t.works.blueprintNote}
        </p>
      </div>
    </section>
  );
};
