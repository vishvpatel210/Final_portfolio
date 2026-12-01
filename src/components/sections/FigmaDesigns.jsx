import React, { useState, useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { FiExternalLink, FiFigma } from 'react-icons/fi';
import { FIGMA_DESIGNS } from '../../data/portfolioData';

function TechBadge({ t }) {
  const src = t === 'Figma' ? 'https://cdn.simpleicons.org/figma/F24E1E' : null;
  return (
    <span className="fd-badge">
      {src && <img src={src} width={11} height={11} alt={t} loading="lazy" decoding="async" />}
      {t}
    </span>
  );
}

export default function FigmaDesigns() {
  const [ref, inView] = useInView({ threshold: 0.08, triggerOnce: true });
  const [isMobile, setIsMobile] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const design = FIGMA_DESIGNS[0];
  if (!design) return null;

  return (
    <section id="designs" ref={ref} className="fd-section">
      <div className="fd-wrap">
        {/* Section Header */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: prefersReducedMotion ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="fd-header-row"
        >
          <div>
            <div className="fd-label-row">
              <span className="fd-label-line" />
              <p className="fd-label-text">FIGMA DESIGNS</p>
            </div>
            <h2 className="fd-heading">
              <span className="projects-heading-plain">Design</span>{' '}
              <span className="projects-accent italic">Concepts.</span>
            </h2>
            <p className="fd-sub">
              Visual prototypes, wireframes, and UI/UX design exploration.
            </p>
          </div>

          <a
            href={design.links.figma}
            target="_blank"
            rel="noopener noreferrer"
            className="fd-workspace-btn"
          >
            <FiFigma size={16} />
            <span>Open Workspace</span>
            <span>→</span>
          </a>
        </motion.div>

        {/* Redesigned Editorial Showcase Card */}
        <motion.article
          className="fd-card"
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 24, scale: 0.98 }}
          animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
          transition={{ duration: prefersReducedMotion ? 0 : 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="fd-card-info">
            <div className="fd-meta-row">
              <span className="fd-num">01 / UI-UX</span>
              {design.featured && <span className="fd-pill">✦ UI/UX Focus</span>}
            </div>

            <h3 className="fd-card-title">{design.name}</h3>
            <p className="fd-card-desc">{design.desc}</p>

            <div className="fd-tags">
              {design.tags.map((t) => (
                <TechBadge key={t} t={t} />
              ))}
            </div>

            <div className="fd-actions">
              <a
                href={design.links.figma}
                target="_blank"
                rel="noopener noreferrer"
                className="fd-cta-primary"
              >
                <FiFigma size={15} />
                <span>View in Figma</span>
                <FiExternalLink size={14} />
              </a>
            </div>
          </div>

          <a
            href={design.links.figma}
            target="_blank"
            rel="noopener noreferrer"
            className="fd-visual"
            aria-label={`Open ${design.name} in Figma`}
          >
            <div className="fd-glow" />
            <div className="fd-frame" style={{ background: design.gradient }}>
              <img
                src={design.image}
                alt={design.name}
                className="fd-img"
                loading="lazy"
                decoding="async"
              />
              {!isMobile && (
                <div className="fd-hover-hint">
                  <span>Open in Figma ↗</span>
                </div>
              )}
            </div>
          </a>
        </motion.article>
      </div>

      <style>{`
        .fd-section {
          padding: clamp(56px, 7vw, 96px) var(--px);
          background: var(--bg-primary, #050f0d);
          position: relative;
        }

        .fd-wrap {
          max-width: 1160px;
          margin: 0 auto;
        }

        .fd-header-row {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          flex-wrap: wrap;
          gap: 20px;
          margin-bottom: 32px;
        }

        .fd-label-row {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 10px;
        }

        .fd-label-line {
          width: 40px;
          height: 1px;
          background: var(--primary, #6fe7d2);
        }

        .fd-label-text {
          font-family: var(--font-mono);
          font-size: 0.78rem;
          color: var(--primary, #6fe7d2);
          letter-spacing: 0.16em;
          font-weight: 600;
          margin: 0;
        }

        [data-theme='light'] .fd-label-text {
          color: #0d9488;
        }

        .fd-heading {
          font-family: var(--font-display);
          font-size: clamp(2.2rem, 5vw, 3.4rem);
          font-weight: 800;
          margin: 0 0 10px;
          letter-spacing: -0.03em;
          line-height: 1.08;
        }

        .fd-sub {
          font-family: var(--font-mono);
          font-size: clamp(0.84rem, 1.4vw, 0.95rem);
          color: var(--text-secondary);
          max-width: 500px;
          line-height: 1.6;
          margin: 0;
        }

        .fd-workspace-btn {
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

        .fd-workspace-btn:hover {
          border-color: var(--primary);
          box-shadow: 0 0 16px rgba(111, 231, 210, 0.15);
        }

        /* ── Editorial Two-Column Card ── */
        .fd-card {
          display: grid;
          grid-template-columns: 0.9fr 1.15fr;
          gap: clamp(24px, 4vw, 48px);
          align-items: center;
          background: rgba(255, 255, 255, 0.025);
          border: 1px solid rgba(111, 231, 210, 0.16);
          border-radius: 22px;
          padding: clamp(20px, 3vw, 38px);
          transition: border-color 0.3s ease, box-shadow 0.3s ease;
        }

        .fd-card:hover {
          border-color: rgba(111, 231, 210, 0.36);
          box-shadow: 0 16px 40px rgba(0, 0, 0, 0.35);
        }

        [data-theme='light'] .fd-card {
          background: rgba(255, 255, 255, 0.85);
          border-color: rgba(13, 148, 136, 0.2);
          box-shadow: 0 12px 32px rgba(10, 15, 30, 0.06);
        }

        .fd-card-info {
          display: flex;
          flex-direction: column;
        }

        .fd-meta-row {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
          margin-bottom: 14px;
        }

        .fd-num {
          font-family: var(--font-mono);
          font-size: 0.74rem;
          font-weight: 700;
          color: var(--primary);
          background: rgba(111, 231, 210, 0.1);
          border: 1px solid rgba(111, 231, 210, 0.28);
          padding: 4px 10px;
          border-radius: 999px;
        }

        .fd-pill {
          font-family: var(--font-mono);
          font-size: 0.7rem;
          font-weight: 700;
          color: #051612;
          background: #00d9a6;
          padding: 4px 10px;
          border-radius: 999px;
        }

        [data-theme='light'] .fd-num {
          color: #0d9488;
          background: rgba(13, 148, 136, 0.08);
          border-color: rgba(13, 148, 136, 0.25);
        }

        .fd-card-title {
          font-family: var(--font-display);
          font-size: clamp(1.45rem, 2.5vw, 2rem);
          font-weight: 800;
          color: var(--text-primary);
          margin: 0 0 12px;
          line-height: 1.15;
        }

        .fd-card-desc {
          font-family: var(--font-mono);
          font-size: 0.86rem;
          color: var(--text-secondary);
          line-height: 1.65;
          margin: 0 0 18px;
        }

        .fd-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 22px;
        }

        .fd-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.08);
          color: var(--text-secondary);
          font-family: var(--font-mono);
          font-size: 0.7rem;
          padding: 4px 10px;
          border-radius: 6px;
        }

        [data-theme='light'] .fd-badge {
          background: rgba(10, 15, 30, 0.04);
          border-color: rgba(10, 15, 30, 0.1);
        }

        .fd-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }

        .fd-cta-primary {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-height: 42px;
          padding: 0 20px;
          border-radius: 10px;
          background: #00d9a6;
          color: #051612;
          font-family: var(--font-mono);
          font-size: 0.82rem;
          font-weight: 700;
          text-decoration: none;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }

        .fd-cta-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(0, 217, 166, 0.28);
        }

        /* ── Visual Side ── */
        .fd-visual {
          position: relative;
          display: block;
          text-decoration: none;
        }

        .fd-glow {
          position: absolute;
          inset: -12px;
          border-radius: 24px;
          background: radial-gradient(
            circle at center,
            rgba(111, 231, 210, 0.2) 0%,
            transparent 72%
          );
          pointer-events: none;
          z-index: 0;
        }

        .fd-frame {
          position: relative;
          z-index: 1;
          aspect-ratio: 16 / 10;
          border-radius: 16px;
          overflow: hidden;
          border: 1px solid rgba(111, 231, 210, 0.3);
          box-shadow: 0 16px 38px rgba(0, 0, 0, 0.42);
        }

        .fd-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: top center;
          display: block;
          transition: transform 0.45s ease;
        }

        .fd-visual:hover .fd-img {
          transform: scale(1.03);
        }

        .fd-hover-hint {
          position: absolute;
          inset: 0;
          background: linear-gradient(to top, rgba(5, 15, 13, 0.82), transparent 55%);
          display: flex;
          align-items: flex-end;
          justify-content: flex-end;
          padding: 16px;
          opacity: 0;
          transition: opacity 0.25s ease;
        }

        .fd-visual:hover .fd-hover-hint {
          opacity: 1;
        }

        .fd-hover-hint span {
          font-family: var(--font-mono);
          font-size: 0.76rem;
          font-weight: 700;
          color: #6fe7d2;
          background: rgba(5, 15, 13, 0.85);
          border: 1px solid rgba(111, 231, 210, 0.4);
          padding: 6px 12px;
          border-radius: 8px;
        }

        @media (max-width: 900px) {
          .fd-card {
            grid-template-columns: 1fr;
            gap: 20px;
          }
          .fd-visual {
            order: -1;
          }
          .fd-frame {
            aspect-ratio: 16 / 9;
          }
        }

        @media (max-width: 640px) {
          .fd-section {
            padding: 48px var(--px);
          }
          .fd-header-row {
            margin-bottom: 22px;
          }
          .fd-card {
            padding: 16px;
            border-radius: 16px;
          }
          .fd-cta-primary {
            width: 100%;
          }
        }
      `}</style>
    </section>
  );
}
