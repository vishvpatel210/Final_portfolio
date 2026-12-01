import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import {
  SiHtml5, SiCss as SiCss3, SiJavascript, SiReact, SiTailwindcss,
  SiNodedotjs, SiExpress, SiMongodb, SiMysql,
  SiCplusplus, SiGit, SiGithub, SiPostman, SiFigma, SiVite, SiVercel, SiNetlify,
} from 'react-icons/si';
import { TbApi, TbBrandFramerMotion, TbLetterC } from 'react-icons/tb';
import { VscCode } from 'react-icons/vsc';

const SKILL_CATEGORIES = [
  {
    id: 'frontend',
    title: 'Frontend',
    subtitle: 'UI, Motion & Styling',
    skills: [
      { name: 'React.js',      Icon: SiReact,             color: '#61DAFB' },
      { name: 'JavaScript',    Icon: SiJavascript,        color: '#F7DF1E' },
      { name: 'HTML5',         Icon: SiHtml5,             color: '#E34F26' },
      { name: 'CSS3',          Icon: SiCss3,              color: '#1572B6' },
      { name: 'Tailwind CSS',  Icon: SiTailwindcss,       color: '#06B6D4' },
      { name: 'Framer Motion', Icon: TbBrandFramerMotion, color: '#BB4B96' },
    ],
  },
  {
    id: 'backend',
    title: 'Backend & DB',
    subtitle: 'APIs, Servers & Data',
    skills: [
      { name: 'Node.js',     Icon: SiNodedotjs, color: '#339933' },
      { name: 'Express.js',  Icon: SiExpress,   color: 'currentColor' },
      { name: 'MongoDB',     Icon: SiMongodb,   color: '#47A248' },
      { name: 'REST APIs',   Icon: TbApi,       color: '#6fe7d2' },
      { name: 'SQL (MySQL)', Icon: SiMysql,     color: '#4479A1' },
    ],
  },
  {
    id: 'tools',
    title: 'Languages & Tools',
    subtitle: 'Workflow & Deployment',
    skills: [
      { name: 'C',       Icon: TbLetterC,   color: '#A8B9CC' },
      { name: 'C++',     Icon: SiCplusplus, color: '#00599C' },
      { name: 'Git',     Icon: SiGit,       color: '#F05032' },
      { name: 'GitHub',  Icon: SiGithub,    color: 'currentColor' },
      { name: 'VS Code', Icon: VscCode,     color: '#007ACC' },
      { name: 'Postman', Icon: SiPostman,   color: '#FF6C37' },
      { name: 'Figma',   Icon: SiFigma,     color: '#F24E1E' },
      { name: 'Vite',    Icon: SiVite,      color: '#646CFF' },
      { name: 'Vercel',  Icon: SiVercel,    color: 'currentColor' },
      { name: 'Netlify', Icon: SiNetlify,   color: '#00C7B7' },
    ],
  },
];

const TOTAL_SKILLS = SKILL_CATEGORIES.reduce((acc, c) => acc + c.skills.length, 0);

const TABS = [
  { id: 'all', label: `All (${TOTAL_SKILLS})` },
  ...SKILL_CATEGORIES.map((c) => ({ id: c.id, label: `${c.title} (${c.skills.length})` })),
];

function SkillChip({ skill }) {
  const Icon = skill.Icon;
  const isMono = skill.color === 'currentColor';

  return (
    <motion.div
      className="sk-chip"
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
      style={{ '--sk-color': isMono ? 'var(--primary)' : skill.color }}
    >
      <span className="sk-chip-icon" style={{ color: isMono ? 'var(--text-primary)' : skill.color }}>
        <Icon size={18} />
      </span>
      <span className="sk-chip-name">{skill.name}</span>
    </motion.div>
  );
}

