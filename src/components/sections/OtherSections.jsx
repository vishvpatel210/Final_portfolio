import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { FiExternalLink, FiMaximize2, FiX, FiAward } from 'react-icons/fi';
import { CERTS, STATS, TIMELINE } from '../../data/portfolioData';
import { useCountUp } from '../../hooks/useCountUp';

const CERTIFICATE_ITEMS = [
  {
    id: 'sih-certificate',
    title: 'Smart India Hackathon Certificate',
    issuer: 'Hackathon Recognition',
    year: '2026',
    color: '#7cffa6',
    icon: 'Award',
    image: 'https://res.cloudinary.com/drj44l5df/image/upload/a_270/v1774779942/su_hackathon_nqifsm.jpg',
    link: 'https://res.cloudinary.com/drj44l5df/image/upload/a_270/v1774779942/su_hackathon_nqifsm.jpg',
  },
  {
    id: 'new-certificate',
    title: 'Professional Certification',
    issuer: 'Achievement Recognition',
    year: '2026',
    color: '#00d9a6',
    icon: '',
    rotation: '0deg',
    image: 'https://res.cloudinary.com/drj44l5df/image/upload/q_auto/f_auto/v1776540391/Screenshot_2026-04-19_005538_brdyyp.png',
    link: 'https://res.cloudinary.com/drj44l5df/image/upload/q_auto/f_auto/v1776540391/Screenshot_2026-04-19_005538_brdyyp.png',
  },
  {
    id: 'vishwa-nova-hackathon',
    title: 'VishwaNova AI Hackathon',
    issuer: 'MIT World Peace University',
    year: '2026',
    color: '#7cffa6',
    icon: 'AI',
    rotation: '0deg',
    image: 'https://res.cloudinary.com/drj44l5df/image/upload/v1782037592/20340b42-cb8a-4c11-bea9-34d27c97f9ad_cohhsm.jpg',
    link: 'https://res.cloudinary.com/drj44l5df/image/upload/v1782037592/20340b42-cb8a-4c11-bea9-34d27c97f9ad_cohhsm.jpg',
  },
  {
    id: 'tic-tech-toe-26',
    title: 'Tic Tech Toe \'26',
    issuer: 'IEEE SB DAIICT',
    year: '2026',
    color: '#3498db',
    icon: 'Tech',
    rotation: '0deg',
    image: 'https://res.cloudinary.com/drj44l5df/image/upload/v1782037613/d7b45def-ad4f-4eaf-a0fc-2e8daf66ee66_ngezs7.jpg',
    link: 'https://res.cloudinary.com/drj44l5df/image/upload/v1782037613/d7b45def-ad4f-4eaf-a0fc-2e8daf66ee66_ngezs7.jpg',
  },
];

