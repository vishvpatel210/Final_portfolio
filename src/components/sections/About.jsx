import React, { useEffect, useState, useRef } from 'react';
import { motion, useScroll, useTransform, useSpring, useReducedMotion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import Tilt from 'react-parallax-tilt';
import { FiCode, FiBriefcase, FiBook } from 'react-icons/fi';
import vp from '../../assets/about-me-photo.jpg';

/* ── CountUp Hook ── */
function useCountUp(target, inView, duration = 2) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const step = target / (duration * 60);
    const id = setInterval(() => {
      start += step;
      if (start >= target) {
        setCount(target);
        clearInterval(id);
      } else {
        setCount(Math.floor(start));
      }
    }, 1000 / 60);
    return () => clearInterval(id);
  }, [inView, target, duration]);
  return count;
}

/* ── Stat Card Component ── */
function StatCard({ icon: Icon, value, suffix, label, inView, index, prefersReducedMotion }) {
  const count = useCountUp(value, inView);

  return (
    <motion.div
      className="about-stat-card"
      initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{
        duration: prefersReducedMotion ? 0 : 0.45,
        delay: prefersReducedMotion ? 0 : 0.45 + index * 0.1,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{ borderColor: 'rgba(111, 231, 210, 0.45)' }}
    >
      <div className="about-stat-icon">
        <Icon size={18} />
      </div>
      <div className="about-stat-info">
        <div className="about-stat-value">
          {count}
          {suffix}
        </div>
        <div className="about-stat-label">{label}</div>
      </div>
    </motion.div>
  );
}

