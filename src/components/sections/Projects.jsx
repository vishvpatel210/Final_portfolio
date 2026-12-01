import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useMotionValueEvent,
  useReducedMotion,
} from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import {
  FiExternalLink,
  FiGithub,
  FiYoutube,
  FiChevronLeft,
  FiChevronRight,
  FiSearch,
  FiX,
  FiMaximize2,
  FiArrowDown,
} from 'react-icons/fi';
import { PROJECTS } from '../../data/portfolioData';

const FILTERS = ['All', 'Frontend', 'Backend', 'Full Stack'];

function matchesCategory(project, category) {
  if (category === 'All') return true;
  const tagsLower = project.tags.map((t) => t.toLowerCase());
  if (category === 'Frontend') return tagsLower.includes('frontend');
  if (category === 'Backend') {
    return (
      tagsLower.includes('node.js') ||
      tagsLower.includes('express') ||
      tagsLower.includes('express.js') ||
      tagsLower.includes('mongodb') ||
      tagsLower.includes('backend')
    );
  }
  if (category === 'Full Stack') {
    return (
      tagsLower.includes('full-stack') ||
      tagsLower.includes('full stack') ||
      ((tagsLower.includes('react') || tagsLower.includes('next.js')) &&
        (tagsLower.includes('node.js') || tagsLower.includes('express') || tagsLower.includes('express.js')))
    );
  }
  return project.tags.includes(category);
}

function getCategoryLabel(project) {
  if (matchesCategory(project, 'Full Stack')) return 'FULL-STACK APPLICATION';
  if (matchesCategory(project, 'Backend')) return 'BACKEND & API';
  return 'FRONTEND ENGINEERING';
}

function TechBadge({ t }) {
  let src = null;
  if (t === 'Frontend') src = 'https://cdn.simpleicons.org/react/61DAFB';
  else if (t === 'Backend') src = 'https://cdn.simpleicons.org/nodedotjs/339933';
  else if (t === 'Full Stack' || t === 'Full-Stack') src = 'https://cdn.simpleicons.org/javascript/F7DF1E';

  return (
    <span className="tech-badge">
      {src && <img src={src} width={11} height={11} alt={t} loading="lazy" decoding="async" />}
      {t}
    </span>
  );
}

