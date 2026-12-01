import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import PropTypes from 'prop-types';
import { PERSONAL } from '../data/portfolioData';

const GITHUB_USER = 'vishvpatel210';
const LEETCODE_USER = 'vishvpatel0210';

const LEETCODE_FALLBACK_CALENDAR = {
  1770422400: 3, 1771286400: 1, 1771372800: 3, 1771459200: 8, 1771545600: 20,
  1771632000: 8, 1771718400: 11, 1771804800: 2, 1771891200: 1, 1771977600: 1,
  1772064000: 16, 1772236800: 1, 1772323200: 3, 1772409600: 5, 1772755200: 1,
  1773100800: 1, 1774828800: 1, 1774915200: 3, 1775001600: 1, 1775088000: 1,
  1775433600: 2, 1775520000: 2, 1775606400: 1, 1775692800: 5, 1775779200: 1,
  1775865600: 1, 1776038400: 2, 1776124800: 2, 1776211200: 3,
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function buildCalendarGrid(countsByDate) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const start = new Date(today);
  start.setDate(today.getDate() - 363);
  // Align to Sunday so rows match Sun-Sat
  start.setDate(start.getDate() - start.getDay());

  const weeks = [];
  const monthLabels = [];
  let lastMonth = -1;
  let totalCount = 0;
  let activeDays = 0;
  let currentStreak = 0;
  let maxStreak = 0;

  const cursor = new Date(start);
  while (cursor <= today || weeks.length < 52) {
    if (weeks.length >= 53) break;
    const week = [];
    let label = '';
    for (let r = 0; r < 7; r++) {
      const iso = cursor.toISOString().split('T')[0];
      const isFuture = cursor > today;
      const count = isFuture ? 0 : countsByDate[iso] || 0;

      if (!isFuture) {
        totalCount += count;
        if (count > 0) {
          activeDays += 1;
          currentStreak += 1;
          if (currentStreak > maxStreak) maxStreak = currentStreak;
        } else {
          currentStreak = 0;
        }
      }

      if (r === 0) {
        const m = cursor.getMonth();
        if (m !== lastMonth) {
          label = MONTHS[m];
          lastMonth = m;
        }
      }

      week.push({ date: iso, count, isFuture });
      cursor.setDate(cursor.getDate() + 1);
    }
    weeks.push(week);
    monthLabels.push(label);
  }

  return { weeks, monthLabels, totalCount, activeDays, maxStreak };
}

function getLevel(count) {
  if (count <= 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 9) return 3;
  return 4;
}