function CertLightbox({ cert, onClose, prefersReducedMotion }) {
  useEffect(() => {
    if (!cert) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [cert, onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {cert && (
        <motion.div
          className="cert-lb-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={cert.title}
        >
          <motion.div
            className="cert-lb-modal"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="cert-lb-head">
              <div>
                <span className="cert-lb-issuer">{cert.issuer} · {cert.year}</span>
                <h3 className="cert-lb-title">{cert.title}</h3>
              </div>
              <button type="button" className="cert-lb-close" onClick={onClose} aria-label="Close certificate preview">
                <FiX size={18} />
              </button>
            </div>
            <div className="cert-lb-img-wrap">
              <img src={cert.image} alt={cert.title} className="cert-lb-img" />
            </div>
            {cert.link && (
              <div className="cert-lb-foot">
                <a
                  href={cert.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cert-lb-ext"
                  data-no-magnetic="true"
                >
                  <FiExternalLink size={14} /> Open Full Resolution
                </a>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

function CertCard({ cert, i, inView, onPreview, prefersReducedMotion }) {
  return (
    <motion.article
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 26, scale: 0.97 }}
      animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
      transition={{ duration: prefersReducedMotion ? 0 : 0.5, delay: prefersReducedMotion ? 0 : i * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="cert-card"
      data-no-magnetic="true"
    >
      <div className="cert-accent-strip" style={{ background: cert.color }} />

      {cert.image && (
        <div
          className="cert-media"
          onClick={() => onPreview(cert)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onPreview(cert);
            }
          }}
          aria-label={`Preview ${cert.title}`}
        >
          <img
            src={cert.image}
            alt={cert.title}
            className="cert-img"
            loading="lazy"
            decoding="async"
          />
          <div className="cert-media-overlay">
            <span className="cert-preview-pill">
              <FiMaximize2 size={12} /> Preview
            </span>
          </div>
        </div>
      )}

      <div className="cert-body">
        <div className="cert-meta-row">
          <span className="cert-issuer-tag" style={{ color: cert.color }}>
            <FiAward size={13} /> {cert.issuer}
          </span>
          <span
            className="cert-year-pill"
            style={{
              color: cert.color,
              background: `${cert.color}18`,
              border: `1px solid ${cert.color}38`,
            }}
          >
            {cert.year}
          </span>
        </div>

        <h3 className="cert-title">{cert.title}</h3>

        <div className="cert-actions">
          <button
            type="button"
            className="cert-btn cert-btn-preview"
            onClick={() => onPreview(cert)}
            data-no-magnetic="true"
          >
            <FiMaximize2 size={13} /> Preview
          </button>
          {cert.link && (
            <a
              href={cert.link}
              target="_blank"
              rel="noopener noreferrer"
              className="cert-btn cert-btn-link"
              data-no-magnetic="true"
            >
              <FiExternalLink size={13} /> Open Certificate
            </a>
          )}
        </div>
      </div>
    </motion.article>
  );
}

const CERT_STYLES = `
  .cert-section {
    padding: clamp(64px, 8vw, 104px) var(--px);
    background: var(--bg-primary);
    overflow-x: hidden;
  }

  .cert-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 24px;
  }

  .cert-card {
    background: rgba(255, 255, 255, 0.025);
    border-radius: 18px;
    overflow: hidden;
    border: 1px solid rgba(111, 231, 210, 0.14);
    position: relative;
    display: flex;
    flex-direction: column;
    transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1),
                box-shadow 0.32s ease,
                border-color 0.32s ease;
  }

  .cert-card:hover {
    transform: translateY(-5px);
    border-color: rgba(111, 231, 210, 0.4);
    box-shadow: 0 14px 36px rgba(0, 0, 0, 0.38), 0 0 22px rgba(111, 231, 210, 0.08);
  }

  [data-theme="light"] .cert-card {
    background: #ffffff;
    border-color: rgba(13, 148, 136, 0.18);
    box-shadow: 0 8px 24px rgba(10, 15, 30, 0.05);
  }

  [data-theme="light"] .cert-card:hover {
    border-color: rgba(13, 148, 136, 0.45);
    box-shadow: 0 14px 32px rgba(13, 148, 136, 0.12);
  }

  .cert-accent-strip {
    height: 3px;
    width: 100%;
    opacity: 0.9;
  }

  .cert-media {
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 10;
    background: #08101c;
    overflow: hidden;
    cursor: pointer;
  }

  [data-theme="light"] .cert-media {
    background: #f1f5f9;
  }

  .cert-img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    object-position: center;
    display: block;
    padding: 10px;
    box-sizing: border-box;
    transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
  }

  .cert-card:hover .cert-img {
    transform: scale(1.03);
  }

  .cert-media-overlay {
    position: absolute;
    inset: 0;
    background: linear-gradient(to top, rgba(5, 15, 13, 0.72), transparent 55%);
    display: flex;
    align-items: flex-end;
    justify-content: flex-end;
    padding: 12px;
    opacity: 0;
    transition: opacity 0.25s ease;
  }

  .cert-media:hover .cert-media-overlay {
    opacity: 1;
  }

  .cert-preview-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 11px;
    border-radius: 999px;
    background: rgba(5, 15, 13, 0.85);
    border: 1px solid rgba(111, 231, 210, 0.45);
    color: #6fe7d2;
    font-family: var(--font-mono);
    font-size: 0.7rem;
    font-weight: 600;
  }

  .cert-body {
    padding: 18px 20px 20px;
    display: flex;
    flex-direction: column;
    flex: 1;
  }

  .cert-meta-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    margin-bottom: 10px;
  }

  .cert-issuer-tag {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-family: var(--font-mono);
    font-size: 0.74rem;
    letter-spacing: 0.02em;
  }

  .cert-year-pill {
    font-family: var(--font-mono);
    font-size: 0.68rem;
    padding: 3px 10px;
    border-radius: 999px;
    flex-shrink: 0;
  }

  .cert-title {
    font-family: var(--font-display);
    font-size: 1.08rem;
    font-weight: 700;
    color: var(--text-primary);
    line-height: 1.35;
    margin: 0 0 16px;
    flex: 1;
  }

  .cert-actions {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
  }

  .cert-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    min-height: 38px;
    padding: 0 14px;
    border-radius: 9px;
    font-family: var(--font-mono);
    font-size: 0.75rem;
    font-weight: 600;
    text-decoration: none;
    cursor: pointer;
    transition: border-color 0.2s, background-color 0.2s, transform 0.15s;
  }

  .cert-btn-preview {
    background: rgba(111, 231, 210, 0.12);
    border: 1px solid rgba(111, 231, 210, 0.32);
    color: var(--primary, #6fe7d2);
  }

  .cert-btn-link {
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid var(--border-solid);
    color: var(--text-primary);
  }

  [data-theme="light"] .cert-btn-preview {
    background: rgba(13, 148, 136, 0.1);
    border-color: rgba(13, 148, 136, 0.35);
    color: #0d9488;
  }

  [data-theme="light"] .cert-btn-link {
    background: rgba(10, 15, 30, 0.04);
  }

  /* ── Lightbox Modal ── */
  .cert-lb-backdrop {
    position: fixed;
    inset: 0;
    z-index: 10000;
    background: rgba(3, 8, 7, 0.84);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
  }

  .cert-lb-modal {
    width: min(820px, 100%);
    max-height: 90vh;
    overflow-y: auto;
    background: #0a1210;
    border: 1px solid rgba(111, 231, 210, 0.28);
    border-radius: 16px;
    padding: clamp(16px, 3vw, 24px);
    color: var(--text-primary);
  }

  [data-theme="light"] .cert-lb-modal {
    background: #ffffff;
    border-color: rgba(13, 148, 136, 0.25);
  }

  .cert-lb-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 12px;
    margin-bottom: 14px;
  }

  .cert-lb-issuer {
    font-family: var(--font-mono);
    font-size: 0.72rem;
    color: var(--primary, #6fe7d2);
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  .cert-lb-title {
    font-family: var(--font-display);
    font-size: clamp(1.1rem, 2.5vw, 1.45rem);
    font-weight: 800;
    margin: 4px 0 0;
  }

  .cert-lb-close {
    width: 34px;
    height: 34px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid var(--border-solid);
    color: var(--text-primary);
    cursor: pointer;
    flex-shrink: 0;
  }

  .cert-lb-img-wrap {
    background: #08101c;
    border-radius: 12px;
    overflow: hidden;
    border: 1px solid rgba(255, 255, 255, 0.08);
  }

  .cert-lb-img {
    width: 100%;
    max-height: 65vh;
    object-fit: contain;
    display: block;
  }

  .cert-lb-foot {
    display: flex;
    justify-content: flex-end;
    margin-top: 14px;
  }

  .cert-lb-ext {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    min-height: 40px;
    padding: 0 16px;
    border-radius: 9px;
    background: #00d9a6;
    color: #051612;
    font-family: var(--font-mono);
    font-size: 0.78rem;
    font-weight: 700;
    text-decoration: none;
  }

  @media (max-width: 767px) {
    .cert-section {
      padding: 52px var(--px);
    }
    .cert-grid {
      grid-template-columns: 1fr;
      gap: 16px;
    }
    .cert-body {
      padding: 16px;
    }
    .cert-actions {
      display: grid;
      grid-template-columns: 1fr 1fr;
    }
    .cert-btn {
      width: 100%;
      padding: 0 10px;
      font-size: 0.72rem;
    }
    .timeline-dot-col {
      display: none !important;
    }
  }
`;

export function Certificates() {
  const [ref, inView] = useInView({ threshold: 0.08, triggerOnce: true });
  const [activeCert, setActiveCert] = useState(null);
  const prefersReducedMotion = useReducedMotion();

  return (
    <section id="certificates" ref={ref} className="cert-section">
      <style>{CERT_STYLES}</style>
      <div className="wrap">
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: prefersReducedMotion ? 0 : 0.55 }}
          style={{ marginBottom: 36 }}
        >
          <p className="sec-label">Achievements</p>
          <h2 className="sec-title">
            Certificates &amp; <span className="accent italic">Recognition</span>
          </h2>
          <p className="sec-sub">
            Validated skills through certifications, course work, and hackathon recognition.
          </p>
        </motion.div>

        <div className="cert-grid">
          {CERTIFICATE_ITEMS.map((cert, i) => (
            <CertCard
              key={cert.id}
              cert={cert}
              i={i}
              inView={inView}
              onPreview={setActiveCert}
              prefersReducedMotion={prefersReducedMotion}
            />
          ))}
        </div>
      </div>

      <CertLightbox
        cert={activeCert}
        onClose={() => setActiveCert(null)}
        prefersReducedMotion={prefersReducedMotion}
      />
    </section>
  );
}

function StatCard({ stat }) {
  const [ref, inView] = useInView({ threshold: 0.5, triggerOnce: true });
  const [count, start] = useCountUp(stat.val, 1800);

  React.useEffect(() => {
    if (inView) start();
  }, [inView, start]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.55 }}
      whileHover={{ y: -6 }}
      className="stat-card card"
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border-solid)',
        borderRadius: 'var(--r-lg)',
        padding: '32px 20px',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden',
        transition: 'border-color .25s,box-shadow .25s',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = 'rgba(111,231,210,.3)';
        e.currentTarget.style.boxShadow = '0 14px 45px rgba(111,231,210,.07)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = 'var(--border-solid)';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      <div style={{ fontSize: '2.2rem', marginBottom: 12 }}>{stat.icon}</div>
      <div
        style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 800,
          fontSize: 'clamp(2.2rem,5vw,3rem)',
          background: 'linear-gradient(135deg,var(--primary),var(--secondary))',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          lineHeight: 1,
        }}
      >
        {count}
        {stat.sfx}
      </div>
      <p style={{ fontFamily: 'var(--font-mono)', fontSize: '.78rem', color: 'var(--text-secondary)', marginTop: 8, letterSpacing: '.06em' }}>
        {stat.label}
      </p>
    </motion.div>
  );
}