export default function About() {
  const [viewport, setViewport] = useState('desktop');
  const [photoHovered, setPhotoHovered] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const updateViewport = () => {
      const w = window.innerWidth;
      if (w <= 640) setViewport('mobile');
      else if (w < 1024) setViewport('tablet');
      else setViewport('desktop');
    };
    updateViewport();
    window.addEventListener('resize', updateViewport);
    return () => window.removeEventListener('resize', updateViewport);
  }, []);

  const isMobile = viewport === 'mobile';
  const isTablet = viewport === 'tablet';

  const aboutSectionRef = useRef(null);
  const [inViewRef, inView] = useInView({ threshold: 0.15, triggerOnce: true });

  /* ── Smooth Scroll-Based Parallax ── */
  const { scrollYProgress } = useScroll({
    target: aboutSectionRef,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    mass: 0.25,
  });

  const parallaxRange = prefersReducedMotion ? [0, 0] : isMobile ? [12, -12] : isTablet ? [32, -32] : [55, -55];
  const scaleRange = prefersReducedMotion || isMobile ? [1, 1] : isTablet ? [0.96, 1.03] : [0.94, 1.045];
  const glowRange = prefersReducedMotion || isMobile ? [0, 0] : [-25, 25];

  const parallaxY = useTransform(smoothProgress, [0, 1], parallaxRange);
  const parallaxScale = useTransform(smoothProgress, [0, 1], scaleRange);
  const glowY = useTransform(smoothProgress, [0, 1], glowRange);

  const TiltWrapper = isMobile || prefersReducedMotion ? React.Fragment : Tilt;
  const tiltProps =
    isMobile || prefersReducedMotion
      ? {}
      : {
          tiltMaxAngleX: 6,
          tiltMaxAngleY: 6,
          glareEnable: false,
          scale: 1,
          transitionSpeed: 450,
        };

  const revealEase = [0.22, 1, 0.36, 1];

  return (
    <section id="about" ref={aboutSectionRef} className="about-section">
      <div className="about-wrap" ref={inViewRef}>
        <div className="about-grid">
          {/* ── LEFT: Personal Photo ── */}
          <div className="about-photo-col">
            <motion.div
              className="about-photo-wrapper"
              style={{ y: parallaxY, scale: parallaxScale }}
              onMouseEnter={() => {
                if (!isMobile) setPhotoHovered(true);
              }}
              onMouseLeave={() => setPhotoHovered(false)}
            >
              {/* Subtle radial glow behind photograph (counter-parallax for depth) */}
              <motion.div
                className="about-photo-radial-glow"
                style={{ y: glowY }}
                initial={prefersReducedMotion ? { opacity: 0.7 } : { opacity: 0, scale: 0.85 }}
                animate={
                  inView
                    ? {
                        opacity: photoHovered ? 1 : 0.72,
                        scale: photoHovered ? 1.08 : 1,
                      }
                    : {}
                }
                transition={{ duration: 0.6, ease: revealEase }}
              />

              {/* Thin mint-green animated border */}
              <motion.div
                className="about-photo-border"
                initial={prefersReducedMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.94 }}
                animate={
                  inView
                    ? {
                        opacity: 1,
                        scale: 1,
                        borderColor: photoHovered
                          ? 'rgba(111, 231, 210, 0.8)'
                          : 'rgba(111, 231, 210, 0.38)',
                      }
                    : {}
                }
                transition={{ duration: 0.75, delay: 0.12, ease: revealEase }}
              />

              {/* Glowing corner decorations */}
              {!isMobile &&
                [
                  { top: '-4px', left: '-4px' },
                  { top: '-4px', right: '-4px' },
                  { bottom: '-4px', left: '-4px' },
                  { bottom: '-4px', right: '-4px' },
                ].map((pos, i) => (
                  <motion.div
                    key={i}
                    className="about-corner-dot"
                    style={{ ...pos }}
                    initial={prefersReducedMotion ? { scale: 1, opacity: 0.85 } : { scale: 0, opacity: 0 }}
                    animate={
                      inView
                        ? {
                            scale: photoHovered ? 1.25 : 1,
                            opacity: photoHovered ? 1 : 0.85,
                          }
                        : {}
                    }
                    transition={{
                      duration: 0.4,
                      delay: prefersReducedMotion ? 0 : 0.45 + i * 0.08,
                      ease: revealEase,
                    }}
                  />
                ))}

              {/* Main photo entrance + subtle post-entrance float + desktop hover depth */}
              <motion.div
                className="about-photo-entrance"
                initial={
                  prefersReducedMotion
                    ? { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }
                    : { opacity: 0, y: 34, scale: 0.85, filter: 'blur(10px)' }
                }
                animate={
                  inView
                    ? {
                        opacity: 1,
                        y: 0,
                        scale: 1,
                        filter: 'blur(0px)',
                      }
                    : {}
                }
                transition={{ duration: prefersReducedMotion ? 0 : 0.85, ease: revealEase }}
              >
                <motion.div
                  className="about-photo-float"
                  animate={
                    inView && !isMobile && !prefersReducedMotion
                      ? { y: [0, -5, 0] }
                      : { y: 0 }
                  }
                  transition={{
                    duration: 5.5,
                    repeat: Infinity,
                    ease: 'easeInOut',
                    delay: 0.9,
                  }}
                >
                  <TiltWrapper {...tiltProps} style={{ width: '100%', height: '100%' }}>
                    <motion.div
                      className="about-photo-frame"
                      animate={
                        !isMobile && !prefersReducedMotion
                          ? {
                              scale: photoHovered ? 1.035 : 1,
                              boxShadow: photoHovered
                                ? '0 20px 44px rgba(0, 217, 166, 0.2), 0 12px 28px rgba(0, 0, 0, 0.4)'
                                : '0 10px 28px rgba(0, 0, 0, 0.28)',
                            }
                          : {}
                      }
                      transition={{ duration: 0.35, ease: revealEase }}
                    >
                      <img src={vp} className="about-photo-img" alt="Vishv Patel" />

                      {/* Soft light sweep on initial reveal */}
                      {!prefersReducedMotion && (
                        <motion.div
                          className="about-photo-sweep"
                          initial={{ x: '-130%', opacity: 0 }}
                          animate={inView ? { x: '135%', opacity: [0, 0.75, 0] } : {}}
                          transition={{ duration: 1.15, delay: 0.35, ease: 'easeInOut' }}
                        />
                      )}
                    </motion.div>
                  </TiltWrapper>
                </motion.div>
              </motion.div>

              {/* Floating location badge */}
              <motion.div
                className="about-location-badge-wrapper"
                style={{ position: 'absolute', bottom: '20px', right: '-8px', zIndex: 10 }}
                initial={prefersReducedMotion ? { y: 0, opacity: 1 } : { y: 16, opacity: 0 }}
                animate={inView ? { y: 0, opacity: 1 } : {}}
                transition={{ delay: prefersReducedMotion ? 0 : 0.55, duration: 0.55, ease: revealEase }}
              >
                <motion.div
                  className="about-location-badge"
                  style={{ position: 'relative', bottom: 0, right: 0 }}
                  animate={
                    !isMobile && !prefersReducedMotion
                      ? { y: [0, -5, 0] }
                      : { y: 0 }
                  }
                  transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
                  whileHover={!isMobile ? { scale: 1.05, borderColor: '#6fe7d2' } : {}}
                >
                  📍 Gandhinagar, India
                </motion.div>
              </motion.div>
            </motion.div>
          </div>

          {/* ── RIGHT: About Content (Sequenced Transitions) ── */}
          <div className="about-content-col">
            {/* 1. ABOUT ME label fades in */}
            <motion.div
              className="about-tag-row"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
              animate={inView ? { opacity: 1 } : {}}
              transition={{ duration: prefersReducedMotion ? 0 : 0.5, delay: 0.08, ease: revealEase }}
            >
              <span className="about-tag-line" />
              <span className="about-tag-text">ABOUT ME</span>
            </motion.div>

            {/* 2. About heading slides upward */}
            <motion.h2
              className="about-heading"
              initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 22 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: prefersReducedMotion ? 0 : 0.55, delay: 0.16, ease: revealEase }}
            >
              About <span className="accent italic">Me.</span>
            </motion.h2>

            {/* 3. First description appears with slight delay */}
            <motion.p
              className="about-desc"
              initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: prefersReducedMotion ? 0 : 0.55, delay: 0.26, ease: revealEase }}
            >
              Computer Science student crafting digital experiences. I architect
              full-stack solutions with a passion for clean code and scalable systems
              — from MongoDB backends to React frontends. Driven by curiosity,
              fueled by challenge.
            </motion.p>

            {/* 4. Additional paragraph reveals smoothly */}
            <motion.p
              className="about-desc"
              initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: prefersReducedMotion ? 0 : 0.55, delay: 0.36, ease: revealEase }}
            >
              I thrive on solving complex algorithmic problems and transforming
              ideas into production-ready applications. Currently building real-world
              MERN stack projects and participating in hackathons.
            </motion.p>

            {/* 5. Existing statistics cards appear sequentially */}
            <div className="about-stats-row">
              <StatCard
                icon={FiCode}
                value={500}
                suffix="+"
                label="Hours Coding"
                inView={inView}
                index={0}
                prefersReducedMotion={prefersReducedMotion}
              />
              <StatCard
                icon={FiBriefcase}
                value={10}
                suffix="+"
                label="Projects"
                inView={inView}
                index={1}
                prefersReducedMotion={prefersReducedMotion}
              />
              <StatCard
                icon={FiBook}
                value={0}
                suffix="CS"
                label="Student"
                inView={inView}
                index={2}
                prefersReducedMotion={prefersReducedMotion}
              />
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .about-section {
          padding: 100px var(--px) 44px;
          background: var(--bg-primary);
          position: relative;
          overflow: hidden;
          color: #ffffff;
        }

        .about-wrap {
          position: relative;
          z-index: 1;
          max-width: 1100px;
          margin: 0 auto;
        }

        .about-grid {
          display: grid;
          grid-template-columns: 0.8fr 1.2fr;
          gap: 70px;
          align-items: center;
        }

        /* ── Left Side: Photo ── */
        .about-photo-col {
          display: flex;
          justify-content: center;
          align-items: center;
        }

        .about-photo-wrapper {
          position: relative;
          width: 100%;
          max-width: 320px;
          aspect-ratio: 4/5;
          will-change: transform;
        }

        .about-photo-radial-glow {
          position: absolute;
          inset: -18px;
          border-radius: 28px;
          background: radial-gradient(
            circle at center,
            rgba(111, 231, 210, 0.24) 0%,
            rgba(0, 217, 166, 0.08) 48%,
            transparent 74%
          );
          pointer-events: none;
          z-index: 0;
        }

        .about-photo-border {
          position: absolute;
          inset: -2px;
          border-radius: 18px;
          border: 1px solid rgba(111, 231, 210, 0.38);
          pointer-events: none;
          z-index: 4;
        }

        .about-corner-dot {
          position: absolute;
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #6fe7d2;
          box-shadow: 0 0 8px rgba(111, 231, 210, 0.85);
          pointer-events: none;
          z-index: 10;
        }

        .about-photo-entrance,
        .about-photo-float {
          position: relative;
          width: 100%;
          height: 100%;
          z-index: 2;
        }

        .about-photo-frame {
          position: relative;
          width: 100%;
          height: 100%;
          border-radius: 16px;
          overflow: hidden;
          background: #0a1a15;
        }

        .about-photo-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          border-radius: 16px;
        }

        .about-photo-sweep {
          position: absolute;
          inset: 0;
          width: 65%;
          background: linear-gradient(
            115deg,
            transparent 15%,
            rgba(111, 231, 210, 0.26) 50%,
            transparent 85%
          );
          transform: skewX(-18deg);
          pointer-events: none;
          z-index: 3;
        }

        .about-location-badge {
          background: rgba(0, 217, 166, 0.1);
          border: 1px solid rgba(0, 217, 166, 0.3);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          color: #e0e0e0;
          padding: 6px 14px;
          border-radius: 999px;
          font-family: var(--font-mono), monospace;
          font-size: 0.75rem;
          letter-spacing: 0.05em;
          box-shadow: 0 4px 12px rgba(0,0,0,0.2);
          cursor: pointer;
          transition: border-color 0.3s;
        }

        /* ── Right Side: Content ── */
        .about-content-col {
          display: flex;
          flex-direction: column;
        }

        .about-tag-row {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
        }

        .about-tag-line {
          width: 40px;
          height: 1px;
          background: #00d9a6;
        }

        .about-tag-text {
          font-family: var(--font-mono), monospace;
          font-size: 0.85rem;
          color: #00d9a6;
          letter-spacing: 0.15em;
          font-weight: 600;
        }

        .about-heading {
          font-family: var(--font-display), sans-serif;
          font-size: clamp(2.5rem, 4vw, 3.5rem);
          font-weight: 800;
          line-height: 1.1;
          margin: 0 0 28px 0;
        }

        .about-desc {
          color: #a0a0a0;
          line-height: 1.8;
          font-family: var(--font-mono), monospace;
          font-size: 0.95rem;
          margin: 0 0 20px 0;
        }
        .about-desc:last-of-type {
          margin-bottom: 36px;
        }

        /* ── Stats Cards ── */
        .about-stats-row {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
        }

        .about-stat-card {
          background: rgba(0, 217, 166, 0.05);
          border: 1px solid rgba(0, 217, 166, 0.15);
          border-radius: 0.75rem;
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 12px;
          transition: border-color 0.3s ease, box-shadow 0.3s ease;
        }

        .about-stat-icon {
          color: #00d9a6;
        }

        .about-stat-info {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .about-stat-value {
          font-family: var(--font-display), sans-serif;
          font-size: 1.5rem;
          font-weight: 700;
          color: #ffffff;
          line-height: 1;
        }

        .about-stat-label {
          font-family: var(--font-mono), monospace;
          font-size: 0.75rem;
          color: #a0a0a0;
        }

        @media (max-width: 1024px) {
          .about-section {
            padding: 64px var(--px) 32px;
          }
          .about-grid {
            grid-template-columns: 1fr;
            gap: 48px;
            text-align: center;
          }
          .about-photo-wrapper {
            max-width: 280px;
            margin: 0 auto;
          }
          .about-content-col {
            align-items: center;
          }
          .about-tag-row {
            justify-content: center;
          }
          .about-location-badge-wrapper {
            right: 50%;
            transform: translateX(50%);
            bottom: 16px;
          }
          .about-stats-row {
            width: 100%;
          }
        }

        @media (max-width: 640px) {
          .about-heading {
            font-size: 2.2rem;
          }
          .about-photo-radial-glow {
            inset: -10px;
          }
          .about-stats-row {
            grid-template-columns: 1fr;
            gap: 12px;
          }
          .about-stat-card {
            flex-direction: row;
            align-items: center;
            gap: 16px;
            padding: 14px 16px;
          }
        }
      `}</style>
    </section>
  );
}