function ActivityHeatmap({ grid, unitLabel }) {
  return (
    <div className="ca-heatmap-wrap">
      <div className="ca-months" style={{ gridTemplateColumns: `repeat(${grid.weeks.length}, minmax(0, 1fr))` }}>
        {grid.monthLabels.map((m, idx) => (
          <span key={idx} className="ca-month-lbl">
            {m}
          </span>
        ))}
      </div>
      <div className="ca-grid" style={{ gridTemplateColumns: `repeat(${grid.weeks.length}, minmax(0, 1fr))` }}>
        {grid.weeks.map((week, wi) => (
          <div key={wi} className="ca-col">
            {week.map((day, di) => (
              <div
                key={di}
                className={`ca-cell ca-lvl-${day.isFuture ? 'empty' : getLevel(day.count)}`}
                title={day.isFuture ? '' : `${day.count} ${unitLabel} on ${day.date}`}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="ca-legend">
        <span>Less</span>
        <span className="ca-cell ca-lvl-0" />
        <span className="ca-cell ca-lvl-1" />
        <span className="ca-cell ca-lvl-2" />
        <span className="ca-cell ca-lvl-3" />
        <span className="ca-cell ca-lvl-4" />
        <span>More</span>
      </div>
    </div>
  );
}

ActivityHeatmap.propTypes = {
  grid: PropTypes.shape({
    weeks: PropTypes.array.isRequired,
    monthLabels: PropTypes.array.isRequired,
  }).isRequired,
  unitLabel: PropTypes.string.isRequired,
};

const GitHubLogo = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
  </svg>
);

const LeetCodeLogo = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 0 0-.207-1.943l-3.5-2.831c-.8-.647-1.766-1.045-2.774-1.202l2.015-2.158A1.384 1.384 0 0 0 13.483 0zm-2.866 12.815a1.38 1.38 0 0 0-1.38 1.382 1.38 1.38 0 0 0 1.38 1.382H20.79a1.38 1.38 0 0 0 1.38-1.382 1.38 1.38 0 0 0-1.38-1.382z" />
  </svg>
);

const ExternalIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </svg>
);

export default function CodingActivityModal({ isOpen, onClose }) {
  const [ghMap, setGhMap] = useState({});
  const [ghTotalOverride, setGhTotalOverride] = useState(null);
  const [ghLoading, setGhLoading] = useState(true);

  const [lcMap, setLcMap] = useState({});
  const [lcLoading, setLcLoading] = useState(true);

  useEffect(() => {
    if (!isOpen) return;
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
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;

    const fetchGitHub = async () => {
      setGhLoading(true);
      try {
        const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${GITHUB_USER}?y=last`);
        if (!res.ok) throw new Error('GitHub API error');
        const data = await res.json();
        if (cancelled) return;

        const map = {};
        if (Array.isArray(data.contributions)) {
          data.contributions.forEach((item) => {
            if (item?.date) map[item.date] = item.count || 0;
          });
        }
        setGhMap(map);
        if (typeof data?.total?.lastYear === 'number') {
          setGhTotalOverride(data.total.lastYear);
        }
      } catch {
        if (!cancelled) {
          setGhMap({});
          setGhTotalOverride(null);
        }
      } finally {
        if (!cancelled) setGhLoading(false);
      }
    };

    const fetchLeetCode = async () => {
      setLcLoading(true);
      const parseCal = (cal) => {
        let obj = {};
        try {
          obj = typeof cal === 'string' ? JSON.parse(cal) : cal || {};
        } catch {
          obj = {};
        }
        const byDate = {};
        Object.entries(obj).forEach(([ts, count]) => {
          const d = new Date(parseInt(ts, 10) * 1000);
          const iso = d.toISOString().split('T')[0];
          byDate[iso] = (byDate[iso] || 0) + count;
        });
        return byDate;
      };

      try {
        const res = await fetch(`https://leetcode-api-faisalshohag.vercel.app/${LEETCODE_USER}`);
        if (!res.ok) throw new Error('LeetCode API error');
        const data = await res.json();
        if (cancelled) return;

        if (data?.submissionCalendar) {
          setLcMap(parseCal(data.submissionCalendar));
        } else {
          setLcMap(parseCal(LEETCODE_FALLBACK_CALENDAR));
        }
      } catch {
        if (!cancelled) setLcMap(parseCal(LEETCODE_FALLBACK_CALENDAR));
      } finally {
        if (!cancelled) setLcLoading(false);
      }
    };

    fetchGitHub();
    fetchLeetCode();

    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  const ghGrid = useMemo(() => buildCalendarGrid(ghMap), [ghMap]);
  const lcGrid = useMemo(() => buildCalendarGrid(lcMap), [lcMap]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="ca-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Coding activity"
        >
          <motion.div
            className="ca-modal"
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="ca-header">
              <div>
                <p className="ca-eyebrow">CONSISTENCY IN CODE</p>
                <h2 className="ca-title">
                  Coding activity<span className="ca-dot">.</span>
                </h2>
                <p className="ca-sub">Building on GitHub. Problem solving on LeetCode.</p>
              </div>
              <button
                type="button"
                className="ca-close"
                onClick={onClose}
                aria-label="Close coding activity"
              >
                ×
              </button>
            </div>

            <div className="ca-cards">
              {/* GitHub Activity Card */}
              <div className="ca-card">
                <div className="ca-card-top">
                  <div className="ca-platform">
                    <GitHubLogo />
                    <span>GitHub</span>
                  </div>
                  <a
                    href={PERSONAL.socials.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ca-handle"
                  >
                    @{GITHUB_USER} <ExternalIcon />
                  </a>
                </div>

                <div className="ca-stats-row">
                  <div className="ca-big-stat">
                    <strong>
                      {ghLoading
                        ? '...'
                        : (ghTotalOverride ?? ghGrid.totalCount).toLocaleString()}
                    </strong>
                    <span>contributions in the past year</span>
                  </div>
                  <div className="ca-meta-stat">
                    {ghLoading
                      ? 'Loading activity...'
                      : `${ghGrid.activeDays} active days · ${ghGrid.maxStreak} day max streak`}
                  </div>
                </div>

                <ActivityHeatmap grid={ghGrid} unitLabel="contributions" />
              </div>

              {/* LeetCode Activity Card */}
              <div className="ca-card">
                <div className="ca-card-top">
                  <div className="ca-platform">
                    <LeetCodeLogo />
                    <span>LeetCode</span>
                  </div>
                  <a
                    href={PERSONAL.socials.leetcode}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ca-handle"
                  >
                    @{LEETCODE_USER} <ExternalIcon />
                  </a>
                </div>

                <div className="ca-stats-row">
                  <div className="ca-big-stat">
                    <strong>{lcLoading ? '...' : lcGrid.totalCount.toLocaleString()}</strong>
                    <span>submissions in the past year</span>
                  </div>
                  <div className="ca-meta-stat">
                    {lcLoading
                      ? 'Loading activity...'
                      : `${lcGrid.activeDays} active days · ${lcGrid.maxStreak} day max streak`}
                  </div>
                </div>

                <ActivityHeatmap grid={lcGrid} unitLabel="submissions" />
              </div>
            </div>

            <style>{`
              .ca-backdrop {
                position: fixed;
                inset: 0;
                z-index: 10000;
                background: rgba(3, 8, 7, 0.78);
                backdrop-filter: blur(8px);
                -webkit-backdrop-filter: blur(8px);
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 20px;
              }

              [data-theme='light'] .ca-backdrop {
                background: rgba(10, 15, 30, 0.45);
              }

              .ca-modal {
                width: min(940px, 100%);
                max-height: 90vh;
                overflow-y: auto;
                background: #0a0f0e;
                border: 1px solid rgba(111, 231, 210, 0.22);
                border-radius: 12px;
                padding: clamp(22px, 3.5vw, 38px);
                color: var(--text-primary);
                box-shadow: 0 24px 70px rgba(0, 0, 0, 0.65);
              }

              [data-theme='light'] .ca-modal {
                background: #ffffff;
                border-color: rgba(15, 118, 110, 0.2);
                box-shadow: 0 24px 70px rgba(10, 15, 30, 0.18);
              }

              .ca-header {
                display: flex;
                justify-content: space-between;
                align-items: flex-start;
                gap: 16px;
                margin-bottom: 24px;
              }

              .ca-eyebrow {
                font-family: var(--font-mono);
                font-size: 0.72rem;
                letter-spacing: 0.16em;
                text-transform: uppercase;
                color: var(--text-secondary);
                margin-bottom: 6px;
              }

              .ca-title {
                font-family: var(--font-display);
                font-size: clamp(1.85rem, 4vw, 2.5rem);
                font-weight: 800;
                line-height: 1.08;
                letter-spacing: -0.02em;
                color: var(--text-primary);
              }

              .ca-dot {
                color: var(--primary);
              }

              .ca-sub {
                font-family: var(--font-mono);
                font-size: 0.86rem;
                color: var(--text-secondary);
                margin-top: 8px;
              }

              .ca-close {
                width: 36px;
                height: 36px;
                flex-shrink: 0;
                display: flex;
                align-items: center;
                justify-content: center;
                background: transparent;
                border: 1px solid var(--border-solid);
                border-radius: 6px;
                color: var(--text-primary);
                font-size: 1.35rem;
                line-height: 1;
                cursor: pointer;
                transition: border-color 0.2s, color 0.2s, background 0.2s;
              }

              .ca-close:hover {
                border-color: var(--primary);
                color: var(--primary);
                background: rgba(111, 231, 210, 0.08);
              }

              .ca-cards {
                display: flex;
                flex-direction: column;
                gap: 18px;
              }

              .ca-card {
                background: rgba(255, 255, 255, 0.02);
                border: 1px solid rgba(255, 255, 255, 0.09);
                border-radius: 10px;
                padding: clamp(16px, 2.5vw, 24px);
              }

              [data-theme='light'] .ca-card {
                background: #f8fffe;
                border-color: rgba(10, 15, 30, 0.1);
              }

              .ca-card-top {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 16px;
              }

              .ca-platform {
                display: flex;
                align-items: center;
                gap: 10px;
                font-family: var(--font-display);
                font-size: 1.08rem;
                font-weight: 700;
                color: var(--text-primary);
              }

              .ca-handle {
                display: inline-flex;
                align-items: center;
                gap: 6px;
                font-family: var(--font-mono);
                font-size: 0.78rem;
                color: var(--text-secondary);
                text-decoration: none;
                transition: color 0.2s;
              }

              .ca-handle:hover {
                color: var(--primary);
              }

              .ca-stats-row {
                display: flex;
                flex-wrap: wrap;
                justify-content: space-between;
                align-items: baseline;
                gap: 10px;
                margin-bottom: 14px;
              }

              .ca-big-stat {
                display: flex;
                align-items: baseline;
                gap: 8px;
              }

              .ca-big-stat strong {
                font-family: var(--font-display);
                font-size: 1.45rem;
                font-weight: 700;
                color: var(--text-primary);
              }

              .ca-big-stat span {
                font-family: var(--font-mono);
                font-size: 0.78rem;
                color: var(--text-secondary);
              }

              .ca-meta-stat {
                font-family: var(--font-mono);
                font-size: 0.76rem;
                color: var(--text-secondary);
              }

              .ca-heatmap-wrap {
                overflow-x: auto;
                padding-bottom: 4px;
              }

              .ca-months {
                display: grid;
                gap: 3px;
                min-width: 620px;
                margin-bottom: 6px;
              }

              .ca-month-lbl {
                font-family: var(--font-mono);
                font-size: 0.68rem;
                color: var(--text-secondary);
                white-space: nowrap;
              }

              .ca-grid {
                display: grid;
                gap: 3px;
                min-width: 620px;
              }

              .ca-col {
                display: flex;
                flex-direction: column;
                gap: 3px;
              }

              .ca-cell {
                width: 100%;
                aspect-ratio: 1 / 1;
                border-radius: 2.5px;
              }

              .ca-lvl-empty {
                background: transparent;
              }

              .ca-lvl-0 {
                background: rgba(255, 255, 255, 0.06);
              }
              .ca-lvl-1 {
                background: rgba(111, 231, 210, 0.25);
              }
              .ca-lvl-2 {
                background: rgba(111, 231, 210, 0.48);
              }
              .ca-lvl-3 {
                background: rgba(111, 231, 210, 0.74);
              }
              .ca-lvl-4 {
                background: #6fe7d2;
              }

              [data-theme='light'] .ca-lvl-0 {
                background: rgba(10, 15, 30, 0.07);
              }
              [data-theme='light'] .ca-lvl-1 {
                background: rgba(13, 148, 136, 0.25);
              }
              [data-theme='light'] .ca-lvl-2 {
                background: rgba(13, 148, 136, 0.5);
              }
              [data-theme='light'] .ca-lvl-3 {
                background: rgba(13, 148, 136, 0.76);
              }
              [data-theme='light'] .ca-lvl-4 {
                background: #0d9488;
              }

              .ca-legend {
                display: flex;
                align-items: center;
                justify-content: flex-end;
                gap: 4px;
                margin-top: 10px;
                font-family: var(--font-mono);
                font-size: 0.7rem;
                color: var(--text-secondary);
              }

              .ca-legend .ca-cell {
                width: 10px;
                height: 10px;
                flex-shrink: 0;
              }
            `}</style>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

CodingActivityModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};