export default function Skills() {
  const [activeTab, setActiveTab] = useState('all');
  const [ref, inView] = useInView({ threshold: 0.08, triggerOnce: true });

  const visibleCategories =
    activeTab === 'all'
      ? SKILL_CATEGORIES
      : SKILL_CATEGORIES.filter((cat) => cat.id === activeTab);

  const isSingle = activeTab !== 'all';

  return (
    <section id="skills" ref={ref} className="sk-section">
      <div className="sk-container">
        {/* Header */}
        <motion.div
          className="sk-header"
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="sk-eyebrow">TECHNICAL STACK</span>
          <h2 className="sk-title">
            Skills &amp; Technologies<span className="sk-dot">.</span>
          </h2>
          <p className="sk-subtitle">
            Core languages, frameworks, and tools I use to ship fast, responsive web applications.
          </p>
        </motion.div>

        {/* Responsive Filter Tabs (thumb-friendly scroll on mobile, centered on desktop) */}
        <motion.div
          className="sk-tabs-wrap"
          initial={{ opacity: 0, y: 12 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.45, delay: 0.1 }}
        >
          <div className="sk-tabs" role="tablist" aria-label="Skill categories">
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`sk-tab ${active ? 'sk-tab-active' : ''}`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Bento Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            className={`sk-bento ${isSingle ? 'sk-bento-single' : ''}`}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            {visibleCategories.map((cat, idx) => (
              <motion.div
                key={cat.id}
                className="sk-card"
                initial={{ opacity: 0, y: 18 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
              >
                <div className="sk-card-head">
                  <div>
                    <h3 className="sk-card-title">{cat.title}</h3>
                    <p className="sk-card-sub">{cat.subtitle}</p>
                  </div>
                  <span className="sk-count">{String(cat.skills.length).padStart(2, '0')}</span>
                </div>

                <div className={`sk-chips-grid ${isSingle ? 'sk-chips-expanded' : ''}`}>
                  {cat.skills.map((skill) => (
                    <SkillChip key={skill.name} skill={skill} />
                  ))}
                </div>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      <style>{`
        .sk-section {
          padding: clamp(32px, 4vw, 48px) var(--px) clamp(72px, 9vw, 110px);
          background: var(--bg-primary);
          position: relative;
          z-index: 1;
        }

        .sk-container {
          max-width: 1120px;
          margin: 0 auto;
        }

        /* ── Header ── */
        .sk-header {
          text-align: center;
          max-width: 620px;
          margin: 0 auto 32px;
        }

        .sk-eyebrow {
          display: inline-block;
          font-family: var(--font-mono);
          font-size: 0.72rem;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: var(--primary);
          margin-bottom: 10px;
        }

        [data-theme='light'] .sk-eyebrow {
          color: #0d9488;
        }

        .sk-title {
          font-family: var(--font-display);
          font-size: clamp(2rem, 4.5vw, 3.1rem);
          font-weight: 800;
          line-height: 1.1;
          letter-spacing: -0.025em;
          color: var(--text-primary);
          margin: 0 0 12px;
        }

        .sk-dot {
          color: var(--primary);
        }

        [data-theme='light'] .sk-dot {
          color: #0d9488;
        }

        .sk-subtitle {
          font-family: var(--font-mono);
          font-size: clamp(0.82rem, 1.5vw, 0.92rem);
          color: var(--text-secondary);
          line-height: 1.6;
          margin: 0;
        }

        /* ── Filter Tabs ── */
        .sk-tabs-wrap {
          display: flex;
          justify-content: center;
          margin-bottom: 32px;
        }

        .sk-tabs {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          max-width: 100%;
          overflow-x: auto;
          padding: 4px 2px;
          scrollbar-width: none;
          -webkit-overflow-scrolling: touch;
        }

        .sk-tabs::-webkit-scrollbar {
          display: none;
        }

        .sk-tab {
          flex-shrink: 0;
          font-family: var(--font-mono);
          font-size: 0.78rem;
          padding: 8px 16px;
          min-height: 36px;
          border-radius: 999px;
          border: 1px solid var(--border);
          background: rgba(255, 255, 255, 0.03);
          color: var(--text-secondary);
          cursor: pointer;
          transition: all 0.2s ease;
          white-space: nowrap;
        }

        .sk-tab:hover {
          color: var(--text-primary);
          border-color: var(--border-hover);
        }

        .sk-tab-active {
          background: rgba(111, 231, 210, 0.14);
          border-color: var(--primary);
          color: var(--primary);
          font-weight: 500;
        }

        [data-theme='light'] .sk-tab {
          background: rgba(10, 15, 30, 0.03);
          border-color: rgba(10, 15, 30, 0.12);
        }

        [data-theme='light'] .sk-tab-active {
          background: rgba(13, 148, 136, 0.12);
          border-color: #0d9488;
          color: #0d9488;
        }

        /* ── Bento Grid ── */
        .sk-bento {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 20px;
          align-items: stretch;
        }

        .sk-bento-single {
          grid-template-columns: minmax(0, 820px);
          justify-content: center;
        }

        .sk-card {
          background: rgba(255, 255, 255, 0.03);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          border: 1px solid rgba(111, 231, 210, 0.14);
          border-radius: 16px;
          padding: clamp(18px, 2.5vw, 24px);
          display: flex;
          flex-direction: column;
          gap: 18px;
          transition: border-color 0.25s ease, box-shadow 0.25s ease;
        }

        .sk-card:hover {
          border-color: rgba(111, 231, 210, 0.35);
          box-shadow: 0 12px 32px rgba(0, 0, 0, 0.25);
        }

        [data-theme='light'] .sk-card {
          background: rgba(255, 255, 255, 0.78);
          border-color: rgba(13, 148, 136, 0.18);
          box-shadow: 0 8px 24px rgba(10, 15, 30, 0.05);
        }

        [data-theme='light'] .sk-card:hover {
          border-color: rgba(13, 148, 136, 0.4);
          box-shadow: 0 12px 32px rgba(13, 148, 136, 0.1);
        }

        .sk-card-head {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 12px;
          padding-bottom: 14px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.07);
        }

        [data-theme='light'] .sk-card-head {
          border-bottom-color: rgba(10, 15, 30, 0.08);
        }

        .sk-card-title {
          font-family: var(--font-display);
          font-size: 1.15rem;
          font-weight: 700;
          color: var(--text-primary);
          margin: 0 0 4px;
        }

        .sk-card-sub {
          font-family: var(--font-mono);
          font-size: 0.74rem;
          color: var(--text-secondary);
          margin: 0;
        }

        .sk-count {
          font-family: var(--font-mono);
          font-size: 0.72rem;
          color: var(--primary);
          background: rgba(111, 231, 210, 0.1);
          border: 1px solid rgba(111, 231, 210, 0.25);
          padding: 3px 9px;
          border-radius: 999px;
          line-height: 1.3;
        }

        [data-theme='light'] .sk-count {
          color: #0d9488;
          background: rgba(13, 148, 136, 0.08);
          border-color: rgba(13, 148, 136, 0.25);
        }

        /* ── Chips Grid ── */
        .sk-chips-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
        }

        .sk-chips-expanded {
          grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
        }

        .sk-chip {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 12px;
          border-radius: 10px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.07);
          transition: border-color 0.2s ease, background-color 0.2s ease, box-shadow 0.2s ease;
          min-width: 0;
        }

        .sk-chip:hover {
          border-color: color-mix(in srgb, var(--sk-color) 55%, transparent);
          background: rgba(255, 255, 255, 0.06);
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
        }

        [data-theme='light'] .sk-chip {
          background: #f8fffe;
          border-color: rgba(10, 15, 30, 0.08);
        }

        [data-theme='light'] .sk-chip:hover {
          background: #ffffff;
          border-color: rgba(13, 148, 136, 0.4);
          box-shadow: 0 4px 14px rgba(10, 15, 30, 0.06);
        }

        .sk-chip-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .sk-chip-name {
          font-family: var(--font-mono);
          font-size: 0.8rem;
          font-weight: 500;
          color: var(--text-primary);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        /* ── Responsive Breakpoints ── */
        @media (max-width: 980px) {
          .sk-bento {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .sk-bento-single {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 640px) {
          .sk-header {
            text-align: left;
            margin-bottom: 22px;
          }
          .sk-tabs-wrap {
            justify-content: flex-start;
            margin-bottom: 22px;
          }
          .sk-bento {
            grid-template-columns: 1fr;
            gap: 14px;
          }
          .sk-chips-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 8px;
          }
          .sk-chip {
            padding: 9px 10px;
            gap: 8px;
          }
          .sk-chip-name {
            font-size: 0.76rem;
          }
        }
      `}</style>
    </section>
  );
}