/* ── Project Showcase Modal (Interviewer Walkthrough) ── */
function ProjectShowcaseModal({ project, projects, onSelect, onClose, prefersReducedMotion }) {
  const currentIndex = project ? projects.findIndex((item) => item.id === project.id) : -1;
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex >= 0 && currentIndex < projects.length - 1;

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft' && hasPrev) onSelect(projects[currentIndex - 1]);
      else if (e.key === 'ArrowRight' && hasNext) onSelect(projects[currentIndex + 1]);
    };
    window.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [project, currentIndex, hasPrev, hasNext, projects, onSelect, onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {project && (
        <motion.div
          className="ps-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={project.name}
        >
          <motion.div
            className="ps-modal"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.95, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="ps-top-bar">
              <span className="ps-counter">
                PROJECT {String(currentIndex + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
              </span>
              <div className="ps-top-actions">
                <button
                  type="button"
                  className="ps-step-btn"
                  onClick={() => hasPrev && onSelect(projects[currentIndex - 1])}
                  disabled={!hasPrev}
                  aria-label="Previous project"
                >
                  <FiChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  className="ps-step-btn"
                  onClick={() => hasNext && onSelect(projects[currentIndex + 1])}
                  disabled={!hasNext}
                  aria-label="Next project"
                >
                  <FiChevronRight size={16} />
                </button>
                <button
                  type="button"
                  className="ps-close-btn"
                  onClick={onClose}
                  aria-label="Close project details"
                >
                  <FiX size={18} />
                </button>
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={project.id}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -14 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
              >
                <div className="ps-media" style={{ background: project.gradient }}>
                  {project.image ? (
                    <img src={project.image} alt={project.name} className="ps-img" />
                  ) : (
                    <div className="proj-fallback-visual">
                      <span>{project.name}</span>
                    </div>
                  )}
                  {project.featured && <span className="ps-feat">✦ Featured Project</span>}
                </div>

                <div>
                  <div className="ps-tags">
                    {project.tags.map((t) => (
                      <TechBadge key={t} t={t} />
                    ))}
                  </div>
                  <h3 className="ps-title">{project.name}</h3>
                  <p className="ps-desc">{project.desc}</p>

                  <div className="ps-links">
                    {project.links.demo && (
                      <a href={project.links.demo} target="_blank" rel="noopener noreferrer" className="ps-btn ps-btn-primary">
                        <FiExternalLink size={15} /> Live Demo
                      </a>
                    )}
                    {project.links.github && (
                      <a href={project.links.github} target="_blank" rel="noopener noreferrer" className="ps-btn ps-btn-sec">
                        <FiGithub size={15} /> Source Code
                      </a>
                    )}
                    {project.links.yt && (
                      <a href={project.links.yt} target="_blank" rel="noopener noreferrer" className="ps-btn ps-btn-yt">
                        <FiYoutube size={16} /> Video Walkthrough
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

/* ── Desktop Featured Panel (Inside Horizontal Track) ── */
function FeaturedProjectPanel({ project, index, total, isActive, onInspect, prefersReducedMotion }) {
  const ease = [0.22, 1, 0.36, 1];
  const animateState = isActive || prefersReducedMotion;

  return (
    <article className="hs-panel" aria-label={project.name}>
      <div className="hs-panel-inner">
        {/* LEFT SIDE: Project Info */}
        <div className="hs-info">
          <motion.div
            className="hs-meta-row"
            initial={{ opacity: 0, y: 10 }}
            animate={animateState ? { opacity: 1, y: 0 } : { opacity: 0.45, y: 6 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.4, ease }}
          >
            <span className="hs-num">
              {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
            <span className="hs-cat">{getCategoryLabel(project)}</span>
          </motion.div>

          <motion.h3
            className="hs-title"
            initial={{ opacity: 0, y: 18 }}
            animate={animateState ? { opacity: 1, y: 0 } : { opacity: 0.55, y: 10 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.45, delay: 0.05, ease }}
          >
            {project.name}
          </motion.h3>

          <motion.p
            className="hs-desc"
            initial={{ opacity: 0 }}
            animate={animateState ? { opacity: 1 } : { opacity: 0.5 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.45, delay: 0.1, ease }}
          >
            {project.desc}
          </motion.p>

          <motion.div
            className="hs-tags"
            initial={{ opacity: 0, y: 8 }}
            animate={animateState ? { opacity: 1, y: 0 } : { opacity: 0.5, y: 6 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.4, delay: 0.14, ease }}
          >
            {project.tags.map((t) => (
              <TechBadge key={t} t={t} />
            ))}
          </motion.div>

          <motion.div
            className="hs-actions"
            initial={{ opacity: 0, y: 10 }}
            animate={animateState ? { opacity: 1, y: 0 } : { opacity: 0.5, y: 6 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.4, delay: 0.18, ease }}
          >
            {project.links.demo && (
              <a href={project.links.demo} target="_blank" rel="noopener noreferrer" className="hs-btn hs-btn-primary">
                <FiExternalLink size={15} /> Live Demo
              </a>
            )}
            {project.links.github && (
              <a href={project.links.github} target="_blank" rel="noopener noreferrer" className="hs-btn hs-btn-sec">
                <FiGithub size={15} /> GitHub
              </a>
            )}
            <button type="button" onClick={() => onInspect(project)} className="hs-btn hs-btn-ghost">
              <FiMaximize2 size={14} /> Explore Project
            </button>
          </motion.div>
        </div>

        {/* RIGHT SIDE: Large Project Screenshot */}
        <motion.div
          className="hs-visual"
          initial={{ opacity: 0.65, scale: 0.96 }}
          animate={animateState ? { opacity: 1, scale: 1 } : { opacity: 0.7, scale: 0.96 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.55, ease }}
          onClick={() => onInspect(project)}
        >
          <div className="hs-glow" />
          <div className="hs-frame" style={{ background: project.gradient }}>
            {project.image ? (
              <img
                src={project.image}
                alt={project.name}
                className="hs-img"
                loading={index === 0 ? 'eager' : 'lazy'}
                decoding="async"
              />
            ) : (
              <div className="proj-fallback-visual">
                <span>{project.name}</span>
              </div>
            )}
            <span className="hs-badge">✦ Featured</span>
          </div>
        </motion.div>
      </div>
    </article>
  );
}

/* ── Desktop Horizontal Scroll Track ── */
function HorizontalProjectTrack({ projects, onInspect, prefersReducedMotion }) {
  const trackWrapperRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const count = projects.length;

  const { scrollYProgress } = useScroll({
    target: trackWrapperRef,
    offset: ['start start', 'end end'],
  });

  const maxShiftPct = -((count - 1) * 100) / count;
  const x = useTransform(scrollYProgress, [0, 1], ['0%', `${maxShiftPct}%`]);

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const idx = Math.min(count - 1, Math.max(0, Math.round(latest * (count - 1))));
    setActiveIndex((prev) => (prev !== idx ? idx : prev));
  });

  const navigateToProject = (idx) => {
    const el = trackWrapperRef.current;
    if (!el || count <= 1) return;
    const clamped = Math.max(0, Math.min(count - 1, idx));
    const rect = el.getBoundingClientRect();
    const top = window.scrollY + rect.top;
    const scrollable = el.offsetHeight - window.innerHeight;
    const targetScrollY = top + (clamped / (count - 1)) * scrollable;
    window.scrollTo({
      top: targetScrollY,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <div
      ref={trackWrapperRef}
      className="hs-wrapper"
      style={{ height: `${count * 100}vh` }}
    >
      <div className="hs-sticky">
        <div className="hs-viewport">
          <motion.div
            className="hs-track"
            style={{ width: `${count * 100}%`, x }}
          >
            {projects.map((p, i) => (
              <FeaturedProjectPanel
                key={p.id}
                project={p}
                index={i}
                total={count}
                isActive={activeIndex === i}
                onInspect={onInspect}
                prefersReducedMotion={prefersReducedMotion}
              />
            ))}
          </motion.div>
        </div>

        {/* Dynamic Progress Indicator & Navigation */}
        <div className="hs-hud">
          <div className="hs-hud-left">
            <span className="hs-hud-counter">
              {String(activeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </span>
            <div className="hs-progress-track">
              <motion.div
                className="hs-progress-fill"
                style={{ scaleX: scrollYProgress }}
              />
            </div>
            <span className="hs-scroll-hint">
              <FiArrowDown size={12} /> SCROLL TO EXPLORE
            </span>
          </div>

          <div className="hs-hud-right">
            <div className="hs-dots" role="tablist" aria-label="Featured projects">
              {projects.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={activeIndex === idx}
                  aria-label={`Go to ${p.name}`}
                  onClick={() => navigateToProject(idx)}
                  className={`hs-dot ${activeIndex === idx ? 'active' : ''}`}
                />
              ))}
            </div>

            <div className="hs-nav-btns">
              <button
                type="button"
                className="hs-nav-btn"
                onClick={() => navigateToProject(activeIndex - 1)}
                disabled={activeIndex === 0}
                aria-label="Previous featured project"
              >
                <FiChevronLeft size={16} />
              </button>
              <button
                type="button"
                className="hs-nav-btn"
                onClick={() => navigateToProject(activeIndex + 1)}
                disabled={activeIndex === count - 1}
                aria-label="Next featured project"
              >
                <FiChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Vertical Card (Used for Mobile/Tablet Featured + More Projects Bento Grid) ── */
function ProjectBentoCard({ project, index, onInspect, prefersReducedMotion, isFeaturedCard = false }) {
  return (
    <motion.article
      layout={!prefersReducedMotion}
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.4, delay: prefersReducedMotion ? 0 : Math.min(index * 0.06, 0.24) }}
      className={`mp-card ${isFeaturedCard ? 'mp-card-featured' : ''}`}
    >
      <div className="mp-preview" style={{ background: project.gradient }} onClick={() => onInspect(project)}>
        {project.image ? (
          <img
            src={project.image}
            alt={project.name}
            className="mp-img"
            loading={isFeaturedCard && index === 0 ? 'eager' : 'lazy'}
            decoding="async"
          />
        ) : (
          <div className="proj-fallback-visual">
            <span>{project.name}</span>
          </div>
        )}
        {project.featured && <span className="mp-badge">✦ Featured</span>}
      </div>

      <div className="mp-body">
        <div className="mp-cat-row">
          <span className="mp-cat">{getCategoryLabel(project)}</span>
          <span className="mp-num">{String(index + 1).padStart(2, '0')}</span>
        </div>
        <h3 className="mp-title" onClick={() => onInspect(project)}>
          {project.name}
        </h3>
        <p className="mp-desc">{project.desc}</p>

        <div className="mp-tags">
          {project.tags.map((t) => (
            <TechBadge key={t} t={t} />
          ))}
        </div>

        <div className="mp-links">
          {project.links.demo && (
            <a href={project.links.demo} target="_blank" rel="noopener noreferrer" className="mp-btn mp-btn-primary">
              <FiExternalLink size={13} /> Demo
            </a>
          )}
          {project.links.github && (
            <a href={project.links.github} target="_blank" rel="noopener noreferrer" className="mp-btn mp-btn-sec">
              <FiGithub size={13} /> GitHub
            </a>
          )}
          {project.links.yt && (
            <a href={project.links.yt} target="_blank" rel="noopener noreferrer" className="mp-btn mp-btn-yt" aria-label={`Watch ${project.name} video`}>
              <FiYoutube size={14} />
            </a>
          )}
          <button
            type="button"
            onClick={() => onInspect(project)}
            className="mp-btn mp-btn-icon"
            aria-label={`Inspect ${project.name}`}
          >
            <FiMaximize2 size={13} />
          </button>
        </div>
      </div>
    </motion.article>
  );
}

export default function Projects() {
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [selectedProject, setSelectedProject] = useState(null);
  const [isDesktop, setIsDesktop] = useState(false);
  const [headerRef, headerInView] = useInView({ threshold: 0.1, triggerOnce: true });
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= 1024);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const featuredProjects = PROJECTS.filter((p) => p.featured);
  const remainingProjects = PROJECTS.filter((p) => !p.featured);

  const q = query.trim().toLowerCase();
  const isFilteringMore = filter !== 'All' || q.length > 0;
  const moreSource = isFilteringMore ? PROJECTS : remainingProjects;

  const filteredMore = moreSource.filter((p) => {
    if (!matchesCategory(p, filter)) return false;
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.desc.toLowerCase().includes(q) ||
      p.tags.some((t) => t.toLowerCase().includes(q))
    );
  });

  const useHorizontalDesktop = isDesktop && !prefersReducedMotion;

  return (
    <section id="projects" className="projects-section">
      {/* ── Section Header (Outside Horizontal Track) ── */}
      <div className="projects-header-wrap" ref={headerRef}>
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
          animate={headerInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: prefersReducedMotion ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="projects-header-row"
        >
          <div>
            <div className="sec-label-row">
              <span className="label-line" />
              <p className="sec-label-text">SELECTED WORK / 2026</p>
            </div>
            <h2 className="sec-title">
              <span className="projects-heading-plain">Things I&apos;ve</span>{' '}
              <span className="projects-accent italic">Built.</span>
            </h2>
            <p className="sec-sub">
              A collection of applications, experiments, and engineering projects.
            </p>
          </div>

          <a
            href="https://github.com/vishvpatel210"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-github-viewall"
          >
            <FiGithub size={16} />
            <span>View All on GitHub</span>
            <span>→</span>
          </a>
        </motion.div>
      </div>

      {/* ── Featured Projects: Horizontal Scroll on Desktop, Vertical Stack on Mobile/Tablet ── */}
      {useHorizontalDesktop ? (
        <HorizontalProjectTrack
          projects={featuredProjects}
          onInspect={setSelectedProject}
          prefersReducedMotion={prefersReducedMotion}
        />
      ) : (
        <div className="projects-container">
          <div className="mp-featured-grid">
            {featuredProjects.map((p, i) => (
              <ProjectBentoCard
                key={p.id}
                project={p}
                index={i}
                onInspect={setSelectedProject}
                prefersReducedMotion={prefersReducedMotion}
                isFeaturedCard
              />
            ))}
          </div>
        </div>
      )}

      {/* ── Remaining Projects: MORE PROJECTS Bento Grid ── */}
      <div className="more-projects-wrap">
        <div className="more-header">
          <div>
            <p className="sec-label-text" style={{ marginBottom: '6px' }}>MORE PROJECTS</p>
            <h3 className="more-title">UI RECONSTRUCTIONS, HIGH-FIDELITY CLONES.</h3>
          </div>

          <div className="more-controls">
            <div className="filter-row" role="tablist" aria-label="Filter projects">
              {FILTERS.map((f) => {
                const count = PROJECTS.filter((p) => matchesCategory(p, f)).length;
                const active = filter === f;
                return (
                  <button
                    key={f}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(f)}
                    className={`filter-tab ${active ? 'active' : ''}`}
                  >
                    {f} <span className="filter-badge">{count}</span>
                  </button>
                );
              })}
            </div>

            <div className="project-search-wrap">
              <FiSearch size={14} className="project-search-icon" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search projects or tech..."
                aria-label="Search projects"
                className="project-search-input"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="project-search-clear"
                  aria-label="Clear search"
                >
                  <FiX size={14} />
                </button>
              )}
            </div>
          </div>
        </div>

        {filteredMore.length === 0 ? (
          <div className="projects-empty">
            No projects matched &ldquo;{query}&rdquo;.{' '}
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setFilter('All');
              }}
              className="projects-reset-btn"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="more-bento-grid">
            {filteredMore.map((p, i) => (
              <ProjectBentoCard
                key={p.id}
                project={p}
                index={i}
                onInspect={setSelectedProject}
                prefersReducedMotion={prefersReducedMotion}
              />
            ))}
          </div>
        )}
      </div>

      {/* ── Interviewer Showcase Modal ── */}
      <ProjectShowcaseModal
        project={selectedProject}
        projects={PROJECTS}
        onSelect={setSelectedProject}
        onClose={() => setSelectedProject(null)}
        prefersReducedMotion={prefersReducedMotion}
      />

      <style>{`
        .projects-section {
          padding: clamp(72px, 8vw, 110px) 0;
          background: var(--bg-primary, #050f0d);
          position: relative;
        }

        .projects-header-wrap,
        .projects-container,
        .more-projects-wrap {
          max-width: 1160px;
          margin: 0 auto;
          padding: 0 var(--px);
        }

        .projects-header-row {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          flex-wrap: wrap;
          gap: 20px;
          margin-bottom: 32px;
        }

        .sec-label-row {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 10px;
        }
        .label-line {
          width: 40px;
          height: 1px;
          background: var(--primary, #6fe7d2);
        }
        .sec-label-text {
          font-family: var(--font-mono);
          font-size: 0.78rem;
          color: var(--primary, #6fe7d2);
          letter-spacing: 0.16em;
          font-weight: 600;
          margin: 0;
        }
        [data-theme="light"] .sec-label-text {
          color: #0d9488;
        }

        .sec-title {
          font-family: var(--font-display);
          font-size: clamp(2.2rem, 5vw, 3.6rem);
          font-weight: 800;
          margin: 0 0 10px;
          letter-spacing: -0.03em;
          line-height: 1.08;
        }

        .sec-sub {
          font-family: var(--font-mono);
          font-size: clamp(0.84rem, 1.4vw, 0.95rem);
          color: var(--text-secondary);
          max-width: 520px;
          line-height: 1.6;
          margin: 0;
        }

        .btn-github-viewall {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 11px 20px;
          border-radius: 10px;
          border: 1px solid var(--border);
          color: var(--text-primary);
          font-family: var(--font-mono);
          font-size: 0.82rem;
          font-weight: 600;
          text-decoration: none;
          transition: border-color 0.25s, box-shadow 0.25s;
          flex-shrink: 0;
        }
        .btn-github-viewall:hover {
          border-color: var(--primary);
          box-shadow: 0 0 16px rgba(111, 231, 210, 0.15);
        }

        /* ── Horizontal Scroll Showcase (Desktop >= 1024px) ── */
        .hs-wrapper {
          position: relative;
          width: 100%;
        }

        .hs-sticky {
          position: sticky;
          top: 0;
          height: 100vh;
          width: 100%;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding-top: calc(var(--nav-h, 72px) * 0.45);
        }

        .hs-viewport {
          width: 100%;
          overflow: hidden;
        }

        .hs-track {
          display: flex;
          will-change: transform;
        }

        .hs-panel {
          flex: 1 0 0;
          width: 100%;
          padding: 0 var(--px);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .hs-panel-inner {
          width: 100%;
          max-width: 1160px;
          display: grid;
          grid-template-columns: 0.95fr 1.15fr;
          gap: clamp(28px, 4vw, 56px);
          align-items: center;
          background: rgba(255, 255, 255, 0.025);
          border: 1px solid rgba(111, 231, 210, 0.16);
          border-radius: 22px;
          padding: clamp(24px, 3.2vw, 42px);
        }

        [data-theme="light"] .hs-panel-inner {
          background: rgba(255, 255, 255, 0.85);
          border-color: rgba(13, 148, 136, 0.2);
          box-shadow: 0 16px 40px rgba(10, 15, 30, 0.06);
        }

        .hs-meta-row {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 14px;
        }

        .hs-num {
          font-family: var(--font-mono);
          font-size: 0.78rem;
          font-weight: 700;
          color: var(--primary);
          background: rgba(111, 231, 210, 0.1);
          border: 1px solid rgba(111, 231, 210, 0.28);
          padding: 4px 10px;
          border-radius: 999px;
        }

        [data-theme="light"] .hs-num {
          color: #0d9488;
          background: rgba(13, 148, 136, 0.08);
          border-color: rgba(13, 148, 136, 0.25);
        }

        .hs-cat {
          font-family: var(--font-mono);
          font-size: 0.72rem;
          letter-spacing: 0.14em;
          color: var(--text-secondary);
        }

        .hs-title {
          font-family: var(--font-display);
          font-size: clamp(1.65rem, 2.7vw, 2.35rem);
          font-weight: 800;
          line-height: 1.15;
          color: var(--text-primary);
          margin: 0 0 14px;
        }

        .hs-desc {
          font-family: var(--font-mono);
          font-size: 0.88rem;
          line-height: 1.65;
          color: var(--text-secondary);
          margin: 0 0 18px;
        }

        .hs-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 24px;
        }

        .hs-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }

        .hs-btn {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          min-height: 42px;
          padding: 0 18px;
          border-radius: 10px;
          font-family: var(--font-mono);
          font-size: 0.8rem;
          font-weight: 600;
          text-decoration: none;
          cursor: pointer;
          transition: transform 0.2s, border-color 0.2s, box-shadow 0.2s;
        }
        .hs-btn:hover {
          transform: translateY(-2px);
        }
        .hs-btn-primary {
          background: #00d9a6;
          color: #051612;
          border: none;
        }
        .hs-btn-sec {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid var(--border-solid);
          color: var(--text-primary);
        }
        .hs-btn-ghost {
          background: transparent;
          border: 1px solid rgba(111, 231, 210, 0.3);
          color: var(--primary);
        }
        [data-theme="light"] .hs-btn-sec {
          background: rgba(10, 15, 30, 0.05);
        }
        [data-theme="light"] .hs-btn-ghost {
          border-color: rgba(13, 148, 136, 0.35);
          color: #0d9488;
        }

        .hs-visual {
          position: relative;
          cursor: pointer;
        }

        .hs-glow {
          position: absolute;
          inset: -14px;
          border-radius: 24px;
          background: radial-gradient(
            circle at center,
            rgba(111, 231, 210, 0.22) 0%,
            transparent 72%
          );
          pointer-events: none;
          z-index: 0;
        }

        .hs-frame {
          position: relative;
          z-index: 1;
          aspect-ratio: 16 / 10;
          border-radius: 16px;
          overflow: hidden;
          border: 1px solid rgba(111, 231, 210, 0.32);
          box-shadow: 0 18px 44px rgba(0, 0, 0, 0.45);
        }

        .hs-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: top center;
          display: block;
          transition: transform 0.45s ease;
        }
        .proj-fallback-visual {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          text-align: center;
          font-family: var(--font-display);
          font-size: clamp(1.1rem, 2.2vw, 1.65rem);
          font-weight: 800;
          color: #ffffff;
          text-shadow: 0 2px 16px rgba(0, 0, 0, 0.35);
        }
        .hs-visual:hover .hs-img {
          transform: scale(1.03);
        }

        .hs-badge {
          position: absolute;
          top: 14px;
          left: 14px;
          padding: 5px 12px;
          border-radius: 999px;
          background: rgba(5, 15, 13, 0.85);
          border: 1px solid rgba(111, 231, 210, 0.45);
          color: #6fe7d2;
          font-family: var(--font-mono);
          font-size: 0.68rem;
          font-weight: 700;
        }

        /* ── HUD Progress & Navigation ── */
        .hs-hud {
          width: 100%;
          max-width: 1160px;
          margin: 22px auto 0;
          padding: 0 var(--px);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
        }

        .hs-hud-left {
          display: flex;
          align-items: center;
          gap: 16px;
          flex: 1;
        }

        .hs-hud-counter {
          font-family: var(--font-mono);
          font-size: 0.84rem;
          font-weight: 700;
          color: var(--primary);
          white-space: nowrap;
        }
        [data-theme="light"] .hs-hud-counter {
          color: #0d9488;
        }

        .hs-progress-track {
          width: min(220px, 30vw);
          height: 2px;
          background: rgba(111, 231, 210, 0.18);
          border-radius: 99px;
          overflow: hidden;
        }

        .hs-progress-fill {
          width: 100%;
          height: 100%;
          background: var(--primary, #6fe7d2);
          transform-origin: left;
        }

        .hs-scroll-hint {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-family: var(--font-mono);
          font-size: 0.68rem;
          letter-spacing: 0.14em;
          color: var(--text-secondary);
        }

        .hs-hud-right {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .hs-dots {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .hs-dot {
          width: 8px;
          height: 8px;
          border-radius: 99px;
          border: none;
          padding: 0;
          background: rgba(111, 231, 210, 0.25);
          cursor: pointer;
          transition: width 0.25s, background-color 0.25s;
        }
        .hs-dot.active {
          width: 24px;
          background: var(--primary, #6fe7d2);
        }

        .hs-nav-btns {
          display: flex;
          gap: 8px;
        }

        .hs-nav-btn {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(111, 231, 210, 0.25);
          color: var(--text-primary);
          cursor: pointer;
          transition: border-color 0.2s, opacity 0.2s;
        }
        .hs-nav-btn:disabled {
          opacity: 0.35;
          cursor: default;
        }
        .hs-nav-btn:not(:disabled):hover {
          border-color: var(--primary);
          color: var(--primary);
        }

        /* ── MORE PROJECTS & Mobile Vertical Cards ── */
        .more-projects-wrap {
          margin-top: clamp(56px, 7vw, 88px);
        }

        .more-header {
          display: flex;
          flex-direction: column;
          gap: 18px;
          margin-bottom: 28px;
        }

        .more-title {
          font-family: var(--font-display);
          font-size: clamp(1.5rem, 3vw, 2rem);
          font-weight: 800;
          color: var(--text-primary);
          margin: 0;
        }

        .more-controls {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
        }

        .filter-row {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }

        .filter-tab {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 7px 15px;
          min-height: 36px;
          border-radius: 999px;
          font-family: var(--font-mono);
          font-size: 0.78rem;
          border: 1px solid var(--border);
          background: rgba(255, 255, 255, 0.03);
          color: var(--text-secondary);
          cursor: pointer;
          transition: all 0.2s;
          flex-shrink: 0;
        }
        .filter-tab:hover {
          border-color: rgba(111, 231, 210, 0.4);
          color: var(--primary);
        }
        .filter-tab.active {
          background: #00d9a6;
          color: #051612;
          border-color: #00d9a6;
          font-weight: 700;
        }
        [data-theme="light"] .filter-tab.active {
          background: #0d9488;
          color: #ffffff;
          border-color: #0d9488;
        }

        .filter-badge {
          background: rgba(111, 231, 210, 0.14);
          border-radius: 999px;
          padding: 1px 6px;
          font-size: 0.68rem;
        }
        .filter-tab.active .filter-badge {
          background: rgba(0, 0, 0, 0.16);
        }

        .project-search-wrap {
          position: relative;
          display: flex;
          align-items: center;
          width: min(300px, 100%);
        }
        .project-search-icon {
          position: absolute;
          left: 12px;
          color: var(--text-secondary);
          pointer-events: none;
        }
        .project-search-input {
          width: 100%;
          min-height: 36px;
          padding: 7px 32px 7px 34px;
          border-radius: 999px;
          border: 1px solid var(--border);
          background: rgba(255, 255, 255, 0.03);
          color: var(--text-primary);
          font-family: var(--font-mono);
          font-size: 0.76rem;
          outline: none;
        }
        .project-search-input:focus {
          border-color: var(--primary);
        }
        .project-search-clear {
          position: absolute;
          right: 8px;
          background: none;
          border: none;
          color: var(--text-secondary);
          cursor: pointer;
          display: flex;
          padding: 4px;
        }

        .mp-featured-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 20px;
        }

        .more-bento-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 20px;
        }

        @media (max-width: 980px) {
          .more-bento-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        .mp-card {
          background: rgba(255, 255, 255, 0.025);
          border: 1px solid rgba(111, 231, 210, 0.14);
          border-radius: 16px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          transition: border-color 0.25s, transform 0.25s;
        }
        .mp-card:hover {
          border-color: rgba(111, 231, 210, 0.36);
        }
        [data-theme="light"] .mp-card {
          background: #ffffff;
          border-color: rgba(13, 148, 136, 0.18);
          box-shadow: 0 6px 20px rgba(10, 15, 30, 0.05);
        }

        .mp-preview {
          position: relative;
          aspect-ratio: 16 / 9;
          overflow: hidden;
          cursor: pointer;
        }
        .mp-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: top center;
          display: block;
          transition: transform 0.4s ease;
        }
        .mp-card:hover .mp-img {
          transform: scale(1.03);
        }
        .mp-badge {
          position: absolute;
          top: 10px;
          left: 10px;
          padding: 4px 10px;
          border-radius: 999px;
          background: rgba(5, 15, 13, 0.85);
          border: 1px solid rgba(111, 231, 210, 0.45);
          color: #6fe7d2;
          font-family: var(--font-mono);
          font-size: 0.65rem;
          font-weight: 700;
        }

        .mp-body {
          padding: 18px;
          display: flex;
          flex-direction: column;
          flex: 1;
        }
        .mp-cat-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 6px;
        }
        .mp-cat {
          font-family: var(--font-mono);
          font-size: 0.66rem;
          letter-spacing: 0.12em;
          color: var(--primary);
        }
        [data-theme="light"] .mp-cat {
          color: #0d9488;
        }
        .mp-num {
          font-family: var(--font-mono);
          font-size: 0.7rem;
          color: var(--text-secondary);
        }
        .mp-title {
          font-family: var(--font-display);
          font-size: 1.12rem;
          font-weight: 700;
          color: var(--text-primary);
          margin: 0 0 8px;
          cursor: pointer;
        }
        .mp-desc {
          font-family: var(--font-mono);
          font-size: 0.78rem;
          color: var(--text-secondary);
          line-height: 1.55;
          margin: 0 0 14px;
          flex: 1;
        }
        .mp-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin-bottom: 14px;
        }
        .tech-badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          background: rgba(255, 255, 255, 0.05);
          padding: 3px 8px;
          border-radius: 6px;
          font-size: 0.68rem;
          border: 1px solid rgba(255, 255, 255, 0.08);
          color: var(--text-secondary);
          font-family: var(--font-mono);
          white-space: nowrap;
        }
        [data-theme="light"] .tech-badge {
          background: rgba(10, 15, 30, 0.04);
          border-color: rgba(10, 15, 30, 0.1);
        }

        .mp-links {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .mp-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          min-height: 38px;
          padding: 0 12px;
          border-radius: 9px;
          font-family: var(--font-mono);
          font-size: 0.74rem;
          font-weight: 600;
          text-decoration: none;
          cursor: pointer;
        }
        .mp-btn-primary {
          flex: 1;
          background: #00d9a6;
          color: #051612;
        }
        .mp-btn-sec {
          flex: 1;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid var(--border);
          color: var(--text-primary);
        }
        .mp-btn-yt {
          min-width: 38px;
          padding: 0 10px;
          background: rgba(255, 68, 68, 0.12);
          border: 1px solid rgba(255, 68, 68, 0.3);
          color: #ff5c5c;
        }
        .mp-btn-icon {
          min-width: 38px;
          padding: 0 10px;
          background: transparent;
          border: 1px solid var(--border);
          color: var(--text-secondary);
        }

        .projects-empty {
          text-align: center;
          padding: 32px 16px;
          font-family: var(--font-mono);
          font-size: 0.86rem;
          color: var(--text-secondary);
          border: 1px dashed rgba(111, 231, 210, 0.25);
          border-radius: 14px;
        }
        .projects-reset-btn {
          background: none;
          border: none;
          color: var(--primary);
          font-family: var(--font-mono);
          text-decoration: underline;
          cursor: pointer;
        }

        /* ── Showcase Modal ── */
        .ps-backdrop {
          position: fixed;
          inset: 0;
          z-index: 10000;
          background: rgba(3, 8, 7, 0.82);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
        }
        [data-theme="light"] .ps-backdrop {
          background: rgba(10, 15, 30, 0.45);
        }
        .ps-modal {
          width: min(760px, 100%);
          max-height: 90vh;
          overflow-y: auto;
          background: #0a1210;
          border: 1px solid rgba(111, 231, 210, 0.28);
          border-radius: 16px;
          padding: clamp(16px, 3vw, 26px);
          color: var(--text-primary);
          box-shadow: 0 24px 64px rgba(0, 0, 0, 0.65);
        }
        [data-theme="light"] .ps-modal {
          background: #ffffff;
          border-color: rgba(13, 148, 136, 0.25);
        }
        .ps-top-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 14px;
        }
        .ps-counter {
          font-family: var(--font-mono);
          font-size: 0.72rem;
          letter-spacing: 0.14em;
          color: var(--primary);
        }
        .ps-top-actions {
          display: flex;
          gap: 8px;
        }
        .ps-step-btn,
        .ps-close-btn {
          width: 34px;
          height: 34px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid var(--border-solid);
          color: var(--text-primary);
          cursor: pointer;
        }
        .ps-step-btn:disabled {
          opacity: 0.35;
          cursor: default;
        }
        .ps-media {
          position: relative;
          width: 100%;
          aspect-ratio: 16 / 9;
          border-radius: 12px;
          overflow: hidden;
          margin-bottom: 18px;
        }
        .ps-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: top center;
          display: block;
        }
        .ps-feat {
          position: absolute;
          top: 12px;
          left: 12px;
          padding: 5px 12px;
          border-radius: 999px;
          background: rgba(5, 15, 13, 0.85);
          border: 1px solid rgba(111, 231, 210, 0.45);
          color: #6fe7d2;
          font-family: var(--font-mono);
          font-size: 0.7rem;
          font-weight: 700;
        }
        .ps-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin-bottom: 12px;
        }
        .ps-title {
          font-family: var(--font-display);
          font-size: clamp(1.3rem, 3vw, 1.75rem);
          font-weight: 800;
          color: var(--text-primary);
          margin: 0 0 10px;
        }
        .ps-desc {
          font-family: var(--font-mono);
          font-size: 0.85rem;
          color: var(--text-secondary);
          line-height: 1.65;
          margin: 0 0 20px;
        }
        .ps-links {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }
        .ps-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          min-height: 42px;
          padding: 0 18px;
          border-radius: 10px;
          font-family: var(--font-mono);
          font-size: 0.82rem;
          font-weight: 600;
          text-decoration: none;
        }
        .ps-btn-primary {
          background: #00d9a6;
          color: #051612;
        }
        .ps-btn-sec {
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid var(--border-solid);
          color: var(--text-primary);
        }
        .ps-btn-yt {
          background: rgba(255, 68, 68, 0.12);
          border: 1px solid rgba(255, 68, 68, 0.35);
          color: #ff5c5c;
        }

        /* ── Mobile & Tablet Breakpoints ── */
        @media (max-width: 767px) {
          .projects-section {
            padding: 56px 0;
          }
          .projects-header-row {
            flex-direction: column;
            align-items: flex-start;
            gap: 14px;
            margin-bottom: 24px;
          }
          .mp-featured-grid,
          .more-bento-grid {
            grid-template-columns: 1fr;
            gap: 16px;
          }
          .filter-row {
            flex-wrap: nowrap;
            overflow-x: auto;
            scrollbar-width: none;
            max-width: 100%;
          }
          .filter-row::-webkit-scrollbar {
            display: none;
          }
          .project-search-wrap {
            width: 100%;
          }
        }
      `}</style>
    </section>
  );
}