export function Stats() {
  const [ref, inView] = useInView({ threshold: 0.1, triggerOnce: true });

  return (
    <section ref={ref} style={{ padding: 'var(--py) var(--px)', background: 'var(--bg-secondary)', position: 'relative', overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%,-50%)',
          fontFamily: 'var(--font-display)',
          fontWeight: 800,
          fontSize: 'clamp(6rem,18vw,16rem)',
          color: 'rgba(111,231,210,.03)',
          whiteSpace: 'nowrap',
          pointerEvents: 'none',
          userSelect: 'none',
          letterSpacing: '-.05em',
        }}
      >
        STATS
      </div>
      <div className="wrap">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          style={{ textAlign: 'center', marginBottom: 50 }}
        >
          <p className="sec-label" style={{ justifyContent: 'center' }}>Dashboard</p>
          <h2 className="sec-title">Developer <span className="accent italic">Stats</span></h2>
          <p className="sec-sub" style={{ margin: '10px auto 0', textAlign: 'center' }}>Numbers that define my journey so far.</p>
        </motion.div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: 16 }}>
          {STATS.map(stat => (
            <StatCard key={stat.label} stat={stat} />
          ))}
        </div>
      </div>
    </section>
  );
}

function TimelineItem({ item, i, inView }) {
  const isWork = item.type === 'work';

  return (
    <motion.div
      initial={{ opacity: 0, x: -40 }}
      animate={inView ? { opacity: 1, x: 0 } : {}}
      transition={{ duration: 0.6, delay: i * 0.12 }}
      style={{ display: 'flex', gap: '28px', position: 'relative' }}
    >
      <div className="timeline-dot-col" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
        <div
          style={{
            width: '42px',
            height: '42px',
            borderRadius: '50%',
            background: isWork ? 'rgba(111,231,210,.15)' : 'rgba(111,231,210,.12)',
            border: `2px solid ${isWork ? 'var(--secondary)' : 'var(--primary)'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            zIndex: 1,
          }}
        >
          <span style={{ fontSize: '.65rem', fontFamily: 'var(--font-mono)', color: isWork ? 'var(--secondary)' : 'var(--primary)' }}>
            {isWork ? 'WORK' : 'EDU'}
          </span>
        </div>
        {i < TIMELINE.length - 1 && (
          <div
            style={{
              width: '1px',
              flex: 1,
              background: `linear-gradient(to bottom,${isWork ? 'var(--secondary)' : 'var(--primary)'},transparent)`,
              minHeight: '40px',
              margin: '6px 0',
            }}
          />
        )}
      </div>

      <div
        style={{
          background: 'var(--surface)',
          borderRadius: 'var(--r-lg)',
          border: '1px solid var(--border-solid)',
          padding: '22px 24px',
          flex: 1,
          marginBottom: '20px',
          transition: 'border-color .25s',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.borderColor = `${isWork ? 'var(--secondary)' : 'var(--primary)'}44`;
        }}
        onMouseLeave={e => {
          e.currentTarget.style.borderColor = 'var(--border-solid)';
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10, marginBottom: 6 }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.08rem', fontWeight: 700, color: 'var(--text-accent)' }}>{item.title}</h3>
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '.71rem',
              color: isWork ? 'var(--secondary)' : 'var(--primary)',
              background: isWork ? 'rgba(111,231,210,.1)' : 'rgba(111,231,210,.1)',
              padding: '4px 12px',
              borderRadius: '999px',
              border: `1px solid ${isWork ? 'rgba(111,231,210,.2)' : 'rgba(111,231,210,.2)'}`,
              whiteSpace: 'nowrap',
            }}
          >
            {item.year}
          </span>
        </div>
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: '.78rem', color: isWork ? 'var(--secondary)' : 'var(--primary)', marginBottom: 12, letterSpacing: '.02em' }}>
          @ {item.org}
        </p>
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: '.82rem', color: 'var(--text-secondary)', lineHeight: 1.75, marginBottom: 16 }}>
          {item.desc}
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
          {item.tags.map(tag => (
            <span key={tag} className="tag" style={{ fontSize: '.66rem' }}>{tag}</span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export function Timeline() {
  const [ref, inView] = useInView({ threshold: 0.08, triggerOnce: true });

  return (
    <section id="timeline" ref={ref} style={{ padding: 'var(--py) var(--px)', background: 'var(--bg-primary)' }}>
      <div className="wrap" style={{ maxWidth: 780, margin: '0 auto' }}>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          style={{ marginBottom: 44 }}
        >
          <p className="sec-label">Journey</p>
          <h2 className="sec-title">Experience &amp; <span className="accent italic">Education</span></h2>
        </motion.div>
        <div>
          {TIMELINE.map((item, i) => (
            <TimelineItem key={`${item.year}-${item.title}`} item={item} i={i} inView={inView} />
          ))}
        </div>
      </div>
    </section>
  );
}
