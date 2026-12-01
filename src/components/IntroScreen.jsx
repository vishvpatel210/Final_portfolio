import React, { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';

export default function IntroScreen({ onFinish, onComplete }) {
  const [isOut, setIsOut] = useState(false);
  const introRef = useRef(null);
  const flashRef = useRef(null);
  const skipRef = useRef(null);

  useEffect(() => {
    const introEl = introRef.current;
    const flashEl = flashRef.current;
    const skipEl = skipRef.current;
    if (!introEl || !flashEl || !skipEl) return;

    const G = 500;
    const OX = 15;
    const OY = 40;
    const R = Math.PI / 180;
    const NS = 'http://www.w3.org/2000/svg';
    const BX = 300;

    function $(id) {
      return introEl.querySelector('#' + id);
    }
    function vec(a, l) {
      return [l * Math.sin(a * R), l * Math.cos(a * R)];
    }
    function add(p, v) {
      return [p[0] + v[0], p[1] + v[1]];
    }
    function cl(x, a, b) {
      return Math.max(a, Math.min(b, x));
    }
    function sm(x) {
      x = cl(x, 0, 1);
      return x * x * (3 - 2 * x);
    }
    function lp(a, b, t) {
      return a + (b - a) * t;
    }
    function mk(par, tag, cls) {
      const e = document.createElementNS(NS, tag);
      if (cls) e.setAttribute('class', cls);
      par.appendChild(e);
      return e;
    }
    function at(e, o) {
      for (const k in o) e.setAttribute(k, o[k]);
      return e;
    }
    function pos(e, p) {
      e.setAttribute('cx', p[0]);
      e.setAttribute('cy', p[1]);
    }

    /* timeline */
    const T_D0 = 1.5;
    const DD = 0.8;
    const T_REL = T_D0 + 0.76 * DD;
    const T_B = T_REL + 0.42;
    const T_HIT = T_B + 0.34;
    const TU = 2.1;
    const T_UP = T_HIT + TU;
    const T_SW = 0.6;
    const T_S = T_UP + T_SW;

    function bx(t) {
      const u = (t - T_D0) / DD;
      return u <= 0
        ? 1350 - (350 * Math.min(t, T_D0)) / T_D0
        : 1000 - 75 * (1 - Math.pow(1 - cl(u / 1.5, 0, 1), 2));
    }

    const K = '#151515';
    function cr(keys, vals, t) {
      const n = keys.length;
      if (t <= keys[0]) return vals[0].slice();
      if (t >= keys[n - 1]) return vals[n - 1].slice();
      let i = 0;
      while (t > keys[i + 1]) i++;
      const t0 = keys[i];
      const t1 = keys[i + 1];
      const h = t1 - t0;
      const s = (t - t0) / h;
      const s2 = s * s;
      const s3 = s2 * s;
      const h00 = 2 * s3 - 3 * s2 + 1;
      const h10 = s3 - 2 * s2 + s;
      const h01 = -2 * s3 + 3 * s2;
      const h11 = s3 - s2;
      const ia = Math.max(0, i - 1);
      const ib = Math.min(n - 1, i + 2);
      return vals[i].map(function (v0, j) {
        const v1 = vals[i + 1][j];
        const m0 = (v1 - vals[ia][j]) / (t1 - keys[ia]);
        const m1 = (vals[ib][j] - v0) / (keys[ib] - t0);
        return h00 * v0 + h10 * h * m0 + h01 * v1 + h11 * h * m1;
      });
    }

    function Limb(par, defs) {
      const o = [];
      const f = [];
      function mkS(arr, k, d) {
        const g = [mk(par, 'path'), mk(par, 'circle'), mk(par, 'circle')];
        g.forEach(function (e) {
          e.setAttribute('fill', k ? K : d[2]);
        });
        arr.push(g);
      }
      defs.forEach(function (d) {
        mkS(o, 1, d);
      });
      defs.forEach(function (d) {
        mkS(f, 0, d);
      });
      return function (p) {
        for (let i = 0; i < defs.length; i++) {
          const a = p[i];
          const b = p[i + 1];
          const dx = b[0] - a[0];
          const dy = b[1] - a[1];
          const l = Math.hypot(dx, dy) || 1;
          const nx = -dy / l;
          const ny = dx / l;
          [
            [o[i], 1.5],
            [f[i], 0],
          ].forEach(function (z) {
            const g = z[0];
            const e = z[1];
            const r0 = defs[i][0] + e;
            const r1 = defs[i][1] + e;
            g[0].setAttribute(
              'd',
              'M' +
                (a[0] + nx * r0) +
                ',' +
                (a[1] + ny * r0) +
                'L' +
                (b[0] + nx * r1) +
                ',' +
                (b[1] + ny * r1) +
                'L' +
                (b[0] - nx * r1) +
                ',' +
                (b[1] - ny * r1) +
                'L' +
                (a[0] - nx * r0) +
                ',' +
                (a[1] - ny * r0) +
                'Z'
            );
            at(g[1], { cx: a[0], cy: a[1], r: r0 });
            at(g[2], { cx: b[0], cy: b[1], r: r1 });
          });
        }
      };
    }

    function Ell(par, rx, ry, col) {
      return at(mk(par, 'ellipse'), { rx, ry, fill: col, stroke: K, 'stroke-width': 1.2 });
    }
    function Ci(par, r, col, st) {
      return at(mk(par, 'circle'), {
        r,
        fill: col,
        stroke: st ? K : 'none',
        'stroke-width': 1.2,
      });
    }
    function ce(e, p, dx, dy) {
      e.setAttribute('cx', p[0] + (dx || 0));
      e.setAttribute('cy', p[1] + (dy || 0));
    }

    const LEG = [50, 48];
    const ARM = [34, 30];
    function legP(h, T, S, F) {
      const k = add(h, vec(T, LEG[0]));
      const a = add(k, vec(S, LEG[1]));
      return [h, k, a, add(a, vec(F, 24))];
    }
    function armP(s, U, F) {
      const e = add(s, vec(U, ARM[0]));
      return [s, e, add(e, vec(F, ARM[1]))];
    }
    function build(lean, fl, nl, hxv) {
      const A = legP([0, 0], fl[0], fl[1], fl[2]);
      const B = legP([0, 0], nl[0], nl[1], nl[2]);
      let m = -1e9;
      [A, B].forEach(function (l) {
        m = Math.max(m, l[2][1] + 5, l[3][1] + 4);
      });
      const dy = G - m;
      function sh2(l) {
        return l.map(function (p) {
          return [p[0] + hxv, p[1] + dy];
        });
      }
      const hip = [hxv, dy];
      const sh = add(hip, vec(180 - lean, 60));
      return {
        hip,
        sh,
        nk: add(sh, vec(180 - lean * 0.5, 10)),
        head: add(sh, vec(180 - lean * 0.4, 24)),
        fl: sh2(A),
        nl: sh2(B),
      };
    }
    function ik(S, T) {
      const dx = T[0] - S[0];
      const dy = T[1] - S[1];
      const d = Math.min(Math.hypot(dx, dy), ARM[0] + ARM[1] - 0.5);
      const b = Math.atan2(dy, dx);
      const a = Math.acos(cl((ARM[0] * ARM[0] + d * d - ARM[1] * ARM[1]) / (2 * ARM[0] * d), -1, 1));
      return [
        S,
        [S[0] + ARM[0] * Math.cos(b + a), S[1] + ARM[0] * Math.sin(b + a)],
        T,
      ];
    }

    function runV(ph) {
      const s0 = Math.sin(ph);
      const s1 = -s0;
      const c0 = Math.cos(ph);
      const c1 = -c0;
      const T0 = 40 * s0;
      const T1 = 40 * s1;
      return [
        12,
        T0,
        T0 - (12 + 60 * Math.max(0, c0)),
        90 - T0 * 0.4 + (c0 > 0 ? 18 : 0),
        T1,
        T1 - (12 + 60 * Math.max(0, c1)),
        90 - T1 * 0.4 + (c1 > 0 ? 18 : 0),
        -38 * s0,
        -38 * s0 + 65,
        -38 * s1,
        -38 * s1 + 65,
      ];
    }

    const BK = [0, 0.22, 0.5, 0.76, 1.1, 1.6];
    const BV = [
      runV(T_D0 * 2 * Math.PI * 2.2),
      [-6, 75, 10, 85, -8, -12, 88, 150, 165, -70, -75],
      [4, 32, 26, 88, -42, -78, 55, 115, 95, -125, -135],
      [22, 24, 20, 88, -38, -70, 40, 25, 15, -186, -188],
      [52, 20, 14, 85, 55, 15, 70, 0, -10, -300, -310],
      [40, 10, 6, 88, 25, 8, 85, 10, -10, -335, -340],
    ];
    function bowlerPose(t) {
      const u = (t - T_D0) / DD;
      const v = u < 0 ? runV(2 * Math.PI * 2.2 * t) : cr(BK, BV, u);
      const p = build(v[0], [v[1], v[2], v[3]], [v[4], v[5], v[6]], 0);
      p.fa = armP(p.sh, v[7], v[8]);
      p.na = armP(p.sh, v[9], v[10]);
      return p;
    }

    const TK = [-1.6, -0.95, -0.55, -0.25, 0, 0.25, 0.7, 1.6];
    const ST = [16, -24, 6, 92, 30, -6, 88, 20, 60, -140, 0];
    const TV = [
      ST,
      ST,
      [18, -20, 6, 92, 32, -8, 88, 20, 58, -146, 4],
      [27, -8, -22, 75, 40, 10, 90, 38, 80, -95, 8],
      [30, -18, -40, 65, 50, 18, 90, 62, 70, 22, 16],
      [18, -24, -55, 50, 38, 20, 90, 100, 130, 110, 18],
      [8, -30, -62, 35, 26, 14, 90, 150, 205, 205, 18],
      [8, -30, -62, 35, 26, 14, 90, 150, 205, 205, 18],
    ];
    function batterPose(t) {
      const v = cr(TK, TV, t - T_HIT);
      const w = 1 - sm((t - T_HIT + 0.95) / 0.4);
      if (w > 0) {
        v[9] += w * 5 * Math.sin(t * 6);
        v[2] += w * 1.5 * Math.sin(t * 2.6);
        v[5] += w * 1.5 * Math.sin(t * 2.6 + 1);
        v[0] += w * 1.2 * Math.sin(t * 2.6);
      }
      const p = build(v[0], [v[1], v[2], v[3]], [v[4], v[5], v[6]], v[10]);
      p.na = armP(p.sh, v[7], v[8]);
      const H = p.na[2];
      const th = v[9];
      p.fa = ik(add(p.sh, [-2, 1]), H);
      p.H = H;
      p.handle = [add(H, vec(th, -10)), add(H, vec(th, 34))];
      p.blade = [add(H, vec(th, 34)), add(H, vec(th, 96))];
      p.tip = add(H, vec(th, 82));
      return p;
    }

    const bwRoot = $('bw');
    const btRoot = $('bt');
    const sky = $('sky');
    const fx = $('fx');
    const wfx = $('wfx');

    bwRoot.innerHTML = '';
    btRoot.innerHTML = '';
    sky.innerHTML = '';
    fx.innerHTML = '';
    wfx.innerHTML = '';

    const bw = mk(bwRoot, 'g');
    const bt = mk(btRoot, 'g');
    const SH = '#1b3f9a';
    const SHF = '#16337f';
    const PT = '#f4f4ef';
    const PTF = '#d6d6cf';
    const SK = '#c68a5c';
    const SKF = '#ad7850';
    const SHO = '#f2f2f2';
    const PAD = '#fbfbf6';

    const Bd = {
      fa: Limb(bw, [
        [7, 6, SHF],
        [5.5, 4.5, SKF],
      ]),
      fl: Limb(bw, [
        [11, 8, PTF],
        [7.5, 5.5, PTF],
        [5.5, 4.5, '#d8d8d8'],
      ]),
      torso: Limb(bw, [[14, 17, SH]]),
      nk: Limb(bw, [[5, 5, SK]]),
      nl: null,
      na: null,
    };
    const bHair = Ci(bw, 13, '#171717');
    const bFace = Ell(bw, 11, 13.5, SK);
    const bEye = Ci(bw, 1.5, K);
    Bd.nl = Limb(bw, [
      [11, 8, PT],
      [7.5, 5.5, PT],
      [5.5, 4.5, SHO],
    ]);
    Bd.na = Limb(bw, [
      [7.5, 6.5, SH],
      [5.5, 4.5, SK],
    ]);
    const bHand = Ci(bw, 5, SK, 1);

    function renderB(p) {
      Bd.fa(p.fa);
      Bd.fl(p.fl);
      Bd.torso([p.hip, p.sh]);
      Bd.nk([p.sh, p.nk]);
      ce(bHair, p.head, -2, -3);
      ce(bFace, p.head, 3, 1);
      ce(bEye, p.head, 8, -1);
      Bd.nl(p.nl);
      Bd.na(p.na);
      ce(bHand, p.na[2]);
    }

    function Strp(par) {
      const a = [];
      for (let i = 0; i < 3; i++) {
        a.push(
          at(mk(par, 'line'), {
            stroke: '#4dd1c5',
            'stroke-width': 2.6,
            'stroke-linecap': 'round',
          })
        );
      }
      return a;
    }
    function setS(a, l) {
      const k = l[1];
      const b = l[2];
      const dx = b[0] - k[0];
      const dy = b[1] - k[1];
      const n = Math.hypot(dx, dy) || 1;
      const nx = (-dy / n) * 9.5;
      const ny = (dx / n) * 9.5;
      [0.12, 0.38, 0.64].forEach(function (f, i) {
        const x = k[0] + dx * f;
        const y = k[1] + dy * f;
        at(a[i], { x1: x - nx, y1: y - ny, x2: x + nx, y2: y + ny });
      });
    }

    const Td = {
      fa: Limb(bt, [
        [7, 6.5, '#dedcd4'],
        [5.5, 4.5, SKF],
      ]),
      bl: Limb(bt, [
        [11, 8, PTF],
        [10, 9, '#e9e9e2'],
        [5.5, 4.5, '#d8d8d8'],
      ]),
      sF: Strp(bt),
      torso: Limb(bt, [[16, 19, '#f6f6f2']]),
      nk: Limb(bt, [[5, 5, SK]]),
      fl: Limb(bt, [
        [11, 8, PT],
        [10, 9, PAD],
        [5.5, 4.5, SHO],
      ]),
      sN: Strp(bt),
      handle: Limb(bt, [[3, 3, '#222']]),
      blade: Limb(bt, [[7, 9, '#ddb67a']]),
      na: Limb(bt, [
        [7.5, 6.5, '#f6f6f2'],
        [5.5, 4.5, SK],
      ]),
    };
    const tGlove = Ci(bt, 8.5, '#f6f6f2', 1);
    const tHelm = Ci(bt, 16.5, '#12306b', 1);
    const tFace = Ell(bt, 8.5, 10, SK);
    const g1 = at(mk(bt, 'line'), { stroke: '#e6e6e6', 'stroke-width': 1.8 });
    const g2 = at(mk(bt, 'line'), { stroke: '#e6e6e6', 'stroke-width': 1.8 });
    const g3 = at(mk(bt, 'line'), { stroke: '#e6e6e6', 'stroke-width': 1.8 });
    const g4 = at(mk(bt, 'line'), { stroke: '#e6e6e6', 'stroke-width': 1.8 });
    const tEar = Ci(bt, 4.5, '#6fe7d2', 1);
    const tPeak = at(mk(bt, 'line'), {
      stroke: '#12306b',
      'stroke-width': 4.5,
      'stroke-linecap': 'round',
    });

    function renderT(p) {
      Td.fa(p.fa);
      Td.bl(p.fl);
      Td.torso([p.hip, p.sh]);
      Td.nk([p.sh, p.nk]);
      Td.fl(p.nl);
      Td.handle(p.handle);
      Td.blade(p.blade);
      Td.na(p.na);
      ce(tGlove, p.H);
      ce(tHelm, p.head, -1, -3);
      ce(tFace, p.head, 7, 4);
      const h = p.head;
      at(g1, { x1: h[0] + 11, y1: h[1] - 3, x2: h[0] + 19, y2: h[1] + 6 });
      at(g2, { x1: h[0] + 12, y1: h[1] + 3, x2: h[0] + 19, y2: h[1] + 10 });
      at(g3, { x1: h[0] + 9, y1: h[1] + 8, x2: h[0] + 16, y2: h[1] + 14 });
      at(g4, { x1: h[0] + 19, y1: h[1] - 1, x2: h[0] + 17, y2: h[1] + 15 });
      ce(tEar, h, 1, 3);
      at(tPeak, { x1: h[0] + 6, y1: h[1] - 10, x2: h[0] + 22, y2: h[1] - 5 });
      setS(Td.sF, p.fl);
      setS(Td.sN, p.nl);
    }

    /* sky */
    let sd = 7;
    function rnd() {
      sd = (sd * 9301 + 49297) % 233280;
      return sd / 233280;
    }
    for (let i = 0; i < 16; i++) {
      const cxp = 200 + rnd() * 1500;
      const cyp = -300 - rnd() * 550;
      const w = 90 + rnd() * 140;
      for (let k = 0; k < 3; k++) {
        at(mk(sky, 'ellipse'), {
          cx: cxp + (k - 1) * w * 0.5,
          cy: cyp + (k % 2) * 10,
          rx: w * (0.5 + (0.2 * k) % 2),
          ry: w * 0.16,
          fill: 'var(--ink)',
          opacity: 0.08,
        });
      }
    }

    /* ball + camera */
    const REL = (function () {
      const h = bowlerPose(T_REL).na[2];
      return [bx(T_REL) - h[0], h[1]];
    })();
    const tip = batterPose(T_HIT).tip;
    const C = [BX + tip[0], tip[1]];
    const BN = [560, G - 11];
    const vx = 330;
    const HH = 1500;

    function ballW(t) {
      if (t < T_REL) {
        const h = bowlerPose(t).na[2];
        return [bx(t) - h[0], h[1]];
      }
      if (t < T_B) {
        const u = (t - T_REL) / (T_B - T_REL);
        return [lp(REL[0], BN[0], u), lp(REL[1], BN[1], u * u)];
      }
      if (t < T_HIT) {
        const v = (t - T_B) / (T_HIT - T_B);
        return [lp(BN[0], C[0], v), lp(BN[1], C[1], 1 - (1 - v) * (1 - v))];
      }
      const w = cl((t - T_HIT) / TU, 0, 1);
      return [
        C[0] + vx * (t - T_HIT) * (2 - w) * 0.5 * 2 * 0.9,
        C[1] - HH * (1 - Math.pow(1 - w, 1.8)),
      ];
    }

    function target(t) {
      const s = sm(t / T_HIT);
      let tx = lp(700, 520, s);
      let ty = lp(330, 400, s);
      let tz = lp(1, 1.4, s);
      if (t > T_HIT) {
        const bp = ballW(Math.min(t + 0.22, T_UP));
        const w = sm((t - T_HIT) / 0.4);
        tx = lp(tx, bp[0], w);
        ty = lp(ty, bp[1] + 20, w);
        tz = lp(1.4, 3.4, sm((t - T_HIT - 0.1) / (TU - 0.1)));
      }
      return [tx, ty, tz];
    }

    const t00 = target(0);
    const cam = { x: t00[0], y: t00[1], z: t00[2] };
    function proj(p, shk) {
      return [600 + (p[0] - cam.x) * cam.z + shk[0], 300 + (p[1] - cam.y) * cam.z + shk[1]];
    }

    /* signature items */
    const pens = Array.from(introEl.querySelectorAll('.pen'));
    const L = [];
    const P0 = [];
    const P1 = [];
    const penT = [];
    const items = [];
    let sum = 0;

    pens.forEach(function (p) {
      const l = p.getTotalLength();
      const a = p.getPointAtLength(0);
      const b = p.getPointAtLength(l);
      L.push(l);
      sum += l;
      P0.push([a.x + OX, a.y + OY]);
      P1.push([b.x + OX, b.y + OY]);
      p.style.strokeDasharray = l + ' ' + l;
      p.style.strokeDashoffset = l;
      p.style.opacity = 0;
    });

    const S = P0[0];
    const DOTP = [407 + OX, 227 + OY];
    let cur = T_S;
    let prev = S;
    const SP = sum / 3.8;
    let dabT = 0;

    function hop(to, d) {
      items.push({ type: 'hop', t0: cur, t1: cur + d, a: prev, b: to });
      prev = to;
      cur += d;
    }

    pens.forEach(function (p, i) {
      if (i > 0) {
        if (i === 3) {
          hop(DOTP, 0.12);
          dabT = cur;
          items.push({ type: 'dab', t0: cur, t1: cur + 0.1 });
          cur += 0.1;
        }
        const d = Math.hypot(prev[0] - P0[i][0], prev[1] - P0[i][1]);
        if (d > 6) hop(P0[i], 0.07 + d / 3500);
      }
      const dur = L[i] / SP;
      items.push({ type: 'pen', i, t0: cur, t1: cur + dur });
      penT[i] = [cur, cur + dur];
      cur += dur;
      prev = P1[i];
    });

    const T_END = cur;
    const T_BLAST = T_END + 0.25;
    const ball = $('ball');
    const sig = $('sig');
    const dot = $('dot');
    const trail = $('trail');
    const world = $('world');
    const parts = [];
    let ring = null;
    let fired = false;
    let hitFx = false;
    let dusted = false;
    let done = false;
    let raf = 0;
    let t0 = null;
    let last = 0;
    let tr = [];
    let PUP = null;
    let zEnd = 1;
    let finishTimer = null;

    function spawn(par, x, y, n, cols, sp, life, r, g) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 6.283;
        const s = sp * (0.3 + Math.random());
        const c = mk(par, 'circle');
        c.setAttribute('r', r * (0.5 + Math.random()));
        c.setAttribute('fill', cols[i % cols.length]);
        parts.push({
          c,
          par,
          x,
          y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s - sp * 0.2,
          g,
          age: 0,
          life: life * (0.6 + Math.random() * 0.6),
        });
      }
    }

    function step(dt) {
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.age += dt;
        if (p.age > p.life) {
          if (p.c.parentNode === p.par) p.par.removeChild(p.c);
          parts.splice(i, 1);
          continue;
        }
        p.vy += p.g * dt;
        p.vx *= 0.985;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.c.setAttribute('cx', p.x);
        p.c.setAttribute('cy', p.y);
        p.c.setAttribute('opacity', 1 - p.age / p.life);
      }
    }

    function finish() {
      if (done) return;
      done = true;
      setIsOut(true);
      onFinish?.();
      finishTimer = setTimeout(function () {
        onComplete?.();
      }, 900);
    }

    function frame(ts) {
      if (done) return;
      if (t0 === null) {
        t0 = ts;
        last = ts;
      }
      const t = (ts - t0) / 1000;
      const dt = Math.min(0.05, (ts - last) / 1000);
      last = ts;

      const bp = bowlerPose(t);
      const X = bx(t);
      bwRoot.setAttribute('transform', 'translate(' + X + ',0) scale(-1,1)');
      renderB(bp);

      const q = batterPose(t);
      btRoot.setAttribute('transform', 'translate(' + BX + ',0)');
      renderT(q);

      pos($('shB'), [X - 6, G + 3]);
      pos($('shT'), [BX + q.hip[0], G + 3]);

      /* ball world */
      const bwp = t < T_UP ? ballW(t) : null;
      if (bwp) {
        const ht = G - bwp[1];
        at($('shBall'), {
          cx: bwp[0],
          cy: G + 5,
          rx: 9 + ht / 90,
          opacity: 0.3 * cl(1 - ht / 700, 0, 1),
        });
      } else {
        $('shBall').setAttribute('opacity', 0);
      }

      if (!dusted && t > T_B) {
        dusted = true;
        spawn(wfx, BN[0], G, 10, ['#9a8f7c', '#6fe7d2'], 120, 0.6, 4, 200);
      }
      if (!hitFx && t > T_HIT) {
        hitFx = true;
        spawn(wfx, C[0], C[1], 22, ['#ffffff', '#6fe7d2'], 420, 0.4, 3.5, 300);
      }

      /* camera */
      let shk = [0, 0];
      if (t > T_HIT && t < T_HIT + 0.6) {
        const sa = 12 * Math.exp(-(t - T_HIT) * 10);
        shk = [sa * Math.sin(t * 90), sa * Math.cos(t * 70)];
      }
      if (t < T_UP) {
        const tg = target(t);
        const k1 = 1 - Math.exp(-dt * (t < T_HIT ? 3 : 7));
        const k2 = 1 - Math.exp(-dt * 3);
        cam.x += (tg[0] - cam.x) * k1;
        cam.y += (tg[1] - cam.y) * k1;
        cam.z += (tg[2] - cam.z) * k2;
      }
      world.setAttribute(
        'transform',
        'translate(' +
          (600 + shk[0]) +
          ',' +
          (300 + shk[1]) +
          ') scale(' +
          cam.z +
          ') translate(' +
          -cam.x +
          ',' +
          -cam.y +
          ')'
      );

      /* ball screen */
      let p;
      let sc = 1;
      if (t < T_UP) {
        p = proj(bwp, shk);
        sc = cam.z;
        PUP = p;
        zEnd = cam.z;
      } else if (t < T_S) {
        const e = sm((t - T_UP) / T_SW);
        p = [lp(PUP[0], S[0], e), lp(PUP[1], S[1], e)];
        sc = lp(zEnd, 1, e);
      } else {
        p = P1[P1.length - 1];
        for (let j = 0; j < items.length; j++) {
          const m = items[j];
          if (t >= m.t0 && t < m.t1) {
            const f = (t - m.t0) / (m.t1 - m.t0);
            if (m.type === 'pen') {
              const q2 = pens[m.i].getPointAtLength(f * L[m.i]);
              p = [q2.x + OX, q2.y + OY];
            } else if (m.type === 'hop') {
              const d = Math.hypot(m.b[0] - m.a[0], m.b[1] - m.a[1]);
              p = [
                lp(m.a[0], m.b[0], f),
                lp(m.a[1], m.b[1], f) - Math.min(30, d * 0.3) * Math.sin(Math.PI * f),
              ];
            } else {
              p = DOTP;
              sc = 1 + 0.35 * Math.sin(Math.PI * f);
            }
            break;
          }
        }
        if (t < T_BLAST) {
          for (let i = 0; i < pens.length; i++) {
            const dr = cl((t - penT[i][0]) / (penT[i][1] - penT[i][0]), 0, 1) * L[i];
            pens[i].style.strokeDashoffset = L[i] - dr;
            pens[i].style.opacity = dr > 0.5 ? 1 : 0;
          }
        }
        dot.setAttribute('r', t >= dabT ? 22 * sm((t - dabT) / 0.12) : 0);
        if (t >= T_END && t < T_BLAST) {
          sc = 1 + 0.7 * sm((t - T_END) / 0.25) + 0.12 * Math.sin(t * 90);
        }
      }

      /* trail */
      if (t > T_HIT && t < T_S) {
        tr.push(p);
        if (tr.length > 14) tr.shift();
        at(trail, {
          points: tr
            .map(function (a) {
              return a[0].toFixed(1) + ',' + a[1].toFixed(1);
            })
            .join(' '),
          'stroke-width': 4 * sc,
          opacity: 1 - sm((t - T_UP) / T_SW),
        });
      } else if (tr.length) {
        tr = [];
        trail.setAttribute('points', '');
      }

      /* blast */
      if (!fired && t >= T_BLAST) {
        fired = true;
        const r = ball.getBoundingClientRect();
        ball.style.display = 'none';
        const px = r.left + r.width / 2;
        const py = r.top + r.height / 2;
        flashEl.style.left = px - 150 + 'px';
        flashEl.style.top = py - 150 + 'px';
        flashEl.animate(
          [
            { transform: 'scale(.05)', opacity: 1 },
            { transform: 'scale(8)', opacity: 0 },
          ],
          { duration: 1100, easing: 'ease-out', fill: 'forwards' }
        );
        spawn(fx, p[0], p[1], 70, ['#6fe7d2', '#4dd1c5', '#9be5d4', '#ffffff'], 560, 1.1, 6, 650);
        ring = at(mk(fx, 'circle'), { fill: 'none', stroke: '#6fe7d2', 'stroke-width': 7 });
        pos(ring, p);
      }

      if (!fired) {
        ball.setAttribute(
          'transform',
          'translate(' + p[0] + ',' + p[1] + ') rotate(' + t * 700 + ') scale(' + sc + ')'
        );
      } else {
        sig.style.opacity = 1 - sm((t - T_BLAST) / 0.35);
        const rr = (t - T_BLAST) / 0.7;
        if (ring) {
          ring.setAttribute('r', 10 + rr * 400);
          ring.setAttribute('stroke-opacity', Math.max(0, 1 - rr));
          if (rr > 1) {
            if (ring.parentNode === fx) fx.removeChild(ring);
            ring = null;
          }
        }
        if (t > T_BLAST + 0.3) finish();
      }

      step(dt);
      if (t < T_BLAST + 1.3 && !done) raf = requestAnimationFrame(frame);
    }

    const onSkip = function () {
      cancelAnimationFrame(raf);
      finish();
    };
    introEl.addEventListener('click', onSkip);

    let reducedTimer = null;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      reducedTimer = setTimeout(finish, 300);
    } else {
      raf = requestAnimationFrame(frame);
    }

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(finishTimer);
      clearTimeout(reducedTimer);
      introEl.removeEventListener('click', onSkip);
      bwRoot.innerHTML = '';
      btRoot.innerHTML = '';
      sky.innerHTML = '';
      fx.innerHTML = '';
      wfx.innerHTML = '';
    };
  }, [onFinish, onComplete]);

  return (
    <>
      <style>{`
        #intro {
          --ink: #6fe7d2;
          --glow: rgba(111, 231, 210, 0.55);
          --page: var(--bg-primary, #050f0d);
          position: fixed;
          inset: 0;
          z-index: 99999;
          background: var(--page);
          cursor: pointer;
          transition: opacity 0.7s ease;
        }
        [data-theme='light'] #intro {
          --ink: #0d9488;
          --glow: rgba(111, 231, 210, 0.45);
          --page: var(--bg-primary, #ffffff);
        }
        #intro.out {
          opacity: 0;
          pointer-events: none;
        }
        #stage {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          overflow: hidden;
        }
        #world line {
          stroke-linecap: round;
        }
        #intro .pen {
          fill: none;
          stroke: #fff;
          stroke-width: 18;
          stroke-linecap: round;
          stroke-linejoin: round;
        }
        #sig {
          filter: drop-shadow(0 0 6px var(--glow));
        }
        #ball {
          filter: drop-shadow(0 0 8px rgba(111, 231, 210, 0.85));
        }
        #flash {
          position: fixed;
          left: 0;
          top: 0;
          width: 300px;
          height: 300px;
          border-radius: 50%;
          pointer-events: none;
          opacity: 0;
          z-index: 100000;
          background: radial-gradient(
            circle,
            rgba(255, 255, 255, 0.98) 0%,
            rgba(111, 231, 210, 0.75) 32%,
            rgba(77, 209, 197, 0) 68%
          );
        }
        #skip {
          position: fixed;
          left: 50%;
          transform: translateX(-50%);
          bottom: max(22px, env(safe-area-inset-bottom));
          z-index: 100001;
          background: none;
          border: 1px solid var(--ink);
          color: var(--ink);
          opacity: 0.7;
          border-radius: 99px;
          padding: 6px 16px;
          font: 12px var(--font-mono, monospace), system-ui, sans-serif;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          cursor: pointer;
          white-space: nowrap;
          transition: opacity 0.2s ease, background-color 0.2s ease;
        }
        #skip:hover {
          opacity: 1;
          background: rgba(111, 231, 210, 0.12);
        }
      `}</style>
      <div id="intro" ref={introRef} className={isOut ? 'out' : ''}>
        <svg
          id="stage"
          viewBox="0 0 1200 600"
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label="A bowler runs in, the batsman hits the ball into the sky, and the ball writes the Vishvp signature"
        >
          <defs>
            <linearGradient id="gr" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="rgb(111,231,210)" stopOpacity="0.28" />
              <stop offset="1" stopColor="rgb(111,231,210)" stopOpacity="0" />
            </linearGradient>
            <mask id="shape" maskUnits="userSpaceOnUse" x="0" y="0" width="1169" height="536">
              <image
                        href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAABJEAAAIYCAYAAADdIX2YAAEAAElEQVR42uydZ5g0VbW27+rumXkDOUeRjATFAApIEMwRRURRj5jOOeYcMSsGEBWzx5wxoIIRMYAZjICgCEqQLJmXN8x0d30/1l5f7a6pqu7JHZ77uuaa1NPTvWvvVXs9e4UkTVOEEEIIIYQQQgghhKiipiEQQgghhBBCCCGEEN2QiCSEEEIIIYQQQgghuiIRSQghhBBCCCGEEEJ0RSKSEEIIIYQQQgghhOiKRCQhhBBCCCGEEEII0RWJSEIIIYQQQgghhBCiKxKRhBBCCCGEEEIIIURXJCIJIYQQQgghhBBCiK5IRBJCCCGEEEIIIYQQXZGIJIQQQgghhBBCCCG6IhFJCCGEEEIIIYQQQnRFIpIQQgghhBBCCCGE6IpEJCGEEEIIIYQQQgjRFYlIQgghhBBCCCGEEKIrEpGEEEIIIYQQQgghRFckIgkhhBBCCCGEEEKIrkhEEkIIIYQQQgghhBBdaWgIhBBCDDkJdmiSAGn4WTv6WgghhBBCCNEDEpGEEEIMM0n4aJX8TkKSEEIIIYQQPSIRSQghxLBSw0SiNrAVcHdgJXAHcAGwTkMkhBBCCCFE70hEEkIIMYzUyVLWHgL8N3AAsAK4FfgY8HFgFYpIEkIIIYQQoieSNNW+WQghxFDh9Y9awLHAScA2mKi0DhgHpoD/Ak4jE5B0QxRCCCGEEKLLRlsIIYQYFhIsCqkFHAOcgglIq4DVmJB0KzABPBLYEBOPEg2dEEIIIYQQ1SidTQghxLDd16aAw4APAJsBa4Bl4fdx6tqWwHJMVBJCCCGEEEJ0QZFIQgghhgUXkO4OfBArpj0JjJEV2Y5T1taSdW1TJJIQQgghhBBdkIgkhBBiGKhjAtGGwPuAvTFBye9znrLmIlIC/BNLcwPVQxJCCCGEEKIrEpGEEEIMOnEdpJcDj8ZqH/nvkujrNhaZtBb4KXAXWZSSEEIIIYQQogKJSEIIIQadBpa29ijgxeHe1sKEpTwtrKj2z4A/h5/FEUpCCCGEEEKIEiQiCSGEGGTqQBMrkn0CsBGdAlIcidSKHv9l4Eay6CQhhBBCCCFEFyQiCSGEGFRcIKoBbwP2xASifASSRxm1sSiks4CfRPdBRSEJIYQQQgjRAxKRhBBCDCoeVfTk8OHFtePoI8LXHoV0G3ASikISQgghhBBixkhEEkIIMYg0MAHpPsC7gfXD97F4FEcgeUHtDwPnhvufaiEJIYQQQggxAyQiCSGEGDQ84mgTTBTaBpgKP4+FIReUmsAy4E/Ap4HVZNFJQgghhBBCiB6RiCSEEGLQ7ls1LLLoTcD96IxA8s9p+GiFn60G3gxcgQQkIYQQQgghZr0ZF0IIIQaFOhZ19ATg2WTRR34/K4pCmgA+C5xDJkIJIYQQQgghZkiSpioHIYQQov/vV2SFtHcFvg/sgglKXt8ozxRWB+kq4FHA38iimIQQQgghhBAzRKexQgghBuV+lQIrgfcCO9EpIBWls/nfnQj8CxXSFkIIIYQQYs6bciGEEKKf8XS1FvBC4KHRz/OikX/2YtpnA6cD65CIJIQQQgghxNw25kpnE0II0ec0MFHogcA3gc2xlLR8CltcBwlgEquddBbTxSYhhBBCCCHEDFEkkhBCiH7FI5BSYEMsLW1zso5r5D6nmLjUBMaBjwC/JUt5k4AkhBBCCCHEHJCIJIQQop9pYKLR64D7YkJQWR0kwmNXABcBHwdWhZ+rmLYQQgghhBBzRCKSEEKIfiTBBKRJ4BDguWSCUlLyN57ithY4HrgSRSAJIYQQQggxb0hEEkII0W/EhbQ3Bj4QPjcxIamINDx+HPgs8NPouSQiCSGEEEIIMQ9IRBJCCNFvJEA9fH4XsDcWZVSv+BsXkP4OnITS2IQQQgghhJh3JCIJIYToN+pkndWeFr5PKe7GlpAJRSnwTuDflKe8CSGEEEIIIWaJRCQhhBD9dl9qAtsCJwDLw/dFAlIaPrwb2/eAH2BRSaA0NiGEEEIIIeZ9sy6EEEL0A57GVgNOBHbEBCHvxgadYpJHIY0DNwJvBW7WMAohhBBCCLEwSEQSQgjRL9SBKeAo4Egy8aiqG5unsr0TuCh6rKKQhBBCCCGEmGeSNNU+WwghxJJTw4SfzYHf0hmFlDL90CNOY/sRcBwWjRTXSBJCCCGEEELM86ZdCCGEWGq8ePYbgO3I6hpBZ/0j//BubTcCbwFuCI+VgCSEEEIIIcQCIRFJCCHEUtPA0tgOB54avk9y96i4JpILSWAC0p+oTnsTQgghhBBCzAMSkYQQQiz1fagNbAy8F9gofJ8XhNLocwsYA04HvkLWvU1RSEIIIYQQQizw5l0IIYRYCrwbWxt4LbA3xQIS0c9a4W9uw6KQ7iCLThJCCCGEEEIsIBKRhBBCLBXeje3+wLOwNDYoFpHytZDeBFyS+70QQgghhBBiAZGIJIQQYinwQtorgBOxdLZmdF+KhaQ4CmkCOAf4MiZAKY1NCCGEEEKIRUIikhBCiMXGi2a3gFcB+zM9kijNfd0Kf3dn+JtbCh4nhBBCCCGEWEAkIgkhhFhsPI3tAcCLydLYiu5JcTe2MeAE4AKybmwSkYQQQgghhFgkkjTV/lsIIcTi3XfCxxjwU0xI8mLZ/vuUznS2KSyN7ZfAkcCt4ee6gQkhhBBCCLGIKBJJCCHEYt932mRpbG3KI5C83pF3Y3sFmYAkhBBCCCGEWILNvBBCCLFY95wWsB/wcjqLaOc7snknthaW7vYu4Pzc74UQQgghhBCLiNLZhBBCLMr9JnweB34MHEQWZZRPX3Oa4fHnAo8F/hN+rhuXEEIIIYQQS4AikYQQQiwGXuvof4EDsAgjyAShlOkd2QDWAsdjAlL+MUIIIYQQQohFRCKSEEKIhcZrG+0BvBqLPkqYns4WRyO1sCikTwC/1T1LCCGEEEKIPtjYK51NCCHEAuOd184AHkZxMe24K1sTq4N0BXAEcGV4jG5YQgghhBBCLCE61RVCCLGQ1LGooicDh2NCUHzvSXJfezHtBHgzcLWGUAghhBBCiP5AkUhi0edcxe/yxXX9+/izEGKw1nsKbAmcA+xMVky7DE9jOxN4EnAnmbgkhBBCCCGEWEIaGgIxzw6jUyb8dBOCyh6f5pxSIcTg2IQ3AjuFtVsveVxKluZ2O1Y76Y7wvQQkIYQQQggh+gCJSGK+nMSYWOQZC05gPcy3CWAZsByLNhgjK6jbxKIQ1gGrgVXhZ/7zFtMFJDmYQvQnvjYfBBxLcR0ktyHeda0V7MMbgYupjlwUQgghhBBCLLYAoHQ2MZf5Ez57jZMGJgxtCGwF7IClr2yPpbNsEj5vCKyHCUp5ITPFRKM7gGuwgrr/BK4D/hG+vhETmibJ2oQr7U2I/rINCbAS+C5wIN2jkDyN7ZfAo7E0tlq0xoUQQgghhBBLvdGXiCRm4Rh65E8dE4I2B+4NHATsA+wCbI1FFNTIRJ12+EgLPuL23vXoey+wOxa+vgkTlv4K/Ao4D7gKWIOJT9ApbgkhFh8vpv1S4B2YWFzPrc8kZxv864dgQpLWsBBCCCGEEP0mCkhEEt3mCNPT09YDdgMOxrot7Y1FGDUih5DgRLZzz5NgwlIvBbTb0d/XCj7A0t5+B/wY+BFwKbA2/J3EJCEWH09j2yOsyS3DWmwU2BZfn01MkD4ReBMWaahUVSGEEEIIIfpNIJCIJIrmBdOFow2A/YBHAIcAu2N1jTwNxesW1XIOY/xc+e5rM3ktcQSU10ZyMakePt+JRSd9Fvg5cAtZHZYUiUlCLIbt8DX+LeBRwFSwB7WSv3G7cVGwL9dH9kIIIYQQQgjRTxt+iUiixBFsYMLR/YCjgAcD22GCUjs4hh7t40JOGWnJ/0i7vIY093388zhqyQWsMaymClhR3k8CX8fqKalekhALj0cPPRP4RFiXcXpqfo3H6a3HAKdTHpkohBBCCCGEWGqxQCKSnD46U8ZWYsLR0cDDgR3D77xLmj+uPsP/M9uJlvT4u3b0uY2JSTXgMuAtwBlYtzc5pkIs0P0kfN4e+DWWxtZmei2kmGZYq18AnofVNtP6FEIIIYQQol83/RKRRtrh84vfwLqpHQU8G6txlNApHHl6mqekzHbipD28rtn8Lk6V8xQ7sOikBPgFcDxWP6k1x/cghJiOi0VfAJ5Ep4BUhP/+cizS8QpUB0kIIYQQQoj+FhIkIo0c7qR5ytqewAuxyKMNyVLD/LEuGsWi02wLVvf690nB3yUlv+v2/7y49zIsBe+jwFuB2+lMpxFCzOFeEtbRkzERyWuWla1ljxisA0/H0k4lHgkhhBBCCNHvG3+JSCPj4LkDBxadsx/wYuAxwApMYPECt/6R5hzEbpFA8WPzX8ePSQv+pkwkKvrfeVGp2yRuY+JYDUuduQh4AZ1txLUQhJi9fUmx9LXfAjuE9dagPH3Uu7GdARwL3IXS2IQQQgghhOj/zb9EpJFx8LwA9n2A12Bdk5YBk2QRAbUZPGdMkcgTfyTR/y96jrLube3cz4uK8/aC/30rfEwAq4E3Ah+MHqNICCFmjkc3vhd4GVk3tjJRyNfZGuBBwJ+QgCSEEEIIIcRgCAwSkYb32ua+3jk4eE8D1sfEo5Ssc9Jcnj+O5IkFqxqZcONd1CaD87g2fDTJRKwJLCpqZfhcy72+ZuRsxsV6ZzKJPY3GoyS+BLwEuCM8Z0vOrBAzsgMpJk7/PKzdWPSNbUIareMJ4B3A2zDRSSKSEEIIIYQQg+AASEQaSqcu/np7rObRccBmwWHLi0dzKZLtDmI9+r6F1Ry6CksdOx+4GrgeuDX8bg2wjqxmkT/HMqw203bALsDumAC2N5Yus5LpolI+yqnq9bqz6rWQxrEUnOcAF2PikoQkIXq3N2PAD4FDydLYymiFdf434KHAdUhAEkIIIYQQYnAcAIlIQ0Vcx2hbTBh5Tvh6ChNO4mLZsSNIF0cun55Wj5y/1ZhY9Bfgr8DvsY5Lt5B1dyv6f/mfpSWvowZsANwN2B84DEuD2TL32vK1nKrei3/29LZLgWOAPyMhSYiu9w6yAtkvAU5iejHtOJXW11ILE52OxYppqx6ZEEIIIYQQg+QISEQaCmqRM7Yp1iHpxcBuZN3W4ppHM7noHrVTixzHKeBG4ELgrPBxOSYmxU4m9BZlkJb8Xf69xTWLdgAejQk/+5Kl0cRCWVmtpfzraQfH9vIwdudhQlJTU0uISpuzM1agflM600zjtZ/k1ub3gacCq1AUkhBCCCGEEAOFRKTBxh22NhZN82is7tH+ZFECvRSkLuug5k5hDatfdA3wK+CbWArYLTmHsZb72/mcXHlRyd93HTgIeB7wYGATZpfm5kLSvzBh6g/hudtycoUoXIsJcCpwVFhz9dzvY1wAXo1FEv4ZCUhCCCGEEEIMnjMgEWlgHTh32JrAfsArMRFpOVkETY3exSP/3oUn/9vrgZ9gwtGvMeEojjBIWJquZvFr9Pd7X+ANwEOicagVOL5lY+FC0qXAE7DUPC+2LYTI7Eo7rJFTw/poRPYgjvyLi2mPAW/HCmoryk8IIYQQQohBFCQkIg2kA1cLTthmWNraC8gicKB75FEerw2UBGdwLVYM+zvh45IK57DfxqQOPAo4AbgHWSRRVZSE448dw9qOPxS4jempdEKM5P0i+npLrBvbrmQRgVXrqoYVrn8QcBOKQhJCCCGEEGIwnQKJSANFLXLKHgO8Fbg3Jp7ki9r24gzG4kgd65h2DvCx4CDGNUv6UTwqGp8EE8Q2w4SkZ1Gc1lc0TnEaXh34FnA0KrQtBLm1cyLwUjq7sZWtKY/kOxo4AwlIQgghhBBCDK5TIBFpYJy3WnDGNsVStp6LFZOepLjjWjdi8WgKS1n7EFYk967c8w1aFI6n2ywD/gd4G7CCzoiJMofXP3ua3NsxMWqMTKwTYhTx1M6DgB+E9ZXvxpbH09g+j9UtW5dba0IIIYQQQogBQiLSAFwjMgHpQcB7sBpIU2QRMzNJXWvnHMLzgPcB3wsOXr449qDiBbgT4LHAR4At6Ow0l3d88wXG68DtwNPD+Kg+khhlOwQmXH8fE5JaXeyP25obsWLal5IJvEIIIYQQQogBdbRF/ztubeA1wGmYgDQZfj4TAakdnD6/5r8BngY8IjyvRzR5itugq4vuqKZYXadjgRvIOq5RMHZxupvXWNoIE9l2YnoLcyFGzRYdR6eAVEWKpbp9EOt6qDQ2IYQQQgghBt0xUCRSXzprHn3UBHYETgaOxMQPT8lKc85dlSPnNYEawN+xeiZfx9LWGHLnLq7l9CDgi8BWdEZRpFRHJNWwSKSjws/UWUqMEh49tBPwC2BzOrsjFuF26m+Y6HQbEpGEEEIIIYQYCudA9A/5rmr/DZwNPJ7O4tlFj80TRxSNAf8B3oyllXwOWJ177LCSRmP1c6yW1C1kKYJpl+vgnx8KPIfOQsJCjIJN8gi8NwFbh59XRUHGouzrMQGphgQkIYQQQgghBt9BUCRSX+E1d3YA3gk8ERMs4u5i9OC4eT2jBiYWfQGLPrqSwa91NFviWixPAj6DiWv+u6oaSe3w2KsxEe7y6OdCDPU9IqyDRwDfjuxU1QFEK9ie7wBPIUu/1c1GCCGEEEKIQXcQJCL1BTWyLmkPwdLX9iZLm+q1Do+30/bHnwW8BfgDw1HnaD7GuQ2MY52iTorGK47wKhpXL8j9ZeAZwUluaUzFMN8fwvzeHDgH2D1aB2W4sLoaOBC4CBXTFkIIIYQQYqicarG0TpqnhTSBlwNfBfbBBCWvOxK3nq9y3lwguQoTOh4HnIs6isVjVMMiIz4DfBJrU96LGOTi0uOwaKSW1o8YkXvESzABaYru0ZCe+vY+rB6S0tiEEEIIIYQYIhSJtIRjT9YpbAI4BXgWmaBUzz02pTpKphGcvC9gqXBXRH+rKIDpjnEb2A74JtbxbiqMYTzWRSmCNeCXWMSYC3daRGJYbdR+WETjcqYX0o4LZcd25kJMaL1D9kcIIYQQQojhc6bF0ox7AxOLdgLOwIo2QyYIxY5a/DmuadTGImLGgL8CR2NpWpdHfy8HbjouBl0NvAq4tWSs4jFPIod4P+DpdE/tEWKQ2QD4MLAeWV22/DqK7UyKRfm9GrgdCUhCCCGEEEIMHXKAFxdPT/OooScAPwQeTNZ9LRaNqrofNcPvx4BPA4/GxKgW0yMExPTx8/H5DXACFg3WLnGW89+vwLpObUp5hJgQg0wdeD4mmE5S3JEwtlGexvYlrAtiHUXoCSGEEEIIMXRIRFp8x8ydrjdjdXl2Ias1knfKivDoo3HgRqxl/fOwOkguHsU1lOTIFePRSC3g81jh4HGq60f59WliHfReQrHoJMSg4nP8HliU3hTlhf3TnI35N/AOMkFctkcIIYQQQoghQyLS4o2zp6/dHSue/UYsXcSdtHzkUV5M8ugjMLHj28DDgM+Gn6uA7cxxIekW4G3A2h7G0a9TA3g2sCOKRhLDgYvQK4H3ABtjImm9Yh3EEY9vw8Rs2SIhhBBCCCGGFIlIizPG45jQsz8mID0+/C520KpEiDaZ2OQ1R56KFbCNHyNmRhwt8Vvgc2RiXzdnuwVsARxHJkYJMch4sf8nAQ/HRNUGxSJpPgrpbODUgnUlhBBCCCGEGCanQd3ZFhQXkNZireHfi6WveT2jXqJXXEBaDlwGvBD4CdNrH4m5Xac2lsLzG6yQsP+8DK8BcyXwACy10K+XEIO4BlIsUvIsLMKuqnB8XDR7HRYV+auwJloaTiGEEEIIIYbXcRALN7ZjmID0VOCjzE5AamIC0pmYEHUmnS3oxdxxZ/hfwCd7cIR9/FvA1sBjUW0kMfhroIHV+doZi3jsJqIS5vwXgHNza0kIIYQQQggxhCgSaWFwAWkd8AzgXZjY4NFDvdAKDtkE8HHgLcANmMDRRgLSQlyzNnAvLDVnZfh5vYe/+zXwkHC9lcojBu4+ED7fByswP0ZnE4AiXEi9GjgMuDxaQ0IIIYQQQoghdpzF/FIP47oOeB1wMiYgTfX49ylZ/aMW8FrglWQCUguJFAuBO7+XAV/EojLa0TUpu1Zt4N7BAW9rTYkBwyMaJ7COkSvpXig+rof0ZjIBSXZJCCGEEEKIIUcO7/zSiByy/8OihzahswNbN8dsMvz9lVjR5pOBu+isQSIWzqG+C/gMsCYa86SLA74MeGL0MyEGbd4/AngkWTFtutiqGvALrFFAgiLwhBBCCCGEGAkkIs2fE9bAooQ2BL6MtX+vYzWN6j0+j9c/+hnWwe2bZDWU5KQt3rX8B/ANLK2n2WXcPWrjYeHaqzaSGKS5DrAZ8FZ6q9Xma+EuLEJyXe7nQgghhBBCiCFGItL8OGJjZEWWT8UKYHvdol4EpHb4GANOAY4Fzo+eXw7a4uDjvBr4LJmA1654vP9+J+BQsigNIQZhvteBZwL7YIJQg3IhKbZDHwT+FP5e9kkIIYQQQogRQc7u3PAIpClMRPgK8FCyzl69jG8c6fIqrAbSDSj6aKn5E/ATsggzSq6Fi0hjWPSYrpcYFNuVYJ3YXk6WcluF26OLgJNQiq0QQgghhBAjh0SkudHARKBdMAHp0PA9XRwyP+n3VLc1wPOw0/21KPpoKfFIolXAl6LrGBcbjtubx9fpMKwGllLaRD/jc3MCOB7YMszZoiikJDf/W1jq2+2yU0IIIYQQQoweEpFm74S5gLQD8AVgfzIBqZtz5R3YxoCbsfpJn6Oz/pFYOjwV8WfAXynviueOtUdkbAkcmHO+hehXG/ZA4MmYiF0veUwazXWAnwJnhHuHopCEEEIIIYQYMSQizc75cgFpZywC6QF0prDFBWqT3IcLSBNYa+ynA6eRCRISkPrjGteAm8K1GYsc5jIhybvyHY3qIon+nttgReDfGeZ2VUHtJJrPt2Apty3ZKSGEEEIIIUYTObozx2sg7Qt8DTiALALJx9NrhyS572MB6TdYAe0fM/20Xywtfq2awOnAf5he/6XoWrWBQ7BuVymKRhL9SR14DrAfFoU01mUdeBrb+4GLg52TrRJCCCGEEGIEkYjUOwkm/kwB98S6d90nfA/FkUfQKRBNAsuA72Adkc6NHqfUkP7kMuA8OqORyuZHCmwDHB4eq/Ul+s2GAewFvBoTSRu535GzYz7n/wZ8HAlIQgghhBBCjDRycntnDGuBvSfwGSwSaapgHIscLI9AWgZ8HngB8A+UvtbP+HVZhdWA8TpJ3TrmNbCUtiLHXIilwufiSuD1WLRciyz9tmj+xxF5JwK3oo6RQgghhBBCjDQSkXpjAosi2hv4NHBfsiLY9RJnLcYFpA9i7bSvRSf6g+J4p8DPgRsxgais81pc8+oIYI/ISRdiqeexf34UcGSwZ/WKuezUsdTbb2guCyGEEEIIIeQUVDteCTCORSDdG/gYVkS7SXnx5DT3sQ4TkE4B3owVp83X1xH9iYt8VwPnUN6lLaYNbAQ8FomEon9sGcDdgDdgUZVVxd9TMrF0NfA6THRSFJIQQgghhBAjjkSkasaC87QP8GGsJbZ3YatXOGwekbIOWA58AngbcBtKYRtEB3wtcCZZ17bY2c4/1n92GOWRHkIspo1PsSi6Z2HRlOvIaiFV0Qa+CPwuPF52SwghhBBCCDkYogTvwrYr8CHgQCwCqVvB5LgL23Is/S2OQJIjNnikwO+B68K1b+euY1rw+D2BzTHRUUKSWApie7MX8Lxgl2pd5qTbuOuBE6KfCSGEEEIIIUYciUjFjAdna3usjtGhZGlM9S5/G3dh+wLwJuAGVANpUIlT2v6GiYutEmfdU4TawJZY7SyQiCQWnzhqbhnwCrJi2t2iijzd9mTgGhSFJIQQQgghhAhIRJruPI1hAtKOWBraw7EIpF6KJLfJaiB9Eas/ci2qgTQMrAZ+VXEtXSjyejJjwH653wmxmLYsDZ8PBZ4ErMFE8LRiTvrcPh/4ZHh8PvJOCCGEEEIIMaJIROrECydvixXRdgHJI5CqxABPYVsBfA54LfBvFIE0LA55ExORJsm6tHX7m/trjYklnLMpllL5VkzUjKOT0hIbloQ5/i5gVfi5BHAhhBBCCCEEyMGdNhYJsBIrov0weq+B5BFIyzHx6dVYBFJNDthQ8Tcsrc2jM5IChzz+2U7AepoDYglsmUfDPR3YH7grfF9lx8BE9J8Ap5NFLQkhhBBCCCHE/3c2hI1DPXz+ANaePR+BlFQ4X5NYBNL7gNcD/5EDNlT4dbwVuLRg3SQFX6dYXaSdtdbEEs3XnbGIyHVUC0j+NwlwB9ZJshl+LgFUCCGEEEII8f+RY2uOkxfSfivwNLIaIN26GEGWwvYh4O3AbRR38BKDzzrgXLK6SGmFA9/CItP21bCJJbDpy4HjgU2DjRormavxxxTweeAP9JayKYQQQgghhBhRh2OUGQfWAq8BXhicrV4FpLXBWfscdnp/G1kNJAlIw4XXRfoTWWRa2fzwdLe4uLYQizFHPaLoMKyY9l3ABJ2CUBJ9TqJ7wT+Ak8iiKFNUFF4IIYQQQggRMeoi0gQWXXIs8CqsHtJU5FxViUFrsQik04E3AzehCKRR4O9Yyk9cMD1/veOf70b3jlhCzCebAe+mMxW3qhtbEuzZe4Ab6KzlJlsmhBBCCCGE+P+Msog0hglIB2FpaJ72EXdhK3O+1mEC0jlYzZGrUA2kUeEG4Mowf9rRPElz86URfrYrsJXmhlgkWz4O/DewD7AmfE80T8nNWbDUy+8B3wjzuqX5KoQQQgghhKhyPEaNMUww2hurZbQTlqrUSwqbd2E7D3g5FpmiCKThx6/tWuAv4Zq3ot8lBY9vY+LkHgVOvBDzRVzMfR8sqnItJmR2awqQYMLoO7AGAW1UC0kIIYQQQghRwqiJSAlZwdjtgY8B9ybrRNSNSSwF7mLgxVh9HNVAGq350wQuzDnvsRNP5Lh7XaT7odRRsbB2PAU2xMSgDcL3jdx8zM/VWpjPHwP+ioppCyGEEEIIIXpwPkbt/Xo3tg8BD8QikmJHq0wM8g5HN2MC0rnR+ElAGh2aweFu0VkXKe+gx2lt90Aiklg4m9YOn48EHgqsJuvGVhWFBCaIfxBLx1UamxBCCCGEEKKrAzIKuEDUCI7Se4HHkqUjFZ3U54WDGnAr8D/AT8kEKZ3cjx5XYPVmahXzLV5fu5GlFgkxn3YNTPjZEXhDsGl1uhfTrmOpua8FVlEtoAshhBBCCCFEh5M7Cs7WeHCaXg88i6xmTb3E2fIUtSZZnZBXA9+OHtPSFBop3Mm+HriW3mphpcC2WKpRGwlJYv5smkfCLQdeAeyCpdx2EyyTYLu+A/yYTFwXQgghhBBCiEpGRUTyU/djgZcBy8hO7KscrTQ8bhnWwe1L0bgpAml0WQP8K3Lik4o51AY2xoq3p0hEEvNDHDl5OHAcJiCNd5ljXgvpNuD4aI4qCkkIIYQQQgjRlVEQkfyU/f7ACcAmWH2jeoWT5Z8nsVP+E4EPhL+ryeEaeVpYce00N2fKHjuGpbQJMV+4+LM58BpM6O5FpPRi2h8ELkfFtIUQQgghhBAzoDYC768GrATeB9ydrL5RlXOWYpFLK4BPAO8B7sKEJ3Vik/PeAi6luu6Mzz+vxXXP6Hsh5joH22FePR5rELCGrBtblV1LgL9horjS2IQQQgghhBAzojEC728S+AhwYHCYqhx/F4cmMQHpW1jL7Fvorf6NGA3amIg0VeGsEzntCVb4WMWLxVyJi2nvCryKrFMgXWxbDevc9kbgThSFJIQQQgghhJghwxyJNI6JQS8EnhYcrV4cpilgAvg91u3oalQ3REznCqyrVa3E0ffCx164fUcs5UjFtcVc8LmzPNi1nYC1dD8Q8EYCPwO+h6VYKgpJCCGEEEIIMSOGUUTy9KFJ4DCseKynbdQih6rIyfLH3IrVGfkbih4R0+cJwM10CoxVj02x2jUbavjEPMy/FNgDeA6WdjvWw9+4XXsjWbdJ2TUhhBBCCCHEjBg2EckjQLyt+snAlsFhqvXgmLWxyJHXAD/X9BAVrAP+WTGv4u5ZLUxA2jb3OyFmY69XAs/GhMkWWRRSUmLbvJj254C/oFpIQgghhBBCiDk6JcNEHROD3gfcG4tIKiponO+sNYWlG50AfCFyynRaL4poA5fl5kdVPZoJrLC7ELPBbVEK3Bf4L7oX047t22XAu1EdJCGEEEIIIcQcGDYRqYGJQa8Dnki5gJR3+CexGiNfBN4fnkMCkqhaN15cOz+/yr6uA7to6MQs8bm0EfAKYP1gn+oFc83x36/BBKSbw88lIgkhhBBCCCFm7QwPCy4gPSY4We0K5yoWiKYwAekPwFuB28K4SEASZXhEyBVYmlCZw5+PUtoJiZNi5vicSYDDgUdiXdYm6EzhLaIN/Ab4GkpjE0IIIYQQQsyRYRGRPIVtZ+AkYJPgLNUrHHyCAFAHrgdeSlbjRk6+6MWpvx7rjBWvozSaP3GXNrBiyJpfYjakwNZYo4A61RFw/vga1kHw3VgNLzT3hBBCCCGEEHOhNkTvYxw4BdgdS0+rR048BU5+m0xoei3w68jBl6Mlujn0ADcBt/QwZ3wObgusKHH6haiaO+PAk4H7YMLlWMXc9KilJnAa8LPweEUhCSGEEEIIIebEMIhIY1hK2luAR4Wv6xSf0seikqexvQP4Ss4BE6IX7gRupHuKWlzPZmMNm+iROC1ydyxasomlpVV1BfQopGuxRgFgApJsmxBCCCGEEGJODLqI5HWQHgI8PzhK3VI80vA3K4CvkhXSVpqRmKmDvw64miyyrWr+tLAaNluWzE0hiuYYmNh9LLBdmHN1smij/FyKi2mfAvwLdWQTQgghhBBCzBODLCJ5HaQtgXcB64XvEzojjuLPaXDmx4E/AW8gK6QtJ0vM1MFvA5cXOPLknHqnAWyvoRM9zi+fP3sCz8QEpLGSx+Wj4f4IfBKlsQkhhBBCCCHmkUEVkbxYcQK8HasTMsX0YrOxIx9/rAJejp3Sq1uWmCkeBeIiUjv6edXf1IAdUBSS6M3GpcBK4DhMLPdUNirmUA2r1fWmYOdAArkQQgghhBBinmgM8OueAp4DPJVMQOrmkLWAZcBrgHN6cPyFqKINXEVxWlHR3EqAHTXvRBfcXqXAfYGnYVFI4xV/4yJlE/gB8PPw+CkNpxBCCCGEEGK+GMRIpDomBt0DeAVZekdCdVTRFCYgfQ1L8xBiPrgW6wbYLaLNnfy7achEF1yM3BB4IVaQvRlsHxVzLcG6Bb6bTiFKCCGEEEIIIeaFQRORXCgaA44HdsYEpVqBAxbTwqKXLsXqIK1mODrTiaXnljCf8pQ579uGuZiitDZRbON8bjwIeCxwB9OjkPLFtBNMzDwV+HuwkU0NpxBCCCGEEGI+GSQhxesgNYFnA0eSdWNLChx3P4VvR497NXAZqoMk5o7PnzuBW+ke9eHd/zbFurQJUTW3tgVei4lBsY2LbVuas49XYFFIHq0pGyeEEEIIIYSYVwZNREqBvYBXYSfzNaZHIaXR1wkmOi0D3gecnnPChJjLXEyAtcDNZIW204q/AdgY2EBDKCrmyDKsDtL9gbuA5ZHdyj++Hc3DzwDXk3WuFEIIIYQQQoh5ZVBEpLgb29uwDldNpp/Qk3O2mljUx3nAyUg4EvNPC+uGVRQdkp+TaRAEtsyJBkLE0ZR7Ai/BhKEG06OQ8n+XABcC/4dFLikKSQghhBBCCLEgDIqIVMcEof8CHo3V/miUOOruVHlUyCoscukGOe1iARz/NlkkUtJljqVhLm+XEw6EcDYAXowJjVNYxGVZ/ax2sOG3Ae/C0irBRCQhhBBCCCGEmHcaA/Aaa8FZ2h0rih23Uy+qbRRHIS3DCnD/AtVBEvOPz8VbepxbLiJtiwQkMX0eATwEOAZLY5so+H1s4zxd9/vAGcGeS0ASQgghhBBCLBj9HokUR3acCOwUnKQ6nWJSnhYmIH0X+Lgus1hAWlgkUrdua3HL9a00bCJHCtwNK6a9LPysTrE46Q0DasDVWBSSi0eqhSSEEEIIIYRYMGoD8PpawLOwVtfrKI+eSiOnPsEKzL4JO9FXFJJYKFpYJBL0Fl2UYCKSIpFEPGfGgMcA98NScLtFIdWBNcCXgYvIaiEJIYQQQgghxILRzyKSCz/bYmlscSHtotoz/vhWcKjeBfwFCUhiYWljtWi61UOK2QKJSCIjxaIsXxTsXI3utbVqwD+BD5FFLMnOCTG8eIORWg82QgghhBBiwaj1+WtrA28l68ZWj5yoovShFnaC/wPg87q8YpEEgF5qIsVzdePob4Xs73LgOGA3rGnAeJf5VseilT6GNQyoBfsohBguEiz6eiy3/3H7McbgNEgRQgghxJDQr4W165gg9EjgaVir6zrVJ2/t8PvbgbeHz4pCEovBrWH+1XtwCMA6cHnHQc3R0cXF8P2B52LpukV2Lp4jHo3wJ+ALKI1NiGHFI46aBfbAa595+n5ddkAIIYQQi0U/ikh+qrYeFoVU6+Kgx2lsy7AC3OehUG+xsM5/zG2Y0NmI5mTZXAVYPzj/UxrKkXYQ28BmwCuBTbH6bcsq/qYd5s3NwClYNFIDFdMWYtjw+0Mb2BI4FLgXVk/PheObgLOxyOtWZFOEEEIIIRaUfhOR3MluAc/GisyuIUvvSEoc+jRsrH4DfJisZohO5sRicGf4WL9iTsfpl+thaZd3IbFzFEki+/sYLOIytnNFjwUT0ieBM8LHGEpjE2KYqAW7MAlsBBxDVnC/qJbeE4EzgXcDV+TuN0IIIYQQC0K/prNtg53OF6WxFdVCapPVT7oh/I1O5MRC4xv1NVj65DYFzr/P1zglaUX4uAWls40ino6yB/AKMiG8VvC4NLJxY8CVwWFskRXUFkIMPvWwJ1uHRR29EjgSO3RIMWGpHd1TasDdgf8Bdg2fL0MHE0IIIYRYYPqtIKM7Vy8HtoscpSpa2An+V4CfhfekTkViMWliKUb5gu9FczDFopDW17CNtM1dARwL7IWJkBMl88WFpDomqn8D+AeKQhJimGiENb4OeBzwcawe5ApgdVj7SVj342QFtddiEa2HY7UgN6NYkBZCCCGEmHeHph9wZ2lP4FnBsRoreZzjxbRvAE6KnKo2Oo0Ti7eGUqw+RVFUUdE8rAMbauhGljawN5ayGxfTTrrMs0uAjwaHU6m6QgwHHoE0iXVpfD/wAEwgmiQTjmrRPcUjkcbD364GnoSlvjXQIZoQQgghFtgB7geS6PPxkYNd67IZaocN03uAv+c2WUIs9Jz1qCMvcurzLy2Zhx5plwCbaAhH0llMsSi0Z2JFcpvBSWzn5kkS2bg6VkT7E8A14ecSkYQY/HuIC0hrscjEdwE7YodoLhLV6EyLjvF6kL5feg6WVq1oJCGEEEIsGP20yUiBhwNHkZ2+VZ3Ot8JjfgF8Nud0xY68EAtNG0tn63WeJ1g3LjFaeLrj/sCTyaItqxoG+NfnAl8i68wkhBhcfM2PYdGITwBOwIRltwte2zHtsqdxIWltsC37aA8khBBCiIWkH0Qk30xtCLwRO5XrltrhG6S7gDdgLda9va0KFYvFEgR8/raBW3uct/43m6KT4lHCHcJNgedhnZfimm/x3EmjeVXHotxOwToAyjkUYjgYx4SfRwInYkWyJ6M9EAWfq/ZyrfC39yersaZ7jBBCCCHmnX7ZYKRYK9v7h01UvWTj5KfzHoV0CvBLJByJpefWHuZ4zCYo7XKUcGHoMKxuiRfTLnMQvZh2Czgb+AEqpi3EsOBd2O6J1XPcOXxfy+3LYnG56n4RP+4+KF1aCCGEEAvIUotIvunZGHgJMBVeU9VmyU/n/wi8j840NolJYrGFgTTMvdsKNvNVbBY9hxh+O9sGtsaikMYjO0aJg9gOf3cd8F6UpivEMNmDFItKfC/WTGQq2IN88ex8t88WJiSnufsQZDXXdiOrK6mDCiGEEEIsyGamHxzxY8JGytM74g1U3mFPw4breKwOjYQj0Q/cOcPHqybSaOBOXAN4FNaK+y6qo5DcNq8Dvgn8Pvy9opCEGPw9l6/lNwAPCV8nFDcGiQWkNiZAT0Q/i/dH3uRhS2CFhloIIYQQC7mhWWrnakPg+WEj5QJSmSjUxlI6vgX8mOnd2yQmicXG59xdBT9LK+b9Bhq6kcBrG+2CRVt6hFGV7fUopX9hKbveslv2TYjBpo6l7B8FPJescHZVZ1l/zDjwH+BGMtEozf1NCiwnE5qEEEIIIeadpRaRvCPbXpHjlC8uS86BuhN4d8HPhViqeQywmiylshfWQ6kGo2Jfl2Hd2PYKDuR4yeM92qCG1Uz6KnAlWdFcIcTg4ulmWwJvBlbSWVy/zCZ4DcgfAf8LvB64gemHaJAdtI1Ffy+EEEIIMa80lvB/p2ET9b8Uh2XH3a/iUO4vAOejNDbRX6zBoukauc172RxdGZwApSgNN21gX+A5mIDUreabO5sXA58MzmBLtk6IgaeGpeK/Ftg7rOtawb4oPjxrYlFF3wVeDfw92IenAtvl/sajHkEHFEIIIYRY4E3NUv3fFHgQcCBZQe0yPNz7Niy9Qxsk0S+4c78uiAR0cfh97q7H0oq4YmGpB4dufeC/gW2DQzjWZS7VsWjLTwHXk9U5EUIMLo2wzzkEOI7sYKxqLzOJCUjnkQlIG5AV3E9z+yal9gshhBBiUVgKESl2ol8UNldFbWzzBSXrWC2kv2qTJPqQqfDRKyu6CApicIlt2BHAk4C14Xp3s1s14HfAV7DIS0WqCTH4+6wES2t9M1YHsl2x//IIpBrWPOQ1mIC0PDzPFHAHWdRRke1p5b4XQgghhJjXzc1S/M828FAsEmmS4poAcTpQDas581FdMtGnTGLRSL0SFz/VRn/47GoLiz56BZa62KS69kkLE9RvAD4YnERKHEUhxODgUUhPAQ6iPOUsjdZ8ExORTwJ+QRbZOBXZi3zKtHd4m+mBhhBCCCHEjJ2dxcRz9jcCXkiWzhOf3KcFG6sG1ur6L7lNkxBLjc/FSbIObb3Mz3HsZFoMF27DxoEnAA8M82IZ0zspETmNLjz9FPhe+Hs5gkIMNi7+bA68NOxlWpTXdEzDul+O1UH6ONlBWjt3/6gV2JEEO3DrJbVaCCGEEGJWLIWIlGIpHgdjKR6Nisf6puhm4GRm1v1KiMVkCljV4xrwDjoSkYYPv773AJ4f5kVCdRSSO5tXAx+O7KQcQCEGf4/VBF4QbELRHsbXutc/a2BdGd8E3E4mMHtqP1gUa41OYdrF6NvJomK1XxJCCCHEgmxwFpsNgWcHpynJOV9FhSEbwOnARdFGSYh+wefpFBZx0uumvYHVRdJGf/js6QosdWV3suK4Rc6j2zxPQTkT+C1Z+osQYnCpYwLSPmHPU4vsRJK7f/jepoUdMLwXuIAsAskf57WOJips0C3MLLVaCCGEEGJWTs9i4Jum+wKHBSepwXQhKc+dWKtrncqLfmfNDOZpDauVI4YHj0K6L/D04MjV6a3z5L+xmm91DaMQQ7W/ejmwBSYA1UrsRoIJTsuxbmynMf3ALI5iXT9nQ2JuwKK80b5JCCGEEAu5yVks6sG5Wh5tkIqKQxJ+3wC+D/wZRWuI/qeXmkhxxN0KDdnQ4LVP1g82bhtMKB8rcQbdIaxhYtO3gPPJ0l+EEINtD5pYIe1HF+xx8l97pOIa4N3AjUyvg+SP25hMRIrT2fw5ryMTkYQQQggh5p3FEpF8o7QT8DiyE/ok51SR2xjdiXUqmqK8EKUQ/UBKls7Wa8rlRG7zLwaT2Ik7BHhisHHjBbYtni8ehXQx8BEywUnzQYjBtgfeKe3lWCORdoUd8FpIE1gE0llkxbfj+4PvgTajMxLJH+P3nf8gEUkIIYQQC8hip7M9FjtFi7uTJCWboTrwS+AP4XvVQhL9TpzOViYExM7EuIZsaOxoC9gS+O/IxtUp78DkNm4V8CngivC7loZTiIHGo5AeDBxOJhbXovUf73uaZAWxP0F2GNHK2Qxnq2BjiPZF8fNdR1YTSYK0EEIIIRbE+VksVmJRSL5hKhKPiDZEbeDTZHUEtBkS/UyKtVaeidi5jPJIFTEYxBGSRwCPxMTEfBRSUaQlwK+AL2JRSBKQhBh8e0BY/y/DUpbT3J4nXwfSi2l7Smtack/wn22DRSLlI5Qa4f5zNZ2RTEIIIYQQ88piiEhxQe17YSJSneJcfj+hrwGXY2Hd8e+F6GfH4a7cz+N5Hbdsb0eOhjb6g29D28GxOy44ci26F9OuA9djXZjuZGZpkEKI/qQR9jgPAg6suB/4faMV/mYVdmhWZQvcpmyNHUD4c8TPcxdWTwndW4QQQgixkA7QYlAHjgbWIxOJKNlg+ebnS9GGSiKSGARWM10wSiuEhDEN2UDjtqkGPBSLRFobOXhl170GTAKnAz/FxMQpDacQA7+fSsN6fh7WQCSt2O+kZFFI38GikNyuULFH2i78jzg12tNjbwBu6fI8QgghhBBz3vQsNF4I8qHBUfKNVtLFwfoiEpDE4JBidSjaBZv+MiQiDTYeMbAj8JzImatKv/Xf/xNrGtCgU3QUQgzufqqJ1UE6hOkHY0mJLViLRSFVNWbw5x4DdibrBlmL7EcS7MotM7gHCSGEEELMatOz0E5WAuwfNj7N4DRRsMmJW17/HktnUy0kMShiQoKJn71s3t1JaGjoBt52NoBHYa28vSMbFIvkbt/WYZEHf4ucQyHEYN8DwMSd5wMb0Bl1nebuDZ6CNg78GPgL5VFL8f5oc2B7yg/hLgJu6+EeJIQQQggxZ0doIWkAR9IpCBUV1Y6jkz5B93QgIfqNqRnOV4lIg00b2AV4BllR7F5qIV2MdWQbC88hGyfE4O+lmtiB2QPpFISSgr2Mp6I1w37nDqrrovn+aUeyzmz+nP5cCXAhllatVDYhhBBCLOjGZyFJgS2w8O6p4EDlyef0Xwt8H6WyicEiZeZ1bSQiDa7dTLHaR08B7kMWhVSVxlYPDt5pwL9QFJIQw0BC1n3teVjntFjYSQu+bgITwJnAb6LHpxX/A2BvLMopPnjzOkx3AJdFP1ehfiGEEEIsmDO00JurA7HORVNMb3Obb3mbAN8FbkWpbGLwmGJmJ8ASkQbTYSTYpv2AZ2FpjEmXa++RCRcDX8CikCQgCTEc+6g2sBfwsJydKKIVfr8WOBm4ne4Ckv9uX2AFnalyLlBfhB3Cob2TEEIIIRZ687OQzlYDeERwmOLTuiIHq461uf1StGnSRkgMEs0uczb/u7qGbGAdxvUxAWk7TESaqHAe3clbA5wB/Ds8T0vDKcRQ2IRWsAcbkQk8tQKb4BFCE8A3gHPpnrrvz78RcM+wn2rlni8F/gzcVGGHhBBCCCHmbfOzUKTAJliXkjiVLQ7Bjr8G+BPwBxSKLQaTmYoCdW32Bw63VQ8GjsIEpPEebe2FwOcwcV0CkhDDsYdqYx1oj6yw6XHafg0Te95Pb/WL/H/cB7hb7jn9+RJMkLoDlQIQQgghxCJsgBYC3xTdC9ghOEy1gsf4Zsdrg3wdqy0ix1oMorDQojhNs4wxDd1AOoxbY1EH62MCeaPEaYvt2xqsFtK/g6MpEUmIwcfX8pOBbXN7nZTpaa7eke1TwF9z+6Cq/wFWGmDT3PO2wn3kTuDvPd53hBBCCCHm7BQtlFPdwKKQGj08NsHqIP0AnaKJwcS75DCD+at0tsHBnbYa8Ejg4XQvpp1GdvZ8LFW3Qfe0RyHEYNiEFEtNeyqdUUhVafursYhEb8TQ7rJHc2FqP2A5WS21NPyuDvyRrB7STO5BQgghhBAzZiHT2caxVrdtOushlZ2SXQJcow2QGGDSAgcj73TESEQaLFvZAnbCopA8erJRYdc8Cmk1Vv/kWlQLSYhhsglNLEJo72i9lwlJTSxq6EfA1T3+j3r4u+2AXXP3mfj+ch5wsy6JEEIIIRZrE7RQbAbsQnEqW5Gz9VOy7lYSkcQgktK9SxeRg6HubINlJxvAo4LT6MW0y9LY4q//AHwR1UISYpjwdf5f2KFZm+5RiSnwGSy9dSa2Zz9gC7Jakt691g8izgvPqf2TEEIIIRbNOZrvjVWCFYHcGDtFq1HdvnY1cJYuhxhw2hViQhGKRBocZ7EF7AY8gyydpNbFaaxjhW6/APwHRSEJMUx7pzZW6PqIaC9VVvvRaxedjwk+HqGd9vB/Uky4Xp/Ounvt8JzXAP9YwD2dEEIIIcS0Dcp8k4aNzcFY/j5dHK1a2AT9vctjheh3PBJpKdefmH8bmWKRBo8H7o1FTI5FTmKeWEz8NXAqikISYpioh3V+NLAlmbhTdE/wjzrwFeC2Hu8T9WBrlgP3I4t2cvHJo7x/B1yX+59CCCGEEAvqIC0EE8AB0cYpqXC6U+Aista0QgwiacHmvdtmXuls/Y+f+N8TS1vxlNsq29kOdu8W4NPAXUhEEmKYbEIKrACeRFYHqZ6z+WlkP2rBDvwksiHd8CL8+2H1kNq5/+/8Fri9x3uOEEIIIcScWSgRaStgj7ABSrpsxlrAOfQe3i1EvzLTuat0tv63j20sEuAYLJ3Ni+NWRVe6HfsZcFp4/KSGU4ihIAl24HBgLzKRKF/wOo4YGgO+i6WdJT3eL/xxh2OlAVrRz12obmI111RPUgghhBCL6iTN9+YqwVI+NiQThuINUexs1bA22eeWPEaIQSLvPCQVjsFCrD8x//YsBQ4CjsWEoG5tvNtYBMG/gY+Ea+ypL0KI4bALNeBpZMX18zYhjkJKMJHnc/Re/Dquo3QAsIxOgbqJpbddAFyes1dCCCGEEAvKfDuxXg9pf7JT/LyDnf/+RuAybYDEgDsV/rnXeZwiEamf8fSzDbA0tm2CI9joYtO87fe3gbODPVyn4RRiKHBBeHfgUKYfFsQ2oR1sSAP4M/CnaE+U9vB/poC9sQjIdvS/WmQ1mH6IFe0XQgghhFg05tOJTaLNz16RQ9XNqb4Ey+evIRFJDA9V874qkkX0Fw8DnhAcuvHcNcx/eA24vwOfIiu+LbsmxHDZ9aOBzcnSyvL2PB9x+nWyukXdnj8hE6sfEv6Pi0a1yM6AFe7vNbpJCCGEEGJemE8RyTcw48D2ZCdnVSd1Tex0riVnSwzReupVHJKI1J94rZGtgOOAlVgqWyPnSMZ4XZS1WAemv4bvVQtJiOHAo4CWA48psOHxXiclE5huAn4UbEEvYo9HcY8Bh2EFvNvRc3q3yCuwGksgEUkIIYQQS+D0zicbkZ2c1Uo2Yr7ZmgQulDMthsjJKDuNLnu86L9r6Lbx8cAjgdVY7ZMiZ9G/98jL3wKfDQ5gS46dEEO1X0oxYWc3OiOC8sWyXXBqYAW1Ly/Y/5TdO2pY5OOewD2i5/T/73XXvglcr8sihBBCiKXYFM2387U5dnJfVlg4drjWABfnNl9CDLoAsVCPFwtPPTh/ewDPpLP+SL59t392Z/EW4NPBsfPaSEKI4bHtCfAksuigose50OOFtU9lespZVaqzi0UPBbaI7Ig/n0cqnQXchaKQhBBCCLHILEQk0mbBoWpT3JEt3oz9B7hSzrQYEidjtutJDkD/2ENPI3k8sB+Wnrasy3Xy6342Fh3gRXGFEMNj39tYgf1Dc/Y+KfjsndUuxIpqx53Vip47zf2fMeDBWOpcvG9qY6lsfwf+WfD3QgghhBCL4jTNFx5dtHH0ff4j//NLgTvlSIshcjQ0jwffUdwbOIrOCIC0xOa1MNHoeqyF9yRZBychxPDslVLgCGDraH0XHZTFf/N54Nbwfbti7xSnsjWDDdqTLKqpFu2b6lj3R6WyCSGEEGLJNkbz7YRt3OV502hjdAnVJ3RCDJoIMRNSFIXXb7ZwHHgscG9MEBqvuNYebdkCzsRqn3hRbiHE8OC2+tFkXRfLbLcLy9cBZwR7kPTw/C4QpVgttk3JBCS3Nw0sOvJMlMomhBBCiCV2nObTid4k2hQVbZT88xTwL10CMURIEBpsW9jCxKNjguOXT7/N27A0OHVXAp8KDqA7e0KI4bENbWA74H5Mb6BQtM9pYB3ZrpnBvaMR7M5y4CHhc1yPzVPkfoO6sgkhhBBiiTdH80kdOz2r9fC4SeDanGMmxLCsJwlKg4MX054Anoh1RFpHZ0e2PB4h4FFIvwrXXFFInWsg0VoQQ2DXU+BgYCuyCMRuQtL3scOyKqEniX7vItIRwF5kHW49OslF7e+Spchp7ySEEEKIJXV65+v5Nqe4C0n8uYaJSMrpF8O2nmbiMMsB6A/cXh2EdV6ayjmJRU6gp55citVCqqOoAB+rWsG9JYnWh0QlMYjz+qFYemvVGm8HW3AtcB5ZJFEv9w7/26dgZQFa0f/yKKRrsAL+k7I3QgghhFhKp3e+n2+z3HMXtcauYXn9N+oSiCF0NnpFDsDS41FIy4GjgbthUUjjuesZf/YopCnge8FZ9KikUZ73cXvzNtMbK7Tp7EIlxCDM6xawJXBgD/bb6xb9HOs+W2Xn471RAxOGdgceQCa4xgW1x4Fv0dmVTQghhBBi0WkswIZrox6c4xRYDdyGTtPEcDkcVY6C6E9S4HDg8Vg6SZVddIFkHLiALAopHeHr7FEUYGLcNthhwoZhLKeAO4CbgmN9R8HfCdGPeKH8B4Z5XRRZlBbY+9MxMbqb/c9H5j0eE6w8CslFay8B8F2so63uK0IIIYRYMhZCRFpR4VDHp9B3YUKSEMMkRizG34j5cxBbwHpYLaQtgVWYEFJ0ndxxc4fue8BFmKA0OaJj6ELQCuC+wMOAhwM7AxuE8WpiwtE1wC+xgsO/QYcIor+Ja3o9DlhGp4iU0Fl837uy3QT8hemF+fNiU94ObQw8BliJCa+eFtoMNuZPWEFtf00SYIUQQgixJCyEiNTo4hT47+4IjldNToQYMsejVzTv+4PDsdbdzZz9Koo4aGO1Sf4AfDE4gKPqzLmAdHfgf4D/xSJRwdKV15KJbhtg0Un7hsd+AXgf8DdNP9HHtryJpbgeXGG/47pFDeBcrN5jUmHrY4HJU2MPB3Zjevq/lwD4OnCd7htCCCGE6AcnYCE2XkmFE+af18qZFkPodMzksTpJXjr89H8DrJj2ZsEmjRXYsfh6NbA0le9gRbW9o9IozvU2sAcmCL0Wi0ZaBawh6zY1RnZQsDb8vgk8BzgVuNcs1o4Qi7U/SrGC2luTdUurIgXOCGsgLiSflNwrPEKphkVDbkAW7eR11hrh+c4mK6gthBBCCLGkm6SlcqSn5DyIIRQmytZE0TxvaciWDL8eD8eikLz7URwhUBQRUAd+DXyFTIgaxbFLsRoxn8eiNFZhotJE9OHtyethbCewVMExLBL1nsAnwvPoIEH0G77eH0FW96wMr1t0Q7APXtOoTXkam98zJoE9scLddTpTZz3y8fvA5bnXJoQQQgixJCyEiNSscNiEGHbnuqoWWB6JSEuDF8vdFItC2hA76R+jPIrSnblVwDeBq8L3zREdwwZwArA/Vuh3Aqvb4s5vSnkkag2LWroTuD/wPOY/tVqIue6N2sCOYY7G+6WyA4EGVrfoqoL7Qkpxp0c/eDga2Dz8z7jToUdDnQ7cossihBBCiH7ZKM0nKZbqUeU4L9T/FqIfxIkiypxpiUiLTyz0PRKLMpikMwop7/TFNuuXwLfJhKhRHL8UeBDwFKw5wrJoXiczeJ4JTLx7NrBLhYMuxFKQAocBW5BFTlftbVLgB2FOx+nKacnfes0lL6i9nM7IJReuL8HqLLVRIXohhBBC9AHzLeS0sTSFsrpI8c8nNPxiyKgXOMpVSERammvUBLbFRJDlmIjUyDl5sf3yVLf/AF/GiuaOqoiUYhFHLw1j4B2kZir+JNH9Z2vgCNRkQfQHSTQ/H5XbKxVFm3oU0jXAOUzv4FZ2T/B6ascAu9IZqef7qQSrOXa1LosQQggh+oWFiES6gfJTuHgjtSL6vU6fxbA4HzNdL2Lxr08NOAqLQpoiE7TLHET/+ZlYQe1RrYXk7I3Vb3HnebZzP476OgwT9IToB1pYV7b79WCrveD+T8nqFqUFf5fm9l5tTJB9KrAeJih5Kqh3irwZ+BFZdJPuGUIIIYRYcuZbRGph9QCSAsct76BtQCYkCTEs66nMacivBTkDS3N9msDuWBRSK3zUmd6OO3YCx7Doo+8AdwXnbhQ767kNPwxYn/IaYDN5Pl8ze5OlxQnRD/uig4EtyWoTlUXK+aHZD7F0/qraSU4DE7AfAuxFJqr637qI9B06C2oLIYQQQvTNZmm+aAFX0j26qI2dvG2JIpHE4JN3AOjBiWBEhYiltnVjwJOBBwRHzWshpRXXNQV+gtU7qQXnLx3hcdyH+RFC49ov64dr0cu6EWIh8U5rDyOLGCqqk5aSReP9G6tb1Ip+10s3t+Owwv6t3OO9a9vXgNt0SYQQQgjRj47VfOC1Q64MG6Ral8dtBNwdRWSI4aHeo9NclOogFt7WtTDx6JjI2fN6PkW127yw7TXAqcBaMtFp1PAxqQPb0CmaJrN8rnjc09zXQizlnmj7YCsosA9pzqbUgbOxaMVe5m8dE6LvAxxEZ5otmLg9gQnXf45eg9aFEEIIIfpqwzRfpNiJ3F05h7qoXfZyYKdZOiFC9CN1up9AU+CMiIW3cy2s/shRWDrbFNVt5eMopDNRFFI8XycoT+uZzXMmwE1Y5IUQS4mv+QOwmkhNpkchFYmd3wzztxexx//+6cCmdBboj2tJfgm4RZdECCGEEP3oXM03N2JdjOL6Afm2tn6ifY85OB9C9BvdIpGSEqdcLLyd8+LNT8AEpRrVHZe8WO6VwUF0m6VrZnVf8g51rzY8KVk3/8CKBwuxVLgAVMe6BTYq7EMcqXgzcD69peZ7V8e7A4/EhO2i5/wXlh7XRl0LhRBCCNGHztV84ZucO4FLyWoJpBX/e28Upi2Gh8YMH9+eoQMuZmfj3DF7NJamMkVn/Z00dx3ytZDODN83NZw0gb+FMW2XOOKzuW/8DBOnhFhK2sBmWCRSu4fH1oFfY5F09LCXcUHov4DtyNJq3d64iPUN4Loen1MIIYQQYtEdrPlmCriY7FStqNaIb5juCWxR8DghBpF6j49LIodcLLyNa2Mt6R9JdrJf1EGSyG41sGiAr4afeUe2UU5lcwf47DB3q7pVlX3EeFHiKzARqaX7gOiD/dD+wA4Ud27Mr4mErCtbL/eHKWArrDvkRPR/3e7UsYi8b4XPWg9CCCGE6NtN03wyCfyRzloCRW3PW8DGWKcfdWgTg4zP3UaXeZxP75zS0C24ffMopCOBnYN9qkpLa0UO3fcxcaOma/X/520K/AZL36nT2Y2q1+eALJIpAU7BhCQh+oHDsZqN7S7roBb2Ob+is4Nb1X0iBZ6JpbM1C/ZEY8B3sPROZri2hBBCCCEWzcmab2c6Bf6CnaLVo81W/Bh/3BgWNg4SkcTwr6d8/ZimHIQFpR6cuwdhIlK+FlKZg9jAUnK/GZ6jRvfUllHAbflNwAcwYc2Llic9/G3sLLexSIzTgE/TeeggxGLjwvEGwAML9i35x8ZRdNf2aItawObAU8mikMjtk9rAV4DbdUmEEANoR7t9CCFGxOmdjZMBVoz2wsjBSAscCTc49w2bsZouhxjwm2e3Aqj5daB0toXDU0cmgGOwk/9JyutWpWQiUxOrSfLL6HlENm8TLFric2GsxsiEobRkrvuHp+zUwvi+BFiV+xshlsJ+p8CuWNfYuFZREZ4WexZwB90FUL83PDM8f7PA9owDvwPOy70mIYToN3tZJA6lPXzE+2X/kLgkxACyUMLNOuCnwWHLi0axAUqBg4EdyWpsCDGoNHp0hn0dqKX5wuH1qY4MH+3c9UlLnMg68Fvgi2QRAnLkim38q4GPY23I62SRX/kad/HGsYFFqX4PeDJwvZxl0SdOEVgq24aURyLFqWwp8CO6R+I1wv5mK6yg9vLo8fkuth8jK9IthBD9Yh/zNW3LxKEGJogviz4myJqZuK1r09mgQ2KSEAPq9M43TayWyCsjg5HknDXvdrQhcDTwTiQiicFfTzOpDbNWQ7Zg12ESK9p/LLBJGOsxyuuveXrKWiwK6R9hIyShb/q89SiMVcDLsPpIzwf2ihzkonFeC/wTS9c5OYxtglIFRX/M6zpwBN0L6Pv8vxqr/1hV0zF2up7L9Cgnj0IaAy7Aitb3Ul9JCCEWmjjCKP/zCTKRaBNga2AbrNbtyrB/8jTeJpaiez2W/nszcBtwV/iIhagaOrwTYmCcrYUwOinwJ6w20v7BWRiLjFG+NswxwIeA1do8iQF1QKDzpCX/+6TgZ2s0dAtif1yMPhp4VNjANArsTtE1+g1wOqqD1A3vXNXA0tp+gkUWPQjYF1hBVpB8DfBXrADxl7B0Z+96pTEW/WAzUizldV8yQSmpeGwdSzv7T4mT5dSD/bkbFoW0jCxtNm97PgHcqMshhFhie5hvilQP9/QNgO2AXbCmSPcCtse6Wa6k90ii24CLgo/4+/BxNZYaHEcmSUwSoo9ZCBHJN0SrsRP9A0qMQByNtDtwVHBGutWVEaLfKBORYvGoaE5LRFoYmzYZNjZHBnuyJjhv+euV5ASRdVitn6uwUzTVQqqe757GMwZcA7wX+DCwZxj/MeBW7PTxomjMx1BRedFfTlMbS2XbhEx0Lpv3zg/J0vDbBc8JnVFI25NFOfm9waOQ/gmcSRadp7UhhFhsOwidws16mAB+CPAA4ECs/EhcGqAd7Ngaig+FPP03rp20MviGB4Xvb8e64X4N+DWWIu8Rn8geCtG/DtdC0QybrDcGg5HmjEisdteA12IRALdqEyUG1LGu93jD8/m9JnejFPOzCQJ4XHAK3Unrdu1qwV59JXIKZYN6m/fuSDcw4e1P4SMm7nIncU70G3XgEZGzU2N6BGkS2etbgXPICsXnbTvRetgDeBomTMcdIuNUtg9gJ/FCiMHbd6RD8Prjw9CNgf2wcgBHAFtGft0kduCW5uzlWIHdzB+ixg024o6sK8P/OhZruPFxTFS6PXp+RS0L0WcslPPqBuNf2Mn+WIVT5huznTAhKe8MCjEoN+J6wfxNC9aGn0Cv0Xyfd0dwCktLeUIY10nKoxtdABnDTr6+geXqe7cx0bu9b4WNpdeWij+84PaUxlX0IW2s6PV+dNYjSkoeW8NqPl4V/Sx/L/DPCXaQth1ZR7a4O+cEcAnwbRSFJMSg3v8osQGDsG/1178CS1F7JdYY6XRM1NkYyyxZTRalGddDGiM7JIrfe77odrxPHsNE9XGyWpVrwx7igcCXga8D9yETkHTYKkSfsZCRSO7AfQxLVVte8rj41P95wI+DAZPyLAaNfPeJqto7U+GmjJyGebM3/vFErDbPVNikVG2efOx/DvyALMVW12T2NDUEYkDwwq+HYUVhm5TXQ4pt+mnBvuT3Kf4YT6s9DHgMmZCaFDz2/cANuhRCDCRbYuLLepiwfAlWLHoQBOE0vO57A0/H6khuFOzg2mhPNc50cT3fla1oj1W274r3a7XIFrcxIakNPAS4H/AG4LPR69HeTIg+YSGVXV/ofwkbrqrT/VrkhH+QrHaAIjTEoDkkM3G0VRNp/vDUkbsBDw/2Z7LCGfTomXEs+ug0rNjjGBKvhRgV0mA7Ht/DfsOdn2uxAvxFRV9jB6sOHI+larRyDlc72JorgO/SmdohhOhfYuHjvlgt1x8Cp2KHUScAm5Gle/XT647ZEDgUSx37HvAcLLLozmCP4kih2P7Fdi+dhZ9WFalfD/9zAhOT1gM+Arw9fD2b/yeEWCBqi/D8TeA9YeNV1WLbjdPuWJeSTWUwxIBtLHoRkeJ0tnUatnnfID0GKwLZDhuRfIHbeGPnG5gfYWm3Sc7ZE0IMt81oY8LzQXRPmfD6R7/CisVTYit83/MEssYi8cl7O/pfb0Ud2YSY7fpNlsBH8IiZvYFTsEOrVVikzDjwYuAlFJc3WMpxclu1CfBY4JNh3/PU4Jt5d+wJpnezTUq+T2b4OqquYb7+3DhZh9dXBj9ypfZnQvQPCy0ieZraZcHYVhWs9RDwdcEofxSrU5D2iSEWopfNRRXxvI9FJN0U54anjuwYHLcGWehzke2Io5Cuw3Lv16IoJCFGzQkFE5A2I4sGSrrsaX4QHJsqp2gZ8CqszkgcVe22pwH8HSse64XpdR8QonffpajmzmLsNZphXb842I5VYS+xjKzg9COAezK98P5S2Dgfo43D/ug0TDx6AlZm5K4wnuNMT+VNehzjIiEozf2OHve7Se4618OYPx+rLzcmn1CI/jHEi/E/2sCngD+SdSgpMgJe4X8t8CTgS8C9guFOK5xCIfqBqki7IqY0n+dlk+TjdxQWnu2h2Pn0kCS3KUqDE/d9VAtJiFG0HXXgoXSmqBTh6Wm3An+osBMehXQsVielFT1v7PjWgHdhBf17cayEENm9vo2JNvtgqaj3YnEif3wtPxx4FFlE4Vj0uY0199h5Ef2ssnFKMcHrEcC3gG8CB2OlFPygbZzOzsJJyR4r7fJ/ysSmNtPrJyUVdq+oK6bvz14N/BdLE4EmhCgxiAuJn+zfBrwGU+1rlKeNeETSWqxF93eBZ2H5u+QMj4yI6Ke11OhxTnraVFMOxJzxjmw7hk2dFy2PN5T5zY1HIV2FdWRrh2unKCQhRocUS+04OFr7ScVja8AFwJUldttT1ZZjUQoTucd4FNIE8DcsjdZFJt0DhOjNX0mwKJ+PYk14vgWchRWFrrFwZTBcIK4DD8MK8a8ha1AUp6tuGGzLYvspseAzholrn8Yijw4JftUkWXe0WoEty3+dH88099mjhfwjLwDFv/Pr06a4xhIVttX3bicD90d1c4VYchqL+L/awC+wAmknRIaiTPX27m5bYzWSjsEKwJ2FhV9OUV3UUojFZqxgLlatB3Wxmp8NU4JFLh4WxnSsYDOSFGyAfoB1g/QOTUKI0XFI28C+wRnsVgTX9yq/ISvYX1QUtgk8E9iDLEqh6LT+rcBNqJi2EL2uV19Hjwfeh9UyW4MdUG8K/C9wLnA52UH1fPtLk8ADyGqd1aLXlkZfN7AIIHJiyULvh/x/bQ38D/AiTMyKxaOi15N0eZ2xyO52shWe8y7gDqxByS3BrnnTmGVhHDbFypNsjYnonpHSprgeUlphs1diHS0fhgUlyOcTYolYLBEpLib8wWBInhcZp3x4YxIZ4imyVrmHA38Kjt9PsRPBm4OBbIbHoY2ZWCJBY3wGj29FN2bN1dnbr6ngsD0mjGMzt1HKn6B5FNKlWGi3n5RNajiFGDnH9EFktRjLUiTcObwTOCfYkKTEpm8UHDd3kuLIiKngVP0q7GHa2qsI0dM69fX2X8C7gS2wQtAeAZ4C2wIbLNCeKhZZjgD2CnuGWm4NF0XWLJZ45Klrj8ZE6j2CXVtLFiGU5N5L/jXmP7toVCMTjK7Fukr+Dat3+0fgX5iAVBXNvRVw7+DLPQRrorSCLCtlJlH8+4W58GEUySnEkjphi+VgxxupVwbj9uLI4YPpnZQIv29FTt6+wH2A12Lq91XBIfw3Jiydhang2pyJxd7oTFCdq50/bWkXzHfRu03xj6OwApeTTA+nLnIICbbiZ2Qh6kKI0WI8ODRxREGRnfGIouuBi0tsthfcfQFWC6XJ9I5s/vmdWG0lpWII0X1f5ZHCz8QEpE2DMNKIBIR6+NlU9HfzmZ7uB1bbY2lhHuk0UbC389+tKfjdQvlWNaw+1NuwA7Umnal2+bS1bgWza9H7uAn4S9gv/RH4M3Z4n398QmdqX973uxH4Yfg4ASvs/TJMkIvfR9rl/fp7eSFWN/d27aGFWBoWMxIJOjsVvDZsyt6EnR60KM/PrUc3hcloQ7YcU9v3DH//IqxY5Vuim4kQCy1m+BydmMXfoZvfrG3XJLAbVuQyjjIqOtXyPPwJ4Goslc2jkGQrhBgtm90GdsVOw+PadGV2ow6cHzlP+VSQJlaX7X/JBKX4ce5wfgv4de51CCHKBYMprN7RCWQCUlHK+rVYtOB87qncHvg+4QAsmgY6Rec0txe8LXywgHs8/3/rAU/HBKTN6CyYnf//efEo/j6OOroDuAgTfE7DDuqb0ft20chtWNqDLUsiX24V8DmsqcmJWCOCBsU1mMrs907A44DPo2gkIZaEpega0IqM8geAp2AhkW6Y2pRX8fdTiTGy04l1wSDdjoW3HhOMKuikTyweLiL1EgXjyIGY/ebJP47EopC8OHbSwzU4A/ieroEQI733ORBre91LG+4a8MvgSDYoTvd4J5ay0aIzsimNnNB3BwdNTo8Q1fd4F2MPBt6DpbCti8SRfLfm32HRLszj2nK/Yyr8n4OBzSkuqE0kgNwK/GcBbZf/v3sCp2JFxtcP49OgU2TLv8akYA/qPtVtwLeB47BU33cAl0T7qzqZYOTNYdo9jrcf9Pmh3Tgmyj8TK5Zd1eEt/158HJ4RvSYhxBJspJaCVmSUzsRyjL+OiUBuqNo5B69W4ri7wVyB1Ru4CkUWiMWnTnkUTNkNVWlUs8OjkPbERCTo7MhWZnPGMMH6tGjjpILaot+dqWQeHycyUefgEueEnJOVYPU+zimw757y8VisFkk+OgGyjk4fBC4s+L0QonMdunBzd6yI8o6RQJJfn97N+VfhMfMt0PqB9d7A/gVrNx/VAxYVdd0CrHM/aK9h0VnfxbrSriE7YE/o3m3NPzwl8Frgs1gq3FFYN7dW7vmalHfVnimeVeLv6Q1YZFI+kKBqjqSYiHYPujdGEEIskDO2lBu5VjB81wJPBR6KpaQdiolCfnoXh33n20K6IUyBf2KpbKtQjqxYXFxE6nbjI3IsJHbOboPpNuBoLLy81cWWxadbZ2G5/V6gUYh+nOPx5t9TADwSNxaM/ES4xfQCpbr/lduPTYH7dnE+kmh/cQnW9cnHPImc1Y2CE7SCzjp3/tgx4Abg/4KzO9/1WoQYJnxdTQDvxWqgTpFF18T2r4WVtfgRnfXK2vP8esAiF/dmetRzWmC7/42V65hPOxx3J3tp8HXAhLOJkvtH0Wt0ER1M6PoW8ElM4E6i37UXYY/kUaAp8Hrg/tjhYJveUto2whouXaRlI8Ti01ji/+9Ckm+Qfxw+DsNEpQdg7XfXo7jwpavj1wO/wE4s/ohOZMXiM5bb5HSjKUdiVngb7X2ARwQbMEl1PSqvR/JP7IQt7vwoRD85T34KOwZsiZ203h87bd0Gqx+4nEywXo1FyVyKpVv9ButauiYnhIhO9gR2ICvGX7Y/cRt9dhjrOHXChegXBnvUYrqA5wL3yVhHI3Q9hKgUB7zZxRuxKJuyej7xgfJXgWuYfwHJC3avxCIXVwTbOpZ7DfFaJ9jjW5k/wdjf13ZY3denkXVdGyuwW3k7FBf3r2Opdt8CPgZcQNblzt/HYtooDya4GTgJ+DTVtZHytUQPxLq0ya4Kscg0+uR1tHOv5+zwsV7Y7N0f63iyfbSBXotFHP0FK/52fmT0e83RFWK+GCu4mVexLrcJEr1tpPzzE7DQ8maFHYs7K6XAN7FIJE9BEaJf5rVvmldiNb6eiaV5bx5tmGNRI59SdSBWH+IO4LfAZ7CipXehyJc8NSyCcTlZ+kvVY9dgh1TtaH/hIvQ9sY5sjcimxE7lOHZK/iWyluC6FkKU+yRTWJr6c7HDH08HJSeOtLASFj8NNo8FuLf7ut6fLJUt7hDmdtn3GGNYfda/R38/OQ/3hiTcF94P3I9MQKp32SfFYkwj3A9+hNVm+wOZeORRR0u1F/V72w+xqM896BSR4n1ynNKXYJFq66MubUIsicHuJ5qRsUuwk7/zwkd+Y9cueC+pnEOxhGtprMsNLD5FW62b3YyJo5AeSRaJOEZ5ZyV35C4ETkcd2UT/EG941w+O0wvCptjrdU1GczlOoYLOmju+CR/DxKeHYYLp64A/kdX1GHXc0TsoN45FdVRcLLowOFx5h7GGnZxvQRaFFF9TrynyJiydDSQgCVF1f5/CitO/I6yrfK1Dt4NxR7APY1F+8y3Qxmv5EKybY77mUlKwt/s78NecjZ4N/n6WA8/DIrM2wASkBt0j3v01ue3/PSZCnRbZNt8jLfVe1KOkbsXKDexJZ83QtGAO+PXfFIvSlYgkxCLTj4XI3DGcigygdw6Ia0LUow8Pf9UmWSyFI0gQKsZ6nN9grWh1s5v5OCdYB8b9ycLHi4oK5zuR/Bg7rVQtJNEPc9k3uyuw2l4/xVoV7xd+vpbstNVPi+PaSPE90KMgxyNH7E7gIVgXwqfQWcdj1Pc72wH7kkUWFXUtitM//hKcm7iFdxPrYHQI0+t3uI1ZjhW+PYvuNT6EGHVfxD8+CuxFluaUt5uQRSF9DUvhZR5Emzx1TMTfCotchM5OjknJ//03cPUcXk8S2Z/tw3icHO4Vk8HW10rsVizK+Hv4N3A8lv7/NTIBrqiO3lLfF5vATyreV/7xfg/dRUtIiMWn0eevLzZ0eedQDrjoJyboDHFOKm56YGknmsMzs1VTWGHLh4SfNSkvZp5Gv/8nFiYNikISS7tJjj8fgBVkfmiwHZNk0UZljkpa4TDFwpKnLmyJRcusxWpgjI3w/He7/IAwLlUdHeNoop/TKTh5tMSrySLGitJb7gTeFj5rzyJEuV0cw6J8XhvsYZyGla+F5BGXNwEfB25k/juyEa3pg4B7dbEpcYH+v5LVQ2rNYixcQLo3Fjl0KJZS69HuZbYq/to71p2ORUL+g87O12nFcyw1F2J1/jaks/B20Vj5QcvOKApJiEVnEFsipjIUos/mI9ipWJ3qU514w3Gnhm7GzjdYys/+ZJEV+c0XBeP/I7KObEonEUs1h31ebhbEhe9jp8MeedugM7IuKXmObh/u0CwLzsc2wCvCRnuK/j88Wug9z+HR3qdWYmvcvtxBlsoWX483hvFs0hkVEDu578KK1oKikIQowwWkQ7F03pVkdZCSnO2Luzq/j6wW0nwLIXHE8kGYaBzbzqLXNRbED+8S15jBa4q7oqXAY7Bi4S4gjUW2quqA0p/nKqzT9VOAy8hS2vohda3bXvoWLHqqVvFe8+O2k2ysEEuzoRJCzF3gWBbdCLvVRSI4J6I3PHpoL+DR4WdT0SajqGuL10K6Kjjr3qpbIpJYChvhJ+UHYQXejw/Okte3aJRskudik9xBa2KFt58b3fdHccOdYqfb96FT0C+qpebpZ+di9Vbczkxh9aaeRmf0geN1kH4PfCI8XifkQhTTCPZpS+BELNXURaL8Pd3X1wRWrP40smjC+b6vu+iyK1lB7akSWxE3PPgbM6+H5PcH37O8CPgcWQ2mcaoFJB8Xt+tnYTUjPxWNY2sAbJDb4jVY9Hhc+yrpMn6bzXDMhRDzgEQkIeaHZQVOSdUNbZVueDN2iI/GOjXGtZBgehePeOx/hNWbiTckQizm/PUCqU8FTsVaRa8Nvx8rmevztWbi9M3DgmMyyehFI/leZ0csgqhdsv/J25JfROM1BWwMvBUrhB6n28QOZRoecwsSkIToZhtTLGrvfrk1lY8ujsWaD2EpWrAwB0P+fx+AHV65La3l9hf57y8D/jXD1+WC1cZhHD6AdabOR42W3R88anI18F7g8Vg0lHeWSwdoPvg+7ZYCu0zFvnpjLSchlm5jJYSY281vRcUNLv65b4ZWa9h63mA1gd3IaiFNFWze4rH1E71rsMLC7gQqCkks9v3VN8UvDM7BNmTRR3V6E5zzqW3uTLULNtdFdZP8NHoPrHNblUMyrLhzej9MAGpSnDIYj/kk1hk2HtcXY5FM65guHjWxKIkvYumz3a6rEKNMI6yx44LwEdcQSgvWTxM7rPsVcGa0P1iIWkhxKttGwWaXdWWLi23/PdiGXvcbvr/ZBvgg8LLwvzxymgrxpB097hIsOvLV4f/7eA2S/Ynt7KoZ/u1y+bNCLI0RF0LMnZUFDkuVo7ZGQ9aVeAyfiBUibjH9dC4uwhk70T/GQrtBUUhi8eeuf34V8DoslcodjLx4lHTZWPv8jbsYxU5MvF7y0ZAejbQhVpgesvSHURFWvWbJYT3YZncK/4NFFrhDdh9MDEzoTC/xazAGXInVu1qDopCEKMNt0s7AKzGhpqi+WFyjzNfxB7AU04WyX97teU+suHX8mts5G+uPHQeuJ0tl8593G4MWFh35AeCxwW54Y4S04F4S23y/D5wBvCSMiT/noNqduPse9HbY4YXZhRCLjEQkIebnxrcyusGX1dqInY61GraeN5q7YQWIvQXsGNW1TMaxji3fDeM81sOGThRv5uQEz84J8cKsbwFeE+bkJL1HH/nvXexx4WkVVk9tMvx+/eCAQWeXsKLnIjy2WwOAYZzLKbB5cAq7RSH52PwDE5KScP3ei6VNNOms2eJ2p4EJSFdq7QhRuR492uddmFjTKlmPvoamsCikL2IppizgGnMbegBwDzqjooq6ZbqQdQFwfvi63eP73xtLzTsMi073Atpl6Vv+P7073XuxDm5NsvpSg0xRivBMrpkQYhGRiCTE3B1tsHS22KlIcp/zTGr4uo6tj++TsMLAUzknPO8kxpu3M7FIJP+ZHLqZjXs7N8c1fr1vZl38fA0WheQCUoPunXWgs7DzOHY6fW6Y07/Cam6sDk7I5sDTgf8BNs2tkSJBe1l4zrWMnoh0L6xwb7vC6YjH5A9hPFPgecADyaIl0uizC9dnAd+iM1pBCDHd75gCngE8uGTtxT/z9PSbsWL1/2Fhimm7/fYC2gdiIn1RDbk4Qsq/vgjrKlb12mIB6X7Ah7E6j7GAlK/1mEb35CS8lnOw6NbfkqXStYbE7iRYWvBMaBXsBYUQi2DMhRCzIz41WTHDm9eUhq8Sd8R3xzqN1LBUoAmKTwSJNpu3AT8A7ooceNF94xbPae82uE6bshmNoc/bpwIvD3ZhHdXh9vFJt389FpylrwNfAi4M8zneJCfArcAbsG42JwKbkEXKFP2PNp2pIaNip+tYQfPlwR7UKBf7PeLxz8Gm7Au8ouBaxwcGt2PFtG8fsbEVYiZ4mte2WP2fjcmE7zKb6CnsHwX+GNmxhVhjbr/3JUtl8/+fFuz9PAKxSZbKVi/Z3/n9wbtlfgKLRFod9ikU2I409xqmgI8Arw9/N2jFs3u9j244w/ekGqNCLAESkYSYu4PiIlLZKUje4fCiraOUUjLTTYSPyzFYWHmzwhGP65IkWI2A70abL9F9vD2yYl/g2LCBHsNC9D+CFe6UY9z9fjoVHIOXAVtgET/jlHdtLCrQugb4MpaqcFHOAYttSBqeex3wNexk+/mRrakV/J9V4fGjFv6/AksZyduXIqewhqWKXIyJ1idghW/jdMQ4Wm8MS0n5Q249CSGmiyhTwNuxrmdFgndMO6zBf2CdLdeS1f1ZqNcIVlB7N6qjFv31jQF/IUtlo2D9xwLSQcD/YWl8a4IN71YTbwxL0X9T+Fu3Q8MmILngv03uenTjNtQ4RYgl2fQKIebHSSm7KRaxVg5HV2f8XsBjws+8eGUZrbDZvA74Bha1MUHWqUSUb5q9w8uLsBSsTaON88HAw4Gjw0ZZ87WYuKPPS4H7Mr1Fc1phH3x+X47VUfoqWeqUOytFJ9TeqXA1cFXJxjsWlG4qeL2jML93DU7hFNV1o3xcr8Kiu16KdYX0jnppgQP5O0xEmtL6EBXzMMnNj3TE5orf158KHBmJKlXr0IWBEzFRlwUUC1zgmsAihVZiIs9YwXXKd4/7MxYtSoFdjQWkh2KHMrtEz10mlLjNH8cOcV4G/JCs81t7CNdIGsZ9uxmujeu0nxZiaTa+QojZ3/T888qCn8ebx/zvVFi7u006FouumGJ6FFKa28j5hur7WC2kBBXT7nX+NrCuU+/G0gtaYcybWPTFTsA7yFLcFD1X7CC1sVbVj4jmZa3ADuQ/e2v4X2ORd18kOwHv5izE12JliZPlp7tryISmhWiN3a/2pAbsF+Z2mhv/NPe1X7Pzgu15Ve461nPXfDWWWnIT0wviCuFz0CPXWtGa7tYlcJhwgeZuwGuj+0y9wq65XfwZVg9uoe2WP/feWJRUbD+KbHgcpXRRuFeO5+yv/30TO4j5HCYgecOPsnuCv8fxcF94CpmA1GI4o278vW+KRfH2stfwa3K1bK8QS7PxFULMnRUzuFGmwaETxTZpEis2+ajws6LNZrzZ8iikGzERaRJFIfUyD30jfDjw5mgTVo82wK3wcQiwBxaNJGd5upPop89HYaH466L7a5ob8/iU3efud4NgcUlwLnp1FDylYRNM7IPiWj8JcC3wt+h/jwIeZXdoye/KUo1XYZ2jNgrX0h3MNp0pJh/Aip2jNSFK1mcbWA84Aqvxtw74PRbBBsMfPeGROC0sNfQedI+CbEW27b1BJKgtoN2KBaKDwr2uVWAv8q9xWXhtFxZcy7hL59OwLmqbMj0CKR9hGqfJngG8GOv4OMZw19L0cdgJOxCpEhlj+93G6lHlU7iFEIvgsAkh5r4BWZFzEpMuj5fAUe2MPwU7DZws2UjkHUCwujDfRVFIM3Fudgbeh3WhaRbcE3zjvgzYERORxPT76CTWvWu/3NilBc6Ff90M43oW8GpMQBon6wjW65oB2AdLwYidl7yDchEWYQOjISL5HN8Uq/XlTknR6X/s+DWxlJstyVIS8+KfRwh8MDxeaRSizNG9N9aF655kEbVrgW9i6ZKr6ayxNWxrcCzYx6eTNclolTj8cX3DiXBv+kWB0LAQew+PJNqf7BCqXmAj8q/lL0xPZYs7pj0LE8I2ImuykBTY8LiuI8AnsaitW8hSAYederiH+vtNuqwtT+W+ZIHnhxCiYgMqhJgbK+g8za7aVLVQOlvZBqKFRQ3kU4LK6sl4R7Z/YO21vYuJCmp3d65XYAVO9yQT64rSe7Q5qx5LX++PxuruNCkWkGJhx2tv/BmLAvt7tHFOZ7BePOrusZjI57V7iASPseC8/BK4M3w/SkVI74l1g4qdkqTgOjpjZIVd60yv0VLH0tdeg3XQk4AkKJlPu2OHG/cnS+maxMTjY7EOjm2G90C3RpbG9hosYrJKHHBxfRyLLvkEVt+wvsA2y+31nlikVLz3KLIR8e8uwGry+Gv0n7ewRgcfwLqNTTJdQIqjG1vRHDkRq1F4K1n3t1FYMw0sEqzbviO2yZcA12ifIsTSGHghxOzxzcQKOnPnqXBSmiidrWwTB/Ck4IznuyHlaxLEG4bvYyeWo1IweK6iRy2IHk8O49xgevHXJLo2bbL25SKjjgk0GwP3iZyHWomt8N+PYYLO+4HfktVU6kWI9mvip90Pw2opxff0WPRIgqNzZsEGfBSckkOwdKJal7Etmv9JZIPc1teAN2LpSKoPJsruZetjkUa7hvt9PYgjHm04jom/m1bYjEEfBxdhTyI7rOjW7czX3juxw6HFiNLy13QAJvxVpUb56xnHomAuju4FcQrb/4T3sB6dTRaK6uM1o3vCG4J98SYAzRFZM21ge6wWXZvOqNEqzo/mlUQkIRZ54Qoh5u6sLKMzxQqmnzj5zybJRCTd9Aw/bdsP6wjmG8pabgzz3ZG8o9UPoo2HxrSaNrA11gUsrgdTdZ+4JYyz5mzxPfSewA4Fvy9KgfBC158HTot+3i6Z50X4ifUOwHOwSBt3VOPr7B3Ffoqd7I9SlJ7XLXognWkivc7ffDSe25cvAl+gsz6SEOTu//titXCKiih71OFWWCfHYRSR3EYdg3Ula/dwr3Fx7atkovdCR/p5tBRBwFiJHQyUpdsR2ZPzMYGeSPRoAc/AGlVsQHZIU7SPaZMVEL8BeAkWueT/pzVia+cAMlG1zFbna0j9RjZYiKXdAAshZnfTcwEk37mqaqM0idLZyjbej8K6o7RyG698h7u45fkZwUmuMb0Vupg+zhPA87Cw/TjEPikZb4IAcTXVhS5H+R66LybktAvuq/F8dIfhUqwmyurgNLXoLRXW/6enfPw3FlEWOypJTvT4LfClyHlJR2iubx/meXyy3cs4J7mvXZC6GHhTsN/aP4myebdZEATWi+5lcRSoR6xsiEW+dNszDKJdbIdxeG14n90KJXvq7c1YhOYtLM6hkKeh7Rn2Ht38ozhK6ULgn9HrnMLqqZ1IlsLWqHgerzd4KXYY8AU660KN0poZB57A9GjctOTxdSzd7+cyO0Is7QZYCDF7GsEx7IbfDL0ugsg2cVNYCtvDwiZhiulRSPnN1xhwBZbKlrLwdROGhXtjItJUxaY+Fhsmw+Z2qmRTN8r4iendyDrKlNVziB2DH2EdmuLn6CbwxOlUKVZ8/n/JWobH9Xt8fdyOnepfxGjVQnIn5J7BkS3rtNSLqOTC9B3Ay4B/Rz9f6vfnKUON8BGn1IjFvya+7p4UHOJV4fui6GQvOr3xEI6D1zd8PdYgo6wOUmwrXWx7L1kDh8U4FPJ9xr3IOlwmFWvOX+da4E/YQcBY+P6ZmAC2BZ1F+ck9r9d+msCEqOeEfUwtsuejRIp1xHsgnSmPSZe9yblhD5igvZ8Qi45EJCHmzljYDPRSE8kFkikN27SxeSLWGSUfhZR/bJyC9QPg7GhzJ4GjetzWA16BFTjNR2fk56m3R78miB66X0y/f3oE0TaR01NmB9zBbGMFtdcwM2HHnbMmcHhw0DYhiybLF6H39fH5RXTI+s0uH0xn9EcvdqjI4UuwTlHn0FvNqoVaw7XwvvzDnc5WmBduA/PCkkSlxbmHgdVGeyNZ5E09J0K47fDrueGQjYWnpj8YKx5er1gzcdrWOCasf4PsECldhOvm9ve+mOA8RXWhc7ezl2ECUIIJSMdgKWybk3V2SwqufdyZ869YAe1fkKUapyO4dsbC/m8zOiO98g0p8vuZn1Ndv0oIscDGXggxd2el21qKb4DrkIgU26Ap7OTuiLAZWBs2lGW4M35NcJKnwvdNDWdXDsFOyOP2xfnNWkwTqwFzM4r0Ktr8trACuhsUrPO0wFkZD2N5TW4zPBPnbE/grVjB3rvIoiBTOk+4LwY+TtaRbWqErksbWI51+ilyzKqKa8fRES4KngV8kCyiIl3k91OPbJ9fxxXBYd0gvNcUExTvxFKBboueI/57Ce0Lc408je14rNbRXRTXSszb2xVd5uQg4aLmepiQtgXl9YXI2S2wKKR/LeIa8yjorbGoRcjqU+XviflI0b9gQlKKpRSfGN5vvgZW/DxeA8kFpOdjXTM9cmsU100bO4R5MtMj0PPjF1+DO7C6WaOU+idE3zlwQoi5McH0eiRVm6A7ySIYRh3fMDwBa4Oc0r1ughe1/BFWC0nOUW8OzkbBwalFY1/WDcyjlK4DPs30rl+i0wlc3mV80mjMp5gueHZzmlxA2gp4Oxb2nxdbE7IuP6vDdftl+H4UHZSdMKHNx2SmJ9a+Nv6DRX3dETnJi2Uba5HjSbj++2OFiu+F1eFaHu5B7mCtxdKo/hmu/0+xyLcmWaF12cv5vU5+3zomCApromuSj/LMi8srhsgeuijzijBP4zlXVnNvKozVF4Gf5MSFhcYjOw/A0u78fxdFQSXRfbEN/D3Yhgdh4tfdMMFsrOK9tsJ7vQh4QVifDUb7AKwe1swu4b41UXJfjKPWGsAfgUsW2SYLIXIbUyHE3Binuphu/md3UF43ZdQ2D1NYJMejsJoyfopXhoe93wR8L3q8opCqneEa8PCwWV4TjXFS4jh7jYrPYTVgFIVUPY97KagfX4u8KJd2ef522FwfDzw+zPt65Oyk0XPXsULaH4vWzKhdu1pwYjcIjkmjYI53u04u9L8B68C0WI5t7MQ2w3t4MPBI4EDs1H4lxTXj4p/thkV3viq8/k9h3QDXhvFoa03Py7XytXcfLEKwSXXKY94xXt6DDRgUO9jCOpw9O9irqcg+5iNKPJJzDLgeOAWLoFtMUSBOZduaLGqqXXJv9GjSa4Bfhb95G1YcfR3TayDF91NvhvAv4JVkKWyjunfxcd4CS+lrRj+L6/vl14ZHXH6R4sglIcQiIRFJiLltIMFCk+sFP89vJPznawo2k6Nqf9Zhp7cHk53mJhWOnW/ufoCikGa6UTue6cWZk4I56q3hb8BSeECtzLs5Iq0er0ULS3nZit6iFuvRvH8NVkjbN8716Lr5a1iGhfi/PdiZUXRS0jAOD4nGkAJHtttzNICvhI82ixM56g5RC9gOK7j7GEwQWpabD+2C+1G+NXYDi0A8GNgPeDHwLuA70RxqaQnP2b5ujaUzbRrW3XiXtV2LbPHKIRkHFz/fjgmdzZyDn19/HmG3HDiJrJj2Yt1nPJV+c0z4iu99VfsPMAHpCqxT40FB1MjXfooFJI+2ui7ch88kq4E0qvh+7ygsRTuOQiram7hdbADXYpHoizlfhBAFRlQIMfubIGFzn/T42BSrlaDNt228NsAiKzbMbb6Lxs5DwW8GzsDSAkc9FLyKeFP8eKx9sdfQKXKm49PxKeCTmJAkR7N6TU9SLAwnBXN+XXAad4+cixrT66YkkWPWwrqCHR85X41I2EgjZ+xc4NXYSfko1UHKO6qbY1F3k8ysW1ksll6GpbGtZWEF/4RO8WhLrHvis4I4ETubrdzji56rbJ4uxyIuvgx8AouguF3re073MI8QfC5wKJ01ynp1cFcMgTPsUcXPwwTLNt0FW7+f/wmLkGuz+OmiBDtxjx4e77UYm+E1H4eJvGluTeajZvx93hLsyTeiNZeO8NpJscOUF1HcKTYt2T+nmIB0I0plE2LJF7IQYm4OwDKKCzGWbexXMdqnJ96NI8VqIR2Ys0dpiWPo4/stdArV6zgDbI+Fz8epBWWP9VDyq7FWxWqd2/0euhoTNONxTLqIBQ8KjkuZ8+E/a4Zr93ay+h1jub/zQq2XBCflAkyMbY7wnN8Hi4bI10HqRexvY0Wpnx3WQX2B508sEj0fK+J9fFi3LiImdAqLMx2TeH1PYBFJXwZ2JOsiJmY2pn5POjRcr3w9nF6v00qywuiDWCfRBZEdgJdioli7xL+I56GvzTcAVy3yvSYWhQ/Cov68fhMlewuPnLkWOAwTDutd1o8LT7cCr8VSsBIUPU0Yl2djUZZ+Xyuy00l0vephnX1MJkiI/tgACyHmxjJm1j769hEfrzoWIbARFsq8EVmdjjK8FtK/sVPLuxjdgsG92nav33AcVmQ4bl1cFYW0DotCupXFabM8qLijtBaL/JmKxjJfyyFOL1oHPCA4n/lUV2/hnobPb8HqrExE1y+N/v9k+N2VWATSz8M1nxrR6+bjdkA0RskMrqen2LwI+DVZPar5HksvQuyF1u8PfBcr0LsPWTRgMkdhId9ivBG9n0cGp3Z3JCTNdEx9XO+OpWKNk6Xa9PJ3McuxuoCDKCIl0b3mbVhx5CblQprbxqmwbzoFOGeJ9iBTmNC8X3idkxX3Rf+bFhbl+CCylL16xZ6ljtXAfAPw2ZytGeX1k2KR0S8jSwUsm/8+Z3zMfsTi1qgTQlQ4GkKIud0QV9BbuoPfIO9gcE8d58t58iikg3O2KKnYeHotpF9oI9Yze2PRDVPBua512dglWK2HT6BQ8V4EC3ca/4FFI41R3JEpFon8RPU4rCOQC6Tu5DeDU/lO4HWYSOQn2vFa8QikazEB6btk0UrpiNqWNDjlh9K902ORjWkA7wa+zsJGDLg4tQwTCU8HHhHmwWT0mLmMRf7rNPe8U1gU6PuxSIw2EpJ6GVefZ+tjUYL7YIcayyjudplQ3q2LsH/YkMWruzXf87iJHQY9hs7UrrJoTI86uQz4CBbJuZiHFXEU5/0xEZWC11x23cbDR1G0VVxX0EWnE7FDmTgtf5TXD8B64f62Ue4+SsU18BIIH0HdjYXoCyQiCTF3Vs5gLSVkqS+juomYDGN2JFktpHrOoSO36RrHagqcSdZdTFFI5Xa9Hcb4hVgh57LaO3FnL49++CIWhTTqhd97wUW2i7GiqfnixkXj59FI+wPPCNelGZzJKawI+vuwaBgvxp2/dh6BdCNWcPu0yHkZdeFva2APeu/ck0ZO31eC09fO2aD5tH9eV2VfTPh7HRbd4NFj8yHkVJ3qx3u/dVjXxtcFW5xqX9j1+vm6fhTwP2RRsWnBuu+lQ9syrCD3oOGHQRtikTYb9nBPdlF2DBNPL12C+0xsow8K9mJyhvM+f1AQC7WtaB19FIsubKLImXh/chTwULLmDzBd7M7b5wSLDv2V9iZC9M9iFkLMbUOyPr1HIqWMdiSSF85+fNjA+WY0KdmctSMn+jt0dmQT5RtcsJbTx2AnvWMFczHeAPu4X4rVG1AUUm/43PwD8NdoPvspdZFdiOf6i4DHhedZh6VIvB+LUvJ53qCzblKTrMD864Cv0llrZJRtcQ0TkDadgSDiAtLvsMiStSxMZESdrCPU0zHh77BoHuXX5VzGgZJ5l+Rej5/u/3ewFW0kJPUyrvsC7yHrcFfPjfFMGm0sw4TjuV73pVhrLeAELBqrlXvvRRHFHj35deD7BeOxGHiE0HZYoXkXlao67FJyfZOC/Z2LZF/GurdNouL1sb95d6zGX5viGo1JwXrztPH3kaX5SkQSok8WtRBi9qzHzLr/3LEEG6d+sTeTmJD0BGATyjsfxXnwy7Aoj9PC2I16a9xuY5yGOflSLLol7TIfXUC6C/gAFvGlTVpvtILDsA74CSbseJRcWjGGjbAWlgVHw4tsnxycef/7eu55psL6uRV4I/CF6Dq2R3zee6rsfj3O3/iE++9Yp6XryUTA+STupvd+4ENYUeupyCGvMT2qodu6bQXHvBmeq5V77fk5mBY41P763gQ8kNE94OjVtm6FRZdsH9b9+CzFkCSyH1sM0Dj4Omtih0FPoTfx04X1q7Fov6WIdo1T7Q7ABOe5zPd8/TtP1TsLi87SfiUb9xQ7/HgnJuAVdWQrGlv/+GG4x2pvIkQf3RSFELPfQCRYm/qkh42kR9aMamFtD/k/iqwWUlyfIB8VE4/xz7BIgZlu1EdxToKdsD4Wi0Iaz41x/Lh43p4PfClyeEVvxAU//0ZnBFJVVIIXd70nVpz368ATo8fXc3/fDNfyJqzTz6ei/zHqEUjukN8dOJosgouCeR47ffUwns/DUhLneyzjOle7At/GUkw3oLpwdpFj66LXVHg+P8n3Gi0TkcPaKph/Zc7yGJZWsg2WnrU5qo9UtFbbWL2tFwFHkEV4xuOczGBeOOPBqYbBEO9c2N4KS0nbmM7Iy6JIHZ+7E1gx7QuW0OfxaLtDgC3p7Mo2m0L2butdQLoYi7S5AqXdx3OghqVvP5HujVTica1hYtx7UBSSEH1FQ0MgxJxvkBuRhXZXOff+mNtHUAzxLkTLMBFpM+wUt16xeXZHcE1w0G9Bp3q9bLrWx9oPe+2dWNBICxzqJIzxR+jslCJ6w52Qq4EfY5EwDaa3jM4LeB7Z0MLq0uSLssbXwCOQbgNej3X6GfVCrUm0j5nCCuR+FtiZ6V2TiiIdCfP+JKxY/3yncNbIIs4eA7wLK6TukUO9HuK5A+6O+kQ0J64IH83ws+0wsWqMrEB3N8c4jWzFMVjduS8hITlvV1OsK9crwlg1KD74yM+xbmM/Bmw7QGPhEcVvi+YzJe81jWzkOHAu8A2yemXtJXj9U1i30nuTFfoez90PZ4Lb8EbY252E1e3xvYrupcaemLjmKeC92CXfB34KSxlXt1gh+giJSELMfVOyQW4DVXVjnGQ0C2u7U/NorCMQFWNVizYPDeCXYVMG1SlCwrgXVmfHC5DnRaT8uCfAn4BvIgFpNsSOx5ewLlsHBGeFCseySNAr6uzmTs4q4M3A5yJBYZQFpFrkFD4WS5HZneq222nOtvwH+PwCvr4WVvj8ZVjUQ1x0t+hvioSLWDxag6V1nAOch9UwWxu9t/WwFJ0XBBsQi5KUrO04PWkCi5Q6D+s42MiJBKM6z9rAbmGOTYQxH8+t53zDgpk8/9YDMhYePXksFlFCFzHA559HCp4AXMXSRJP4628Bh2MCmEcjlgmBvdCO5sj7sVpICUoxjvdy6wMfxKIc19CZAtrtvvo3TJira/8nRH8hEUmI2W9I0ugG2SvrgjM4ahuJSaw+z9HBmZqkuKhi7Ey7k/gD4EoWplbJsM3HlcDTgjO5KtqsldWdqmG1kE6OnG+N8cyZwgS7y4MTsWewC3lBIynZCBelHkFW8HUtljryCbIoltYIz/P4RPqVwPFYRGizYr4XOX8/w9LZ5qvwbZzOMx5Eh+OC7fMOULWC95N/vR7dUAvPcwPWNfEbWP2m1SXizh3hsedhQtIbsRSsFt1P/sfCPNsPq3VzcvR3o+q4uTiwISYG7hmc4AmKa011i0hKS675ZtGc7Nfx9jW3dW691boIAa0wXh8Gfl4wLov5+r1L2iHh9U/S2flypnhqXANrSHEyWa2fUY6YTnLj/iasicAqskjKpMK++/VYG2zYTdqbCNGfNwUhxNzW0Polm8aiTVIsIo3KxtzF6kcBh9KZI1/WQchTgf6CRSKlIzZmM8XH5R5kNQfGe/zb84HvaZM2Z9wB/DRwdo/3V5/vNaZHorQiZ+SdwQmT0Je9/5XYyf/bI4e2qjtU0fX64Tw7Tt7xbENM8PtvLIXXr1tZV8QYL5Y9gRUffg/wsOBMnYcJRc3c88TzqIaJTO8Lf7uW3lKH3B7XMOFrz2i8R/Xe7lFcTwT+K9y/x0rWsI/dGixy9p+5tZqWONlgItLyHuftUokCLly/BYt2a/UwNzzi73IsXXoVS5eS5LZ05/D6Ye6dCNthPnw72KHVSEAiZ4efidURu4usPmOZgJTf05wOfDeMsfYmQvThTVIIMbc1tF7FesqLH2vIOpKNymbCTysfj3WhmWR6oed4vOKojO8FkUMt56vHmOCEHIO1Ny9K6UkK5u7a4Ox26yYmupOPGvpr2PxOzfB54hobdaxj3nvDuhnlmmBxOsoWmFj3v0FsmWJ6Ud+0YnzrQaD5FfMX+eE2bT3g48CTw/fNAsc5tnP57k5JeE8/BI4MTvv5ZGlr+fcYf7SjtZ9iaSDfIBOX2l3eayM4wrsDD47mdTKCc83H9z5hPbtoUCu4jvHf/TUICjdE49dtX7AeJiS1+3Ssfd0dgQlqtR7vF24T3wZcwtJGWfm6ORirGxaP9WzqIHmdut+F+XEdqtlIZGtSLKX2PZENLLv+RY0PbsKE83YPdksIsUSLXQgxe8bons4Wh7PfQVbwdFTGh7D5PCAaj6rTSO9y8i+spWsLFVTshbtjtSommX5aDsVd7/6OnaKqFtL84Kkbf8a6EN0aHI1WyYaZiutUw6JJ3hL+fpzRrU8T1+3ZHUsZfAJZikq9i2NSxMXB8ZuPuR8Xiv1UeG2xAw7To5Di1+kC0jh2Yv8aLPLlt2SHDkmJcFHm4LpI/JYwH8veZ/x88Wt9YnC2PV1n1PbGKVbw+t1Y57p1dEZ3JjnHuIbV2PoAWae/bnPamQj2e66RMQu19sAOKd6EdWPrpTC8iyxnhI+UpRORXARLsZqMG0X7ipmOhUeJejOFd2MirwSkbD00gYdi0bPrRXvBGr0V025hHUj/hSK7hOjrBS+EmD0TWL2LXjdGN5OdNg+70+5FNdvAk4Dtw0a8VrGB8McnwGnAb1AUUrcxTsM8fHxwdqZKnL58Ye01wGewFANFIc0PLgY0sBo2nyFLeWjnxjnpck0JgslWFHdsG6V9iotFBwPfwrpkxbXTZlLTxCO9vkdnFM9cX18SrvmROTtWVO8ozb2WJpb2dgEWTfgB7CQ+ng8zfY3eDfMKLDLqFrL0qrK6XC4YrQX2x+ojQf9GyCyU4JBiDTNeH+baajoFpHz0l9vTz2GifC26fu0SRzku8j4G7NDFLizV/cXF21cBD+jRofcxuR2LRLkl2g8s1ftoYqlse0dCxWw7sfme5BTg+7l1Neq0gAeGe9/mZAcg3cY1js78ItakQin2QvT55kwIMbtNCVhdjg2YXpsivxn0G+QodWYbDxuAQ8KHO3v1EqfPN5njWITAWWRFKrWRqOZuWP0VTx9Iumzwa1i6xVdRlNd82wWvA7IOq9nzqxk6UHEb7YcBbwg2xot3jxLeRr0FPB34Olarp8Xs23HXw7U5Z572UC4gfQ5rHNAu2F8lBZ9dcGyF6/oV4CnAj8kiiZjD2vTnH8M60J3T457PRYM6ltK2KbOL2hjUPbHPqycBz8UEtUbOTuZrWtWwqLH3hrG6CxPvytZ3vi5gg/4UkfxefSDwvPA6exEUParuA1hr9n6xI4dhwnzaw32ybM/n9v1TZHXqRr0TW9zF8H6YALR1ZNuqbHU+/fhCLOKtNUf7J4RYhBumEGL2rMQikYqKZxad9N4+Ys50G0ux2jk4bo0uG2UXOE4NTs9Snl4OwhinYbP+2OCErAljXNUlyNNcTsUi4yQizR/uELoT9SzgXvSW/lHkaCZBPHkeWQRjbUTm9lg0bm8LDtuWwY7M1tl2Mf9SspSj2dqXGpnA/UmsBlKzxO7nv04joaaJdZh7AdbOmnm0ez5+68JrvJLe0m48heRhWBHihOGPRIpFggeEORcffMQ2Nx+FdAWWgnhjGN9VWCv7qnlIdI3rwemmj+538TU/EYsqcXGz2yHFGFYr6DN0dkBbKj/H1+UB9NZVruyaeYrej8OY9Fq0fhR8yTawLyaG70Amvnaz1XFU5K1YEe5rGd0OpEIM1MIXQsyeDcKmoihFpejGeceIjIs7KvvTGYWUdHF4xrFOLt8Jm0/lw3dnW6zAsEdtdduw1YKz81FtgBds3k8EJ+P4YCNmEzVTjxyy4zFByutdDfO928WZKSxq4FQslWYFWTrsTESNovpDZ2PRIrPtPBan+XwSeFpkp/LRqEVi7mSYI//EIl4+DNxWIDLMBx6NdBaWHpz04NSPBSdw62C/YfijkVy42wmrRbYVWTe2os5qnmK6Cuue+McwR5vh44Yu8zCeHw1gu+jaJ32yDqeA1wH3p7z2WEybLErwLVjNoKW+x/g63RW4Z/Q6ey2qne8Y+y8s4uwKssisUfcjW5jwemoY57W5+1RV10yf71PBzv8S1WgUYmAWvxBi9pvODWbgiLQZDREpiTbkTwV2ywkcZcVdPQrpK1hqwCjUjZrLGKdho/YIYBc6T/5iRzTvvExirXP/jVIF55OxsJneEKuV8fzoZ7N1Cuvheq0ETsaiktYx81SMQaEROWyPDfP0cWTRBI1ZCi1x+tAarI6J2+R0FmvPRa6PYgWw/XnyURr5qJV2uH7LgfMw8emHzLyD30xoReP3leDY16musxTb3oOxenYpwxuN5PfwTbHOavuHeTLOdCEwvlc1sfotnwuPnYzs6XV0NoWIC0vHttkfv2UfOc/uG9wPeEnBvb1qrk1goujZs1inC3VtEywKaadZzOP4eoN1M/2Z7p3/f2y9ZMGpmOgfR5ynFXuR/O/fjaXB9dr5TwjRJzcKIcTsHPkNSm6WFNw0U+zUEoY7NcCjMfYDHhJtjOsV791rIV0OnElW/0VRSNVsjdXt8IiVWpfNcB3rIPRhlCo4n4yHObtlGNvjIjGkqpB8r+tpHZaGcWIQVzytYphs6Xg0Xm/CUmF2DY553LVqNnVM4vG+BetWNhsbXCNLV3wf8OyK/VSR+OCC4BmYIPiHRbofeBTJmViaUb5LY9G89HTCQ4F9SsZ0mPbBY8GWHkMmyCcF1zNOC/41VrPM06XiaK3/hLkWpxfH451/vi2BTVj6Dm216OMDwGa5+3cZ/t4vBz5IFjWYLvF78WvzwDC+LYo7JnZ7bw2sJtuno33JqN4/XUhvAQ/HaivuQOcBRxwxmpTc/3w9fDnc20Z9XIUYyJunEGJ262ejGTzeRaRR6MrWwk7odyOriVA1Lu48ng6cG23cRPH4+qb+UKzmzhqmn2LnC1Z6TYefAf9ALYnnC49A2AE7pX4y2el1veQ6NMO16HX868Gx3Qo7sT0gbNgnhmD86mQRV3sC38Xqy2wUOaI1iiMT853OutlfgIuCcz/TNBsXkKawaJXnkwmxVU6SO0VTmID0Waz+0aUFr22hcMd5CvgB1jmsQfGJfxJdl3VYitb+kb0YJhEpicbn4VjaaJvi2mNxRNkYVr/qZVgdF58X8XjegdV28XQqSmyzf6yHpSYvtQPtwstrg51p9igGeRHlEzAhqR8iiX3sdwfuHe1NytZdkejhEZB/BT6C1REc5TR7t8ctTHD9ItYVdl3F/a7INrpN+hXw0rCH0cGWEANmDIQQM8dPUDYp2RyW/c1dI+BQt7Aw+CMiYaNWsoH3aI1xrMbAd8jqvkjgqGYTrE4OdJ78FY2xF3y+FfiQhm7emAjzdResjfpjydKW4g11nOLZDn+3LHK+ujnmLmCsBe6BFf3dmcGOSEoie9HEokC+h0UvujDXoLjLmQszrR4Egvj7Nlawf6YpLX7yPgm8Gnh5JMLkT9yTkte5EovQeDWWUrbYYoy/1u9jAlZS4eTFziLAQ8N8G6bC7vGavDdW52Y9sqiT/ONioeQ64PXA+XSmrMbCyWosZbgo6ivNjbPbhF2XeG/uYtG9gReXjFfR+poKr/87wLei3/dLKtvh2IFWSvfC4Hl74Z0yP4NF8Y1yI4q4W+aLgY9hkWqT0VhXdSn2ue8d7i4GnhH2JUoPFGLAkIgkxNw2oRtQ3ZEtvyFZ1eVxgz4evtF+BlktpKTCqWlHDtqXsMKvIAGpaox97hyAheivoriWRr4WyxTwEyyFxlNyxOyvwzLs9HV/rCbKw8lSJ4pSP1wsGQd+gUWk3B45Kd0EAF8n6zCB9s3AxmSREYNEPXrfu4a1fxKwI1mEVqNkHNLIaZ+gt/oZPn63hrFnBg5LXAPpWKzQ8LLIwUxKXmMsIC3DUoPejkUBLYUj6iltNwI/pTh6MaYdve/7hY+U4amN5OLN3bEaZruEMRkruU+543snJgaeQSaCFnVnXYsVYY5/XlUbZjy8hn64v5wSxIFWhegSz/EkzOt3hDXWDw0bvDC43ys3CPamar3mr5XboW8EG99iNKNl4m6ZAO/BIs42DmPcoDdxLo7QvTLY0ytQAxUhJCIJMaIiEvQmJLUZ7kgkFybuhZ38uYPSKBm7JNqkXQ78KNqQ6ESqmg2xouV+Mlg1xoQN4C3B+Ynrc4jZ3Te9e9VRQQw6iCydpah2jzuhyzEh7+VYCP9HydIlpirsR5K7Z09haXOvJOuGVBsgO+GO9wuwFNYnB1vq6Wt1ik+z3Wa4mHZBj4KGj88NwCUzGCuPvPHaQCeGtVfVqSzJCUgTQUB6xxIKSOTmyA+waJoqhziu/9QAHhScxmHo0ubXYFOsi9jBkYCUVMw9sC53H4yucdm1XBvua/QwVzwqb0+WTqDziKo3YIcTUz3OVa9n+E6s1hh9cv92YWIPYO9oDSRdroU/zrsano+lsd3KaKaAx90yd8TqF70Ei6ycnKEt8AOWm7CmAhcgAUmIgTYOQojZsz7lNTHyG5QWWSTSsOHOVhs7XdotbMKqurHFXU++Dfy+jzag/YqP5T2wyBfvhJI/6Y7H1zfEvwxjrCikuTkmHkHzv1hq4J5kkUT5WieEsW5j0ShfwIox/xGLaDgRq3E0lbsuVbVqxshOc18cnq+X9tv9sN/w97gN8Mnw3u9BVq+rqKaGf90Kj1kWnJDXYXVKykTn/JpoBYfwVnoTUWObtgsm+G3To+Pka245lub4DqyWSjfhYaHxefIHMgEuqXCkY6f7CKy2TLcOXYNwr/J19N+YGL+Gzu6h+Q+PQroUK/q+ms6izfn55mnaVxSMa/6xtejzdixNtJenEt0r2JS0ZE6UzaefYrVx2n00Nzwy5oFB/OhlTPPXZR1W5+73jGa6VSO6zo/ECosfTXboMZMuoS4+34U1nvgNSmETQiKSECNKgp3GdNtspSMgInmo8x5Y/QwXNoo2Ge6ctbATzBuwKKRJFIXUi/OzAqu9s0EkPqSU1yFoYEVeT6Y47UL0hqeuTABvDQLI1mQpEvnaPUm0cfZolJcAV4V10Qgb6hOxTl/NaF0kXezJGFnR49dhUTLe0bAf9xnjkbDyKKzV/DPC658s2Y8kOQekHkSZP2PC2RnAfSJRJqmwxT6u50R2qVtUgv9usyAE7UlWPLabI9oK7+0jWNrhLX3iXHtNHy+wfzuZKBnbhTgap0FWOP5AOtOQB3HP60LRUWHt+Pst6thViwSkm8O6vziyBVX3e4Dr6SxMXdShLWYbLNprMSML/TqPhXvEplSnsTk+Z6aw+lA30z/1gmrR9XkAFj3YpLxAf15A8gjpL4SPNv2RoreYew0X/NfDavB9Cktp9SjSmQhI/vg1WB3HH0Y2WHsRISQiCTFS+I1vZZcNSX4Df+eQbjjcYT4G2IvqYsEpnR3ZvoV16EACUk9sBzyBznSDhOmdquIIjDOB81BHtrkISJNYd7STgFcFx2Qt0wvq+tjHougbgDcCt0U/cwFwNfAu4PNkJ7/tLjbF00TXADuF59+FLLWkX/BaGZPA5ljx4o9joheRDaiyEy7cNbFooOOwdKxdsXo2RVFY+WvhNVvOpjoKKSlwrE8BDqMzWqVMrPKIqmXB6XpL+L/9lD7q0W4/Av5JeUpb3Mreo0oPI+sgVh+wNRwX0j4ciw5bn+nF6fMRSF5b5/NYbRx3rtMe9gc3YYckfn8sEy798RuH9byYXfC8g1ksRvcSseOHQG8liyLulznuc3Zn4J7R+Fd1U3TcLv8KS1u8i9GK3q3T2dXus+F+tzUmovv49pIW6PuPehjHpwPfJBPktN8TQiKSECNFXJ9kRQ8byfhmurrPNlvztemYwk6qH0l2sl1lX9wxXBWcGXfQtKkon3MegXIEli64lqyGR9kcrWPpO6fQeyt00TmO3oHtbthJ/XODSDCZExXiLl3N8Hd3hA34yWQF0Ft0pro1wu/ejJ3QjvfgpHqUhNcGOhyrs+Rrr9EH4+bRiU3gMcDXsBpI25LVjyrqYOe4k7EMK1D8P1jEwwXhZ4eSFdYuE2ni1LjLsPSiolb1+Sg+j2R4M/BEsrTRpEJwIsyJ5eG9Hs/S1kCqsr1jQUD6c2Qn2hXOoAufhwL7ljiL/b6O/ZreG3g/luK0hixKLj8X0miO/hIrit6OxKVeuAuLPGx0sb/+/5aT1e+pLcKY+Fp4cFib8Vh1i0LytMhP05mW1w/X2u3KgWSpbEU2pmhtuDj/CbKoszbDf99MovtHEzuo+jLw+PBzv9/1IiDFdeHGgP8AT8HKFtRQBJIQEpGE0Pr5/yJSt7WUBMdpzRCOgzsgRwP70FuqgztxZwLnair1zGZYGlBK93om/vn3ZLWQFIU0s031eBAQ9sBSk54cfp4XkIicy3VB5LgBS1/7OCb41XICUrwW6ljqy+uxeknLIqGlaMPtP2tE3x+H1WlqsrR1a/wkewqLmvtQGIPDImcEiqPnHI9QmsDqrTw9ODS3h/c8jnXFq4oKip+zBfyaLPWwKn3LT+GfHz7iLmxJ7rXH/2cy3A/OBF6NdUHrx05OafS6zg6vs9HFqWuEeb0BltJSj+bZIOAi2N2DgLQPdqAzVjFn3AG+DBNob6MzTaoX1oS/p8JxjufoOHZAsBi2zT82xiLmNozu3d2irNxmvTYIBP0UaRdHfR0EbEJxV7YqEelLwGnRz4b9cCu22Ztghx4fAe4b1nk+vbFKsI/nSAO4FotQ/74EJCEkIgkhshvvsh427Gm0oVw7ZGPgBRY3xKKQltO9e087ckLOCM72KNUbmM2m2B2/g4ITtzo42FQ4tTUswuUTKAppLgLSgWEMH51zoPJCXiwk/BvrvvZlsgKk7Qob4Q7rX7B0uevJatcUCSRxtITXrFkenN3DmZ6is1j20GvFNLEInm9ixYu9ILWv/bLT7CZZOthUGItnAL8Nv/cOUttiETGxc1OVojaJdcVLShwfv5aetvJ4LP1wWTTGaYXTNBXG/3dYRMdV9F8EUpFw8YswV2diGw4JYoxH6fQ7Pmc2DNf0UMqjOOMICq+D9A7gwuh5ZmJD1mIRX0XzrWgvPoYJXPGcXCgByUWDVwL7kaWFlgnQSTTXl2G13M7uIiwslV/TwiKQ9o1sQ73iNcZpqOcBHw77tWE/eMnb7EdjxbNfgKVuT0aPqxLsk5L72cVYRNPZka3QHkQIiUhCjDzjwXHo5aaYYPWQphiu9up+wvtorPYAXTZq7ijWsBP7nxX8XhTPn02xopRxNx8KHI5Y3LgISxdUFNLMNtYeefEk4P+C4xyfyBI5mz7m67AaaZcAL8Tqp7jg1G3sY3Hq2+F/tuke+eAi9VhwWLcHXkZWt6axiHaA4HTsGF7/R4D7Rz/PC25pgYCUBJt6SRCf3gZcw/TOWTsBW+TsaVkkUg24GovwytcQix0gr930MKx202Z01v6pFYy7C4fjWOeuFwbRoNbn9syjBP6Ndayj4jWn0bpoBcEh7tKW9PlabmOC+yuwiLZ14b3WSt6rr7smcCrw1UhAmuk1XRcc6V5S2fzrHYKYsZDFy73O00Ow9NxuIksstEwAP8eiVVp9eO/29XoIVieul1S2OO3qlHDfHOZ7Zi2a05OYcPkx7LDkcLLGDfUe/cQ4ms5ty8+x6PRzo7mlg0IhJCIJMfIOPcHZWdFloxdvEO9k+GohNcOG4wlYGPRUgV2JC7S2og38NyMHUQJS9VxLsU5UR2AnpBOUp7TF7Ym/TdaSXGPcmxjitXhejRVW3SuMYV64i+usrA0C0p+wFKgzmHlHn3YkSpyMpVR4PY5WifgSO/LuGD4U6142tQhOvgtuLgC9GEsDeWYQedZF45aUCA/unI6Hj29iaYNfwSLpxugsdJxPZat1sb0pVkfpdrJUl7xtdoFknzD2O0a2rVbiKKeRyHQ9lkr4x4rH9xPtyO7+Fuse16A6TcUj3tbHoiET+jelzaPK/Nr+Lxal123v6zbV6yC9NVr7M3GAY6HysjCPq1IG4zWxBRYFslAikj/nVsA7w30bequDlIS58ooguPTbfcXFP7CIs43JIqzSgj2Jf+37kq9gjT7K0oiHYT/hKZxTWITo27Hoo2fTGTHa6DJ/8kxFz/9lTLC9mEzIHdSOjkIIiUhCzDvrBxEpLbjBFoV439blJjxoeBHGQ7DT6biledGm2juyNbDUkp+jNKteN/zrYelBHnpeFl4eC3b/wdoT1xmdzjJzwQtabxTEozcDW5KllNVyzoU7H1PBFvwMK/78MzKhdKYFWX3zfgeWevMTLCqhlxPxeiSy/A8WUePizHzbnPgku4mJm98CTsAKF3tklhf/LrIFkJ1cLw/z9UVYKsVfIvGpGTnwXmh7vwKHvcjmEP7+VwXCkX/vzvMGWATSXpgo2KCzu1tSIiK1sJSgn0XPPwgn7v4afwFcnvtZlTgCllZ7NxYu5Wo+7Kavz8eGtTwW2c4yMcHX39+wgvj/YeZpbPnnvhG4MidwlD22HfYUd1+ge2Kcsvka7GBiqmBM8vdlv3ePh7H8c5/et10M3pUslS1fzyc/Hm4zV4U17Gt/mKKQ3F4n0T3hhcDpmCC4B9khRG2GazqeG03gPVgq9zXRPUn7PCEkIgkhIjake0HS+MZ585DZDj9dOhY7wWpSXjvET619s/o5LJWil1SfURaQfEO/O3Akdko4Rvf0nSksXfAG1PWuF7wD2+7AJ4MIs4IsDauWExN8PjexCKTTsAikP0RzfLZj7t2zrgHeBPw1en102eB7t7ZtwnvYhCx9dD6dEY8euheWAvEFrAPbSrK6b0WpELEzMRWea1lw3o7BCnDfGDky7QIRZxOsg1WrB4enHsbt1zkBKZ/KNoUJYA8O4zdGdZeqOCrqtdhJPgPmKHkh58uwmj8egVP1+r3j3sFkXdpm6nQuht108eAg4N3hXj0VXdd8Z72EzjpI7wpCSS+dErtxJxahWFVUOJ6b40HcYZ7H1efzJJZmdFzunlx1D2qFdfqtsNbzr7nfrr3X7Yq7xObXfBzdWMOiFf/BcEXLuL0mEo+OA76H1fq6H51NHOJ6dUVRzvmxaUd25N9YCvLbsa6U+U6kQgiJSEIIspPrpMfNXoqFgQ/LDdWjW/YJG/W4W0/RiX0chfRDOqOQRPW8WQY8Atg8bPYaXZzVenCEPogKlveyjpcH4eCBwGeBo8LvyjqwEQk6K4Lw8WKsjk+NuUeipNHG/LdYN6nbyCII0i7OqDvQD8dqOrWYnwLIDTKBcmOyNIhnBdFqXTQ/kxLHDTLxbTl2+v82rHj2OZFTm4/gisd0d6zmU5k4FgtFCXAdFlkSd0qL7XYLeA6WgtekuAtRUeehiSA2fJys2+Qg2bR2NNa/C3Osm+DsIsTyYPeX0X8pbR5FshdW32ZnrBHBOOU1n3yNTAWR5GvMvg5SnjVY3amkZF7HczUNr/OeCyQipVidoBOw6MmyKLu8yAJWV+x4TBTrVwHJheWDsYjSKaanvaa5NeDX5NdYPbNhSGPzgtmxePQ04DtYtOURmLDajOZ+N38wH4XrByzjWOHsJ2Ep2Hehw0EhJCIJIUo3K/UgIhWd3CYVItKw4M7GsViR2yJHNU6takcO+VeDY6eNRm/2eduwAWxGm70q57mN1Wa5EBXU7jaHJ4KTdyRWDPqAaGPdKBBnkpxQcgLwOqyN8XwISLFz42vqq8GxHcs5nEnF+/JuYU8Atiar7zMXh8TFn6djEQmvwtqRp1j0URLNy7JaXV6E2juZHY1Filwd2YdWhQM8DjyA4uLyZU7PBZFjky+y28LaWL8tcrpqBdc8tusuIH0GS91Yx+DWHPOxPhtLaasqfE7uGj+YrB19v3Rp826hdwPeF67tGrKUzqoU4Drw07CmJyNxaa57hSksmnCyYJzyEVE+p/ekOuJ0Nq/Do1Lei6V79RqF5OvuTcDf6V+x1O91O2ICYtHYFo29252/0r2TZr/vF8aCbfKC2csxgfz0cN0fRla7cqpiL0HBvS++N3knuyZ2yPGMYM9T7euEGB0aGgIhZoxv9DaYwQYuBW4dIrsxFZzTuJNHg+mdkuK6JONYsdLf0L+1NPoJT694IBZ9sTrnWOQ3xt6K/HaylANQxFfVvW8tlvb1Rkysm4oci/zYeqt4j1B4E9aBbDXVqSpzcfDHghN8CpbicnDkFHdzKNIwdx4JfDr8zdQMxSNPB2thKSIvwyJQNg8/cwGlUWAj/XW0I6d8BRbJ8CEsbfCK6H9V1Y/yuT5BZz2ksscS2Z1fF1xHf9xGwAewIsProvdR1PHNoyknsPS7N2C1qwY52s+jQy8Dfo+lqMWiPwVj53Ni73AtLugTp9HX5RZYcfSHktW3iddn/t7k3Q3/gqUm3sz8iO9p9H8vxYTmbSmPhopf17ZYdN9V8yDa+DVrYsXFHxWt26Ti+X2+L8M6TX69z+8n/n4ehEVbtXO2sGz+T4Rx/mdu7Q8Cfm29wYPb9+2xA4RHh/vGJmQi/kx9v3huusi2DCua/WYsbf7OyIZLQBJCIpIQosvNe6MexSMXBG4fIruxFqthshdZKkeRE+cbNd/snBo2bEqz6u7At8IcOya3YSxymOMIi0uB75LVLxGdjIfN9DKs+9ILMUE47mZW1AJ+XXA41gZn85NkbZAXauPs4uvlWKTU3lgaShwpVVTrI45GejTW8exOspS4bnOvEd5bC4vqeBGW5rdjeMxk9H+qRJxW5IgmWKHwk7BC16vpbP2cdnFowVIw9iywOWUO/FosJTAWjmrRazsRE9pW05mGV2THXNT9V3DGrxsCO+Z1ndZiAv/jgc1ycyQvWvu4rsSikb6H1bFayggE76q4AhOEn0hnYfe0RFDwtNHrMFHwQjKxdT6FhNsxwfRuZBFJeUHTP7fDGn8AVpB7LpExcf22g7EC8D4OtR7mRg0Tv96KRfP1q8BSi2zCIWQ1sHp5j2A1q/6VszX9vj+oR7bYOSzY+0OwaLONIvHI7XWRQN7LfcibGkxiKbwfBi6KXo/2c0JIRBJCdME30ht22VTFzl0LO7UeBpsxBWwanEovpDtWsAFLo/c+HjZq55Cl6ejEqnzj7xuye2GtitfmHI/8ybVvEO8Cvk0WraKNXee4jgfnciesvfVRZK3L6znnInac1wYH9Q7g1VjtpKnIeVlIW+PP/+0wF54T3kM753ymJfbnAcGB/H4XpyovHm2HpSk8GksL8ojDhN7qZ7h4vBwr8H4K1vr5qpzjURQdUsZ2WNRQVSpOvB5uwE7Mk9xaaGFRVc+I7FdRLbck52zeGf7ufIZHCHfB6GdBRDk8JyIUXRu/DzwMK877fWbXjXA+BaQGJu4+l6xeS1Vrdxdib8Pqe/2Azrpj87V+3dG/JDj3bYqj3OLvl4U1+zXmVnbCbdhmWHTWphR3Y8vbEF+/y4OAdBH9HaHjkVa7YwdbRHOi7DW3ovE5DxNC+/U9us316zYV3Rd2w2omHhjW4vZkUXkuMOWL3/cqIMWpa0nYw52ERR/dGq0v7eWEkIgkhJjBTX3DHm/K7sDcOSQ2w6OQ7kVWyLLsfccO3TexKJlBK0C7VCLSesGBX4EVIF5eMt/iCIFrI8dDAlKxgPRArO6JO3T5AtpJTqBZF67BjVg75FNZXCHU09ruCv/7CCyioUlnNFKS+9odqy2Dk/G96H2lOQfMBaJ1wdF8GhbNcd8w76YwYbLRgwPiNaVWhO+/haWv/YbOKIxWj+JREtmQvYJDszbnIOYjx9xRPx+LAonbtLeCUHI8xV338mssjezcG4EzGK5UXK/xdG24RgdTnM4Vj7F3AdwYi0Y6G4vmWmzb3ojm2luB50VCUFEhbb/WXkB9HZaS+pnotbcXwPaswdL+oLPmVr6+Wdwl7lDskGbdLMfVo42aWN2x/cgKjHfbt7TCuv8G8JUe1uhS23aPvHw4WSpbtzXaDvP+ViyVsUVvkZqLRb7YdSwcbYRFHT0yCEe7YNFrbn/jbmtF49ULLqYuD2P0f8AXyaKPfO2l2tMJIRFJCDFzEanq5pnkNq2DLiL5Rm1DLIJjfbJ0nqKNOtFm/iosCmkKRSH1ytZY2/QppncJKxrvVtgM/wulssWMRWLQk7FaRvcI49WmuJ5PXkD6NxaBclrkoC3mHPaokF8HMehF0SY/KXESkkho2hfYIazDsSDmNKKv1wbH5MlYkfEDydLm1kX7hW4pZN5GfQJrl/0u4EfA9dG4xdEqM3E8vPV5WeOC/NeTWBdIHwt3qO+GnaZvSmcUZdH19/e0DEvh+HTumgwDcS2vM7EuS7vSGY1HTuRIomv5GEy4/h1ZVNBi7V+bYd6+C+sS6Nd4jM5OfPE1dfGygRWtPynMlYVY02n0vBfQ2SWu29zfARNxfzmH19bEitc/nSx9FKYLznlbk2B1st6MHWD0s0jgteqWBWFl/eh6dhubCawJxaUL9LroIrLEneOS6HObTIx3tgjz4RDg/mGNbhf9j2Zubc5WPGqFj2Xh+x9ixbN/gx1kxPcWZmHHhRASkYQYWXxjuBHVXZLyG5ZVQyAiTWKFOfelPK8+3jy5k34a8GdUTLuXjaeP6/2wGjRrIsejLFKihkVcxCJHqrFkjCzt7JVYLZutyU5Q6xVOtdcUuij87Y9yQshi4qfka7HUoccFB8JFm7Rkfvj3u2Kd564Mj/f34HPrv7DowvsHu9YO/6tGb523vJ7UiuCsfhz4BNmp9Vw61/maWB5EpF66stWxNKXfRU5VC6t99e7wPGtL9kD56CgvpP22MF7DGOXn6YG/D3Z6N4rTZuM5NRbGcCesiPUfIoFmoW2PC0hbYXWtjiWLGBsrcJrz76ER1tFrySLVphb4NV+JpVfePRrvMmHBI4GOBn5BJs6lPa4X/3x3TGDzNVBjeh2msvXzGuBvAzDfPYryPmSpbN1q/qTRmJ6L1cQaJ0vpTems1TabNM2ibnBF16AViUAxXv9tX2AfYA8s4miraI674OPPWZ/DHsuFq/Hw/FdgHQ6/gx2ixHZcopEQQiKSEHNw8jeme7tt/5up4FwxoDdgjx5aCTwlvPcppufax+/PNyTXYikga1AUUi/zqx02kA+ONvC1HubYJUHoqC+CQ9TvYwhZ+toWWBrSM8P8rWptnEab6eXBgXs9FgGUr4+z2Lit+WUQNY7r4tzEURCbYSfY3w2/8xpbTwzr+UGRPcsXYS17He60e0Fjwvz7cHiNd0S2cT7GbEtMVG12WQs+JpdhHZc8OiXFxMCjo/dfFdXk7/NKLI3xunl8L/1GO1ovPwEeEuZDXB8oLw7FaVmPwwTsi8nqJS2kaDCFiagnY5FTPg/Huqwff59/AF4S7k0LLSD5mN0ZxmenLo54nL55KBZZs4bexbk4NfMkYGcsgmSc3lJRJ7COhWcwGGlKPg8PD3Oil6L7XqfxAiz67q4e/kej4D5cFV1UNPdaJXNtLNyndsOaJ+yCRcvuFGz3RnRG0sXpanMRjvz5PHpvWZhrn8fS1y6IRKoUpcgLISQiCTEvG5eNKjYNeYdrXbg5D6pT7sWHH4RFyFSdZsa1kBrBcf2DpkzP4gdYi+fDKa97Ezt/XtvjHOxUfaat3IdxHL3j1B5YAe0jycTcKkHOI5BWAKdjdXMuovfCzwuJ12FaHa710ZjQ5XMkLZgnSeQYHhKclD9jtTSODWLBFuGxkwXiQNF7jtMtlofv/4adWp9JdmrthbPbc7yW/n52w1pVx++3zP40sQiDW8kiFY4MwoGLa/lIkLxzmIa/ewWWJjrsdcY8FeZ7mEB5ENMLzOdFBV9n9wQeG+ZBewHHygWfbSIByYWusYLXmBQIB1dhxfH/uYi2Mgnr9ndY+l9cx65qvd8Niw78Kb0V2PZr1QJehXXbW10gICUV9uVCLFqvOQAikkdHrxfGybuHdRNVYoF4B6z5wHLgJrL6bzdjabjXA7eQpfXOheXA5lg07HZBJNohzOfNMaF8c0w4rOfmrotjvUaHdrOprciWLg/r9TtBPPotFskJqq8ohJCIJMS8Mk5nYe1urI02IYMYieTRQ08OTme3jZqfCt8WRKRVLH4dmUHEHYv7BgdidRAAoLgTlzsNN2HpGT72oxpuHgtIBwQB6bBI9KhR3tHMN+orgC9hLb/jFttpn7w/wib/z1iR8HynsqTk8/ZY56pbsfS17XLikTsoaYV45KfgdbJi4/+HFeDNFw5uzeOamMDSOsbobGldtn7WYcK1O0s7YYWXvY7bWIGAFL9vt1/vwAqDj0J6qKdMXo+JlPcjK0heJCimkYPZAJ6K1U/5C501iebznjsZHPBTsCg6F5DqBfM2Fr78vd0c1vXPyerGLfR19XGaDOv2zjCf23QWds8LHJ7CeTgWHdbt/hkLSI/FUvWqooWLDiQaWOTlDQxOFNIUlva1S+7n3cZpDdbN7VVYfbRl0fh6Ou+qsIe5JdhN/3x7+N2a8DgX3LxJwXIs6nUFlkK7QdgvbhpEoo2CLdooPC5/bbyzWpoTjooE3ZlGIXmBbn+dYE1PTg3z89poDBV99P/ae+9oydKrvPt3qu7t290z0z0zGuWcs1BAKCMJJJOjECAyNtgYE/0RzEcwYDDGxjY5fDY5CYQySAKlQTlLKI/SjDQzmtHEntDp3lt1vj/2u9fZ9d73hLqhu+r281urVuVTdfJ+n7P3s4UQEpGE2MVBXB2ChKHfOR6El2UbjHgXjidihrujAYHaZgqg/gnz2QD5IQ3ZTqZYtsVXM2u2WfImia99DMu8GJ/DQZ8H2qewTJtfAh4TBoptpQieoUQaSPweZih7/YIJSD64qbAsircnEWnUMzj0EtJDWNe1QzSZhaWsnCr7LYLYVIfj3guxrmtvT8t8N0vX8uPtwSRqtHVSywfst2DlbKM0WPovWLbMqY64x/+7C0gvTWIFLaLafiNuOy8Gvh7L5NsI20cpy2ctLdeHp+3r4zQNFya7tA14qd0lwK8lAWkjnJ/qlnOMiyqj9B//F2amvcLOs+S2w8ewTKiHMmuMX7cIPStYN8bz0v8fcv54SFpGR9M+e6CwfKrC+XoNK3975RLFKV66/TRMFB/Sla0O28MRLIvJjyer4XhaOk64iL6e7l2QybOEVmgaF/itajme+3ZQZ8e3ceE4yDYEJP+s/86BdJukdf0nWNn2tVlcJ/FICCERSYg94HAa2AwxcKwxf5AzZTq628KGBxTPw7IZNnsEJPedOIVlKFyPUqKHBnpgJshfmgZNKx2f9WD49jTg9QyLc7Er2ziIQd+BeSA9IAw0u0rY1kPg/9+AX8WuPo9YvKwuzxbwcq0bMNFxo2VbyT1sLkjT8O5F8Wpznm3ig5nNdHPx6F2YafY/YD5Bvvz3clB+xyRS9B17fN+4Brg6HXN/FCv9O02/D5Ivhw9hGRm3cG75uHlW2/uw0quHUM5Oy8Ukz5L57jQgfRlNNtJO9h/3ojmNlfz893Qe2iwISKUBdjzn/hEmek4581mx/h+Ppf324ZTN8OvC/v5gzFj57R3bos/jxZgn2QOxLJmVjv8TPXYOYD5rv0a/p9AinTO9HOvxSQzq68oW/RqvTtvo4TSNMU1GkZ9L6kxYcQ+iw+Fzo464rw7LuC4ca6ue6bRtF13ZovEzk7BPe0bzLcArsAzLtzNbfpz/byGEkIgkxC5zHt0mnvmJ/Va2l3q8CMeIKVYO8gyaDIYx7Z4p3hL7jWkgUktEGrSNeAbEE1NAfDtNm91Ry0AJ7AriC5n1UDjXzmN+pfXHMfPkWHLZFZyfTsH1Olbm8ltYCeEKiy/GXYZlJF1CexvpUsZBXdhWqsKA1E22V9Lx7mqsxf1fAx/NBh6TPdon/P6hSUQole6VytI+lvaLb0jbRD5QqwqCiA/uTgE/hfn7jMPr58J+5cegDeDPMGPne6ftYLWwXuI+uJFEjB/FShu9E+D6Ds8961jG3c9jWTk+IF9p2d5rZluQr6Rt9hexUrKztW97CdU/A/+6sB22zcthzM/rbcyKX9FXyTNXfiMtoxM02S+l8j6CuAGWHfXjWHnqspxDfD0+CjOjZkCM5SL8aeDVSXy6b9ouDoVjS9US30wpC6pdx6643Mdsz8+o7ThXOs7H7CbPOiKdK16FXXB6P1ayGI/h03M0fhBCbJORFoEQ2zqhH6W9RW9OjV39WdZjxAS7+vtAZq/UtQVpPlj7OywjQO3mh29XdwC+Iiz7UcsANg6U3glcxbnZ+c4zr0bAL2NlaHdKg4R8O41XWd3z4hDmc/HDWKnLiSVYjr4tfBa4PBsAVAP251HHdGPpg/tDjbGMwudhHlMfZTb7ZLqH+4MPhD6fxkemq5TN79+XRKdfwnxHcvGpLmwXPsD8r5i5dMxEO5eOX+6X8kbgUmYz1voG9acxA/fvp8nUXdnGel8LA+Hvx0puvji9Nu34P3UmjqxiGXM/gWXEnq1MTd+3plgm35U0IlnXcvDl+tVY6VXeNXEc9sNfwXyp2jKQ6sIymqZp/DTwHpbrIpfHX88C7sOwDCr/zGXAHwPvCMtqMyyfSXZMjaJQLFkbD7iNwv1Oj/n585gpvpH2v2na9w6lbeHlwH8Avimt51cnAcn/1/QcPc4JIXaIMpGEmD/ABWt/nA92ugKYZRSRPL37zpjHzMEUqFQtg704APkw8Caaji8y1O4fLNdYmcNT2FqeVBUGIytYhtsLwuem59Ayc5+Uu2Kmyd+ZlskpZsvXSldw15NA8qEUWL80iCyLvq36NnCMpu38iPk8MnLRyNlI25Abrr4Zyz56FWeudC3+T/8vTwzrpyrMA2GAfVM6/vwsVgp0kuZqfNv3XKx6KfCbLEY3vrOFZyOdTgPtp2PZGl4uS8u2FrMuvhcTG/8oLdeh54AVmm6m98cywp6bBJTTDMvkiALSPwE/hInsnmF1trk6iRdfT2N8De2ZhNO0/L8C+Juw/8US3p8DfoAm+zIXWksZSW5Y/9uYqfIyCUhuqH04bZ/npe1j1HO88+PHu7HMnD8CHosJn7emc8cqs9k5feun9Jg9WJ75BZEpTVZeLFcDE9Ffjl1gek/a5mJcF4VzIYTY9oFYCDH/AO6iOQcZx5ZwXt1Q++uxdPFJT3DkgckKduX4EygLaZ7t6hDwzHS/zjCR/1NpoOSC37ly3lpLg4bHp4HA96Zl4APNtnPbRhh8vAb4nkxAWpag+lBa329Ioskaw8WveMU5ir9uwnsIuALL6vruJCRcw2zWw17v0/EYcyes+1LeXY+WgfIIa1H/LTRibJUNnmGrR8lVSbQ4gcpvvXztLWkwmndA6ztnXIiZmX81s55jbYyxixSbaZ19FVZO928wHy83RO/zw4oC0iuAf5+OkQcW4Pjoy+424B8ZViJZBbHn39EIxmvhePZzWCe2eP5ti1v88WZaRm/GsvU254xnzjYupD0GK3XN57F0vHPvp+vTdl1jFxF+Mh1Hj9B0AIxeen6MaDM/rwccZ9nmZ6IY6GVqp2nEQs84OoBlt/11Oqd9Z9r/Xp4EpCocv2PmkRBC7GiQKISYf4BzYRbk9Zlr37xk8+iixBHMV+QIW72Q8mXigelnsRbK/nllIQ0bKFySRCQ6BktxoLyJXdE+TuPrcy4ISN5Z5+uS0PF5ad6nQTAo7ZtulHoI+Csse+ljLFc3Gj9nn8D8Z55Ik2UzmmN7I4hHbk57GDPq/lss4+FtNEa11VnYj32Q8wDMWHsyQESYpmPzN9JkK4xb5j0fNP8slj2zomPWjLj4h+m49CgakbZvG3Uj7N9Kz18UhKIJs63LPTNwkr7zQ1iXt7uHffbAgP+8GQSkV2GZOZen724swKA5egO+GRNmfbsuCXR5K/cvwC7ovICmFO4XMS8jP8+uDDgWeHbNVcCP0JQ2LZNo6svki7CubBPay1xzz7MPA+9N55Dz0nHu+4H/mJbvhWn7PR3El5XC8SP3BpsWln014BhcWtdTtmYKjbL9YAMry3t7ur0nbe+fy+I4/2+Kw4QQEpGEOIuBi98fpdxZpWoZ2BxbwmPDaeBL0iC9LyjyAccalhr/Yc4dM9rdCIYB7pWW9WbHQM2vXI6xEsl/DNvYfl/WXo5SpYD/x7BStlNp3lcpX9mtaQy0x1gb61/DTGRHLIcXhHepcqHwizGfi2cl8Wc6h4jk8+vL0rOaXoRlHb2RpvzWBZWzMcD0sqpH0Bg0jwbsT34/YasPUi4s+nbzh5iwOEZX6aMocwD4ACYqPoAmo6dPSPKswHth5YH3An6H9jb1dwK+BvhmrIGDC8UrzHoHtYkEuQfSjyyYgJRzJZYJ+a1sFTrj9hrn7yCWdfRBLJvmF7CsExdLDxS28bxkdRq2+Z/F/JmWTUDyC1znAU9Oy+VUYRnmpuV+7HhD2jagybjzjKRXYuWTT8YEzVHajjeDUDViq0dSFY7T1YDjb1wXJU87P97nx7vrgH/BytXeh10EuRy4MZvvPINKCCEkIglxlvFg5CL6s5Cif80yZSJ50HogBfUXsbW1di4Q+edvwUxpl8GgeFGWtftbPCoFxidov/JeZQHlm8M09it+BfYU1inq/wW+Iw0e3ES2ahlkepbDeWkf/CWsPf3xJREMKma7VN0dy7D4JswnBfrb3rdN132P3gX8nzT4vjoM1Lzs5WxyEHgcWz1d+o7RNe0ZaTFzYIT5o/wCTdMA+YTMLscRJrJ9IXZRYX3gec+FpLun/e5xmKnvB7GMtwuAh2AlSV8APAHLePWSttUB59gqbP+e8fRjQUDaXLD92+fleBIsvp2tXkVtMccEE1T/EOvc+ez0mi+r0nmiys4zXhr3q8BfsJzl5uO0DT4G8zyL54lcIK5CPLOKdaH7ZxqfNM+sW03b5N9hpW4PA54GPClto3fGxPoY73hZ2Ea2r9Qt6yHvEDlitnlGzu1Yh8lPY50iP4yVZn4My2I7VRjPRa8kIYSQiCTEggWBY2aNtfuYYL4ly4JnfPwrGkNbFzricoi4z8wL06BMzMcFaSBFz0A5CpPvx65I7+fyGx8cnsJKF3463Xt20Qrt2YD+mfNTIP6zaeDk+/AiL7Mq7G9uvvs8LPPgGTRXyEcMbxkdB1WbWOnW36XbB8MAjQVaNhekgfOUsil227IrzXcUl3z+bsHKga5EoncJFyg+h2UUPQwrH/LsmarjnOAC6GlMxP024MuwMqrbMYHwblg2YdxfRwVRpOv/udn2n6fjw5XMZiAtUkZsLGl7R9oH709TCl4SP/P5fVLYRyfZsuo6b0yTgPS3WAfCyZKKSD6Pz0zbT25+nc+3+yGtAa/DMngiLrq4CPPZdHsTJoA+EBOrHoR1gbsHljl3JE1zbQfzciodg27CRKxrMaHrCkwIvSHdrsO8tCLR48jnUVlHQgiJSEIsMOMUQAzthDShKWdbhrIZ/4/fBdyF9kyHKgSzqykgegHW5cSzPET3tuHL8K7AU0NAXCq7iX5IJ7EsJF9n+9FU28XMdcwo9KdSML/JrP9HSVjwAdb5mP/FT2NX/n15TRb8+OJX28GyP74F65B4CU2mxgrDPNl8W/Ntax34S6wr00fSflst0HKJJth3SQO5Ce1+bEPFpLgcfPv6Rcy/TcerdjzL9NVYxtpPpWW3OVDsiWWYd0i3XBiJ2UTxPNkliqzTNCH4DaxM9dpw3KgX9Jzr29mVmKj9S1j26Qrdnj4uGKyH5ysdyycvY1vBLjz8XDpHL1MZm8/LOK3bI1jJmXsBjnrir9V0fylW+hUbUeTCsot5p7AObp/EPLaOYD50F2O+SRdjFxOPpvcuwC6krdB0ePP9ZwMTSE8k0ejWFBP649vS7dYkKJ1qmZcYG0SD7FLpohBCSEQSYgEHeUcZ1nmjSkHOLUt0TNjA2uY+hdkrfG1X+DdSMP9KZrOQFMwMH1A8GCtP2ugIiOPA6kbMu4Z9OPitaEoNLsa8Kv4tjeFpPtisCoPeaQroXw38DHbVv2Kxy5WieDTBMtO+C8veuE/6TClTY4iAFLefzbSfvjctZxcEFklY80Hyw9Lg7DTDs1PoGYz7QPFPgd9l9mq+KB+jvDPU72G+bc9Jz12YrAds2y785Pufb89tpUCl/+PnnGPAr2AlqrcEAYkFH1B7XPAS4IeTCDGlbLBdZ8e68YD9Pu7zvi8dw0qBL2N5uw96ZttjaUrZ6p793beVd2Mt72Fro4C4zGNntugtdGu6XVH4rdVwiyVqfr7xixouJvVtl6MQB9TMeifVHbGBjmFCiDN6QBZCDA/83JTyaEcgl6ekH6cRkeolmL8Ka618ZxqfkKolSPUrnFPsquoNqD32UDzz4zxMsBuHwXKbCbA//jRmBrqyz5Z1lebfBwo/hXUHdAElz0bJSz/c/PQQ8EfAfwM+zmJ3YPN5dvHogZhXytcDD88GNivMl43Tto+7yfgKltVWL9jymKZ1+ARmvU6GZl214dkMb8Paoq+znCU9Zxrv4HcDVhZ6N6ys6gSzWRd97crHdDcN6FqHVRiMH8Ky6H4B80HyzLyNlukt6rHu4+m8+aM03cBK2+PQbb+0PL189ecx37Nl9P3K/YaenbbBmllRre7Ynl4BfGKO88CU2Y5ro0Ls47+zkW17Q879pfNX/N8qTxNCLDQSkYSYn1WsTKYU7JauCN2agu1FTzV2b50nYiaqnjreJZR5WdGbsTazMe1eDBvs3iEt8zoLMPMr0HUQU95O03Fsv5Sy+WBgHevU9LOYGa+3oe8rZ3L/lglWIvLrWMbWonZgq8I52EtzvhUzDX9aGLzXDPc9omNfjc9dsFrkDJzDwCPp9jxp26faBoV+PP4xrPRphf1ZCroXeFnQR4D/Byttezh2keQAW42Ndyoa5Ot0Pe0H7m3zU1iGoR87lmk91mGe/jjt9xcx6/1Fx+Oh0/eLXp6tVS3hdhc7lm1i2alPYLaUrS228q52N2EeR74NzZt12RbPxIyjvvVUyjBbhs6gQgjRegAUQszHIdpFpFLgccsSBLgxU+M7sKt8kzCPpSuj8SrdX2FmlOpuNDww9mV6b6wDzBCj01Hanl7XE9wuG6tB1PhezMT3cZhQ5mUeeaAeb+s0gtrPYCKSC0iLKJSM0v/1K9jPwLou/RomIE3DAGmlML/zbGcl8+NF9oTy/3gxVuI5Zbj/XN80x8D/wkRvCUjzrxf3QXor8EOYoHRe2lY3d1mkiJ21XDBfAf4E+D5MQPIMkWU0RPf5+ygmyK1m59yd4qLfHwH/neaCUL2E211NY3z9OOAB2TJsKwF0r633YF3N2OVtdFq4TVpu+eckIAkhlhqJSELMP7g5H7tKPh04gLl5CQb7Hog/APNDWmHWULtqCVLHKTh7cxhEKDAatrx9cHx/LBupyw9pGtbDDVhb9v1ShuOdlM7Dugb9D+BezJZ3tO2L3tHpENbx6ceB/03jHbSI+91K+m+ngHtiZSb/B+u+dpTGOHeV7tbmdRigDPFnix5mp7PluIjH2btiXZAmuxCreIbkG9L2oU5s21+Oftx/HfADmLfWeTReRfk2t12BxTPmvDz1KqwE8cexMjAv+112IX0D+L9Yh8QDzAqb9Q7W0QHMp/Bn0rFxWc3joxBeY4L7XcP5c4h4/BbgmuxcKoQQYocDGSHEfFyQAjQGBns3s3tp/nstanwTZuLrA7eqJaDzAcIY83T4OMuZKn82B2N1Gnw9gtnuWW1CnF+9/CRwPcvvh+SGuutYNtZvYybaR5PIsUJjNFsqF/BsnUNYFtwPp2lMWFwByU2sN4GvSIPHn8PE29M03i5952a/4u1mrlXPdhbxttKLOmAkrfeHYKUoQzKRhgwkj2HGwrftYIAumuOQC0nfl+4PpW33FI03WbXN6Z9O+/bBNM1XYub6v4qJ6HkHtmU+B1SYWfMvhfnf3Oa+41kuBzDB9EeSeLLMoqlva+tYyd8T0vxNBiwLP96+j6aUTSKSEELsUhAvhJhvgHOExsukb/AyxerxF/04MMG6X31lCtz7rv771egrU4B/CpWybYejmO/LEMaY/8jbmG3dvIz7kQfzG8AXAf8f1onMhaGVHoEgGuy+G/h+rMyFBd0OvePcBpZ19tNYZ7B/FQbNK/QbZ0/C4PlAEkauYHjJF1hWwk0LLqQcAh4dtvEhnai6BupjzCPrzWlgqePUznAhaYSVlX0/1rnNMwp9m97MxJKSGOzvb9J0bzuUbu/FTKf/fTrP+HFwYx8tS18uL8bKeA/ReJZVA/dTN8924eSfgR/EsoSXWUCqsvPFI7ALDvG40LZs3CPv/exNKZsQQpzTyFhbiPkFl6PpPpYfdWWP3LgEx4F14GuBhzLbCaXNONwNK/8K+LCCs20FxgCXYK2K81bZpeW+gmVRvGvBBYC+effso0PAv0sD0AcGcWTcIgZUYXBQYR4pL8Q6sL1rjgHX2di/vDTnscBPYJ3XVjHx1TOySt5FcZ58UOlZkG/CSv++ADMZjgP7Lm7DsjkWmUPhWFR1DACH+iD9E1bGtqgeWcuID+JXsLbxP5X2w+9i1hh+nVlzdLJzposEa+G9dwMvS7f3hf1owv4rQ3TPt3Xgl4F7AM/FmnFspv295P3jz12MX0mffTlW9vdhmoytZcW3D992ngLchWEisB8v34oJ7SDxWAghdjW4FUIMD2jGmOFr24Al4qLAIotIMe37eViW1SbtPjSxI9vNwN+nYFcd2ebflgDunm65H1LdIorcBHyI5fSecnPsdeBBWOnat6bB46n0/iib/3w5uLEvSRT4H1i5xiJ2YHPBx/2HvjEN7h6T9pVTzGYe1ZTbVMcSFbDOfC8DXpq2hcfReCwNOaffDFy34IOqw5ip9ibba28el+dVWDex21heE+ZFPo5tpu3uFszE+c1YRutXAo/HMpOGcC3wTuC1wKXAv4TjhosC+1X8c5HtxrStgglJpONHFIfjudbPxYfSa7+PmWhfzv4wjnfxzLtzfgHmSblOv4DspdDvxTJ45dcohBC7iEQkIeYPau5YGNwvayaSX6l8OvAo2juxRTZT0PoimqvEykSabxvyq8/3o8kEWx2wHK9Iosnqkg0Q/P/WmBfQj2EGqS6mRAEpbk9RYNlI4sLn0kDp94CTLKaAOUrzdBozz/4+4Hswo2gXlQ7Q3lXIjx1RPLoM8x97GfCB9Nm7Ag/LRJMhg/WbFnC5xWyLu2EZB5MgIswjJE3D4PMnMdPiZc/KWGT8wkOVttPL0nb6mHSMuxcmlh9J27Nve7elY9plWJeyD2Cin28PXoq13wf/LoCPsBLxH0jL5Ntpyrfi8SGP3d8J/Dnwp8Ct7K/Og35+fGC6+XIYtxwTvHnAWtqWPhyOyRKQhRBiFw/OQojhgd4IK0Ga5zuLaqwdDbK/K81XHAzUheDVr3yeBJ6P+asoC2l7HMKyLeKglxZRwcsnLwufXYZl7qVap7GMhP+A+Zvch6YLWRRT2rJx1tP3LwN+FnhBem8R/T687GYD+GKsm9SXpPdO0oiFdbYfxpbm3l1pBSs9+1tMQHpr+s75aVpHmM2MbMvaiYOuK2kyujYXdJu5f5r/43T7RLXNq5fA/DZWcrtsousyEsvbplizhY+HY93FaR9eDQP6E2n7vj1MZxz2g3NtnXmMcR1muH8p8Czg89M+cWEQVY6l5Xsp5hf1/rD8NvfR8lhJx9In0XRlg/YLd176ezAtm49r1xRCiL0JdoUQ8w1wLgpBTD7Yz4PBCXZlcFH3fzerfFoI1nI/pDiw30zB2T9i5QYVMtTeLoexK/QUlnXcpqY0wt3HWra3RcSzi05j/jY/iZVMHqDJPhqzNaMvDhA8C+G8NCD4ReD1meCyaPuUl158L+Z/dN+0X02xq+OlUr24f9Xpc6exbI6/TvvbCWY71k2wbJ17hWNT3THAX0mD9U8N+PzZFCIO0mQcRPPceRqBjLCyqv/CuZPNsiiDfi9BXAmvnQSu7jlWRI+f+hxefnXYZl+bjnf3w7ySjtCI8rcCn6Hx+xkt6DFxp/GW77tPwvwoJ3SXuMamIG/AREpd6BJCiD0IeIUQ8wU1Fw0MSEbYFcNbFnTg711uviMFqLEtc9sVPn//r2jK9BScbY/zkgAwZPlVSUS4fEG3pfy/uiA5Ab4Ma63+VGY7kVUd25iLJOP02b8EfgXzABqFweYicYCmDfWPY92Rzqcxz15ha8ZVFE82sIwNMIPiPwRegpWfgQlLnp3h835vrFxuEgaRdCzXa4BPLPg2tIYJb3XLPMTtLMe9Za7DvGWO0WSGiTMrhmyG8+A4rLMq28/rsL+LWSHEz9GfCPttKc4YZ8eF/RRvrWMZSI+hycIadZx7PIvzGppSNl3oEkKIXUYikhDzCy8XDgyiqzRgvm1B52MTy2T4kjAAHrE1UyJmSaxiRpVvCwM2BWfb47wUHPd1oPLXb8NKkVjgZR4FpMNYNs5/xMSy0+H9NqEydmA7hAkwv4kJSDewmOVr0UD7XsB/Br47vX6K2fK1klm6D7YPYX5Pf4n5m7wvvX4grW8v/1ulKSt9eBJdvEyuj8sxIW6Rt6E1TNT241SXsF065k6xjLW3Ix+kRUDnh+0vNz/HtgnELr7t123cj/fPxMr5YvOEtuXhmVyXolI2IYTYMyQiCTF8oOgDuItoyivyq6o5J1jMcjZvL/7NKTibMtt6nmywG9tl/xFWmqBuJzvjAuAOzKbf07L8wUSk61jMMiTfNkgDmkcAP4oZw/q21teJzF93Ael6rPvab9MYaC9itoILSA8AfhX4epqMoQOF+XW/nmn6jLc2vxT4deAVNC27fXnWhQHmPYHHZtNvG4z6NvPBtFwXOTvnMGasnbeFb/M+ioww76jfQz5IYn/gYtK5GHP5fv70FHdt0F3W6g0rNjCfqBtQFpIQQuwJEpGEmI9DmC/BlH6j7BoTkE4u4GB/MwVlz8UyYjYoezz5a97G+XLMo2EdZSHtJDAG83fwbJshfi+3Y6WRi9hVK5q5fg3mBfRkmvK1PBunLgwUXFQ5hJVu/CKWkcOCbmsVjT/Jw7COcV9BU1ayQvmquXcNc/PX29J8/iZmHA4mPm0yK+7mvkCfDzyOpuyvS0RaTceiD2fHgEXcLy7CTP5dXB3SlMAFp48DP8Osn5YQYvlwMeiOWCmbH7PasrL8uLqWjgP/QmPMLTFZCCF2GYlIQszH+Zjo0leC5IOXm2kEmkUZ0HhmyNdiGSMTykbaZAP8NeDPMCGp0qawYy6guUo6HjDAvp2mpHCRAn3S/7oY67z2/VgmyUbY3vJ5ycu7fBs8BLwJ+AXgNSyucXssYXsE8BvAF9FkDY0L8+yP19P7B7GOSr+JmWefSMvKS9doOW5M03Lyq/N9pWz+/SuwUlRYbPH3SDrGuhBX9ewXvh1tYEban9bAUYilZ5T24Wdi3Ty7LtzFjOkR8Doaw3EJyUIIsQdIRBJi+wOcIULKjQy7kn4mA7MJVjLyLUnIyI0qcwHJhYurgZemwa6ykLaPL7fDhUC4K0i+LQuuzyaeheNixzMxAem56fnpHgHAp+Hbl3cd+2vgl2kMtFnQ7cwzkD4PK0F7Bu0CUsxGOo0JQNM0r78OvCNMc6NlcOTf93X/eCzrKXqmtLW79yv3H8AykRaxLDAKQofD8h0iIPky/8t0UxmbEMtNPG4+k8ZCoOt44D5xG1i29K2olE0IIfYMiUhCzMdRmg4hVUfw4+9dv4D7/Drw7DQA7jOp9EH8GvDHWLmNspB2h0NhOVc9y3WKZSKxAMvfRZJ1rNTgu4HvwdqyewnWkGwpF5DcGPo3gV/DfCzcs2cRryK7ePYwGgFpPexfbZ0No9fTb2G+PTcw633UhQtFhzHfpfvRlAq2bReezXMcM5o+TWOiv6is0Z2ZR3aMHQPvAX4uPVcZmxDLjQvdd8FKdl0c6jpPepzyL5hYXrG4PnpCCLH0SEQSYjgVdkXMBzF9GUY1lom0SP/fB13fipUfTej3QlrFukYpC2l31oFnh8xz/J0kIYCzOEDOg/IvBH4AeE56/VTatlYGzo8H/Z/ExKM/oMkqWVQhwMuk7oWZaD+DRpAZUzYKjwLSh7BMq79O7x+gbJzdtvw3gSemZT5kH/TPfAy7Os+C7rt1NoCM+0pbdzYvA70B+EngKhaze58QYj484/LJwL1pSupXaM+49NffAHwGCclCCLHnAbEQYtggZ4wZvsZBXUkgiFfLbl6geXBjykcDTw0DrlFhHmK77BXgJTSmv2J36PLUitudiwfrLYPuMxXUu9HpEeA7Me+jh4T/dmDgfuRG0KvAqzAB6bXhnLSopUhuXn0wiRZfQX8GkndWOgS8GfhPmOeTT2t9jt+usUzIbwPuwWwWUtcxq8K8kC5jOQTgE2wVEevs+ORlfBPMgP01lMsBhRDLd170/fxp2IW7Ce1icjxPbgDvwkq/F7WLqRBC7AskIgkx30D6kkLgUhIGnEUSkVwU+nYsTXyT7pK8SRqYHQP+NgVm8hjYGXXL43m+1xVM78U24+LjFBMg/0PahtZoso9We6bhwqSXr02A38Gyea5M5yLvzrbI+/8GlsX3bTQC0QHKZaEuhKxhWUA/ghlpr4b9a55B1SbwJcBX04glpe0gmpWvYNmQ/5S+v8ilbD4vnwVuwpoY5Kbzvg25D9Rvp5t8kITYP3HWJnax4vNpyodz37d40c5LqD8NfDS8r6xEIYTYw4O1EGL4IKcrEyn/7JTFEZHG6f/cA/jSNJiMWUi5MOFX9VaBl9N0dZIf0u4wj2DigfIoPD8T27pfZHDx4XmYj8/3pPc8E2Y8YHoezK9hpVU/jokqLiB5edui4iLFg4AfSgOcDfozkA5gnYJ+EBOQDjC/WObZWXfHzMvvQCPw1j3rsALeCLyaxS71ivNxFVaScggr4TydlvVpmoy3FeD5wH8Og0VlHQixP8YlU6xs9350+zb6scOzW9+IdY9FxwMhhNhblIkkxHzBzYU9AU3OLQu0r5/GsijuTdNdLs+milkjPuj8W0wMUxbS7rLeMfjPA+cRVkY1z7a3XVwUcqHjScA3A9+FiSfeNWt1jgDfM5VejBloX0ojVC26ABDLIn4QeEQSNca0e3NspvV1KSaWfYit5Vb1wHXh5XA/inkwxc53dc+g6hjmZXYTi2+o7cekY8BvYILdIwufuxXrwvZLab7kgyTE/sGPqc/ELtq1eU/GGMYvsFyKeaTpYpcQQpyBgaUQYvhg8ugcgdA0DXgW4X9PgAuwrk6H0iB33PHfN7Cskbcwm4Wkq3u7x/EsaM7XQRRoVjEBhz1cB14i5OLRQzED5+dhnchqrHxtZeC2ME2fWcU6kv0uVnrkHclcbFn0gN87Gn4h8FXheVsm0AQTkN4N/BjwAUzA2WxZv23r3kWqTax88F+n3/VBU92z7Fcx/6W/pxHrloEpllHw/cBPYF3/zsfEsw9gotjfYB391H1JiP0VY01SjPJ4msYDo45jpWfKXgt8JJuOEEKIPQyOhRDDA5yjAwbPPgBcx3yEFmUQ/FXAg9nqr1PqeuTz+0dYZzZlIe3uduQC4yZbjc3zx749XUSTdbGbgl7ue3QnTGz8VsyAHUw8GiVhIv6vqmX7n9AYbf8z5n/0gvTcS8Pq8PlFxUulVoHvxrqylQY1VTbfV2Et59+dvlvKturKJIoC0nOAn8WyIE9h4m4XPqi6HvhjTLRb9Cwksm1hhAlgHwUejolIJ7H23d7xUhlIQuy/Mck65oX0gJ7jpT93n73XY50+hRBCnKEDthBi+P5yhOFiymmabJOziXdY+zYsG8m9kOqCWEEYNH8qDeQ2UaeT3Rwk+/K+CSt3vCCsI1oC5wq4G3BxGkTvRpctF49iRtBXAt8BfG0I6F3UGBeC+NK2VifR4jgmQv425oPkmW/L1EHLTV2fADwlzGMpC8nLK04C/xvzIfKMq2nHdhDvo5H0JvA1wP/EvMxO0t8BbxKm/3yaLKTNJdxPxpgA9s+F4/AUCUhC7FeejTX/mNKdqepdGsG8525AGdNCCHHGBsVCiOEDygs6BtA5t6eB39nexydYavijM/Gh6hiIHgT+FMuoEHvDTcA1WIbRkCyRu2BlZW9gZyVguXgE8DjM9+jb0u9s0HReW8m+64P8/D9sps+OsLKC3wR+P73nZQnLFNzH+ftazEuslDlWh9sBzIj+L2mMt9tK9uqWY4ybjH8t8L/S7x6n8cRqE/JcrFoD3o6VD/p/WLYswujr5FlZblauLmxC7D8883IVE+3XaLqytZ3vvHnBMeCD6TWVsgkhxBkaYAohhnGYppyt7+rYGDOjPtUxYDwTuMfNt9OYVA7xFzgOvIrGd0SlbLsvTtyGpd8/omX7iFlINZaF9GwsM2O0zW3BA2wfiN8faxv/vZjIWKd1Pk5BfN2yvVfZ9u7B/ATzq/ldTOzy31xfwvXkJX5HsfKKA2l/XmVrJpELHrcAf4WVgMbBTN2y/OqwT/r0Kywb7JexDKQTNAJS2zqApqzjBuDXsFIwF++WlYkGhEKcE3h56oNoStkq2kuH/fiwBrwV6/QphBDiDCERSYhhg/46DSYvoF9E8sHhDWkAd7bSq30QezfgWTRZDv5eaWDrppYvBD6uVb8n+HK/Fbt6+jWUvZDy9bIGfCnWuepmhvncjMK69gwXMNPsp2PeR1+cPnM8BfIHCsJH2zbv/kzuA/QHmIB0E00GzLJmjrgA+2jMC4nCOqqZ9U16I/DO9FqXj1gsJXWj8lPpGPPvMUPpi9I6WetZB26EP8ZKaH8HeBmNmbdKO4QQi46L9s/CfPnaLqyUjqOvB65DpWxCCHHGkIgkxHCOpAHd0I5S13F2M3jGaXD5LVhGQzTMpkUQcOHpL5NQIUPt3Sd657yPxrR6Svmqa/zew7BW7/9v+uxaEApyj51puJE++3DgacDXYd3GXLzwLJZSkN7mfeTZR2CtlX8TeHF6vozlazm+Lh6MZYH5ssgFpLje3omVKNbMCkWlErQxs1lajwZ+EPiusH0c7BlAefagn8//GhPxJiiDUAixHEQ/uC/EjPQndJcBe+nuSayDrAvpylwUQogzgEQkIYZzAf1XuqYh0LmOfmPIvRwAT7HMhucA52VBWd3y31eAD2EZMhW6sreX62eCGU5/DhP5cr+dUpB9CPg+4NPAn2CZJ33H+Ptj4tPTgGckscLFow1M8DnY8bv5NjJJ0/W2yi/ABKRPhHPK+j5aV3dKyz0X+UrZY59L6zGakMeOY37v2UMAd8Q6J/5gWjcbzHa361ovkzCYej3wi+m4c2CfrQMhxP7FL3g9PJ2roHxRJR77NtNx+b1YExAhhBBnEIlIQgyjovFDioPD3NjW76dpMHc29+11LOPkYdl8tIlCPnB9fhIHJB7tPddi2Uj3Zlhp2ibW6v3XMe+IFwFXYMaintlyNE3vvsADMfHo0VgmHZh45ELQwWxbbjPO9syjKgkWU+Afgf+b/oMLkLGV/TILkHHeD9J0TGsThKNQVIdz64RZMTb6UV0EPBEzM38uVg53gkag61t2vk7WgPcD/wkT8laRgCSEWK6xyCbw5cA96W/+EY+5b8DEexSzCCHEmT1wCyG6cePbi8PgraY/q+dzZ2kwHbNWvhXLoGpLDff/5m3Lbwb+icbgV0HZ3m1TFeYd9GrMF2nouvXsof+IeRq9B7g+Hc/HWHe1h6RgPLaLPxGO+yst226+Xcf29J4Z82HgbzEB6eq0b7ifRSnI3w/rKpau5UQD7S/CRLXPtUxrBNwPeAzwZVgG0p3C+jkwcL/bTP/lIOZd9qPAO8JgTAghlgEvyV0DnollTW/QCPJt5dR+znkL5h2neEUIIc4gEpGEGMYIywDJB8d1YbDpQc7nzuJ+vYF13Xo0s5kheccvf92Nm19CY6itVrl7K0x4EPxW4LNYWZO3OO4KuD3jZwO4T7q1CQ2naMoCDrRMrw3PKnJj56uBl2K+O29Kr63SlLjtt/XjeObWalhmdeH4MMXEwJuBP8aMxt3v6o5Yx6GHAk8FnoRlIkHTAXFt4H/z9XIQ68D2g8Dr0v+TkbYQYtnGIRvAo7CLHxRilNK5bQ0rvf8o/Y0MhBBC7MHBWwjRT4WVA7WVspUGetefxf87Br49DVSjL1Pdcu8B299hXcMqJCDttUjhAe9labn/EJaN0iVWxPU7wjyRpoXtsUqfWWG2E1/ds43HLm4H0ndvA14B/A2NcfZK+uzGObCurseEnkM9+5tfHf9e7Ir6h7Eyw1VM6HsIjXA0Tes6dsMbgpv6r2FlkD+MlXPsByNzIcS5h/sefREmtpeaRJTOnxXwWswfcEjHXCGEELuIRCQhhgc6F4fAppTRE4ObDeDGs7RPbwKPBJ5Mk03UVcq2mb73UezKHigL6UzgGULHMR+qb8GEyglNGVoXFbNZS3kpmq/fUmcw/+34udw0+zTwZkzg+lNM9BiFbWO/CxY+f/+CZYpdRLewNwrL8AHpFpkwW1K41jO9fH1u0gh7r8c8kN6BBCQhxHLi2UMrwFOwrmxdDSbyc9fb0/lzpOOfEEKc+QGnEKKfEU0WwZDAaAO4JRuMngm8ROqbacqj2v5jDOJGWJnS55C3wJkOokdYVskfAD9NI9ZsZ1q5CDHks1OaMrqDITh/UdomrkyfW2XWGHq/413W3o9liz2iZTnmIl2FCXAutFVh31zN1m2XgOTTm6TbwTTdv8G6sH0SE6LWtb8KIZY0rtrAynwfPPA77t94FfARVMomhBBnBYlIQgwPdi6cYzC/Dtx+Fv7jBLgD8JVYhkJbFlIdBqgrmI/LK2g8XDQoPTNM0vI+iYlIT8ZKodxkedwjNtCxbuuO98BEEvfC8hb27wdehXn6fDR9zsWjjXNovfigZC2tm7dgRtgH6TbVr8K5dYX5yyz8857VtE7TRe/TwO8Cv4NdffdsMSGEWNYxyAR4BnA3ZsXzrnPmAawBiJeyKV4RQoizcAAXQnQPJus0kD46MGCp0sDzNGc2q2ecBvrfgHWA6muTWzNrqH1Z9p44M3gm2JXADwB/gXXv8myW1TlFiK71Nw3b8MEQlL8PeA1WVvfu9Lr/7rlo1lyHeR9jWVlfDTwdE3bck2pKdwZYtY3jzTTsuwfT40uBX0kDJ18369p1hBBLHltVwNOYLWVrE9+9IUWNNRO4GWUhCSHEWUEikhDDWMP8auLAsEsguiUERGfCW8j/yxpWynaIJgup6hisevnbS1Cb3LPNCDNj/jbg91Ng7UKGC00VW72M6pZtMnod1SEA9+P+bZjfzz9jIsl7svPCud7pyzP1VoErgN/CzLHvjAl8uWl5m08a2XEjirsxo2kavued2q7Aytd+GyvfWEvrZUO7ixBiifHY4x5YF9lxiFm6urKtYp1CL2PWn1IIIcQZRCKSEMNYA84Lg/2u7J4aM9Wuz/C+vIG1D39kNnAtpYi7Ue8aZp78zvTaCF3VOxt4RssYE5K+CfNH+gqssxc03jjTsB3m2118HEujVsPvXJnW92uwEsZPh+l5YK+gfGvJ5wuxkoufx0z2XcyJx4O6MLBpK3nz9eEC0oimU9s1mHn2H6f1RHpP/kdCiP3AKB1DnwbcJTs2dl348sYCl6OubEIIcdaQiCRENz4YPJRuQ4KWCripZQC5l/8T4HlYxlReZlO1DHAB/hxrY64remdftPBONddgpW3/ADwX61zzAGbbwccMoyhgeKlV5EbgY8Cb0u11NJ5dK+l7ynAp71O+XFewbKRTwI8BD0rvb9B4W42y/Szf/6bZcSHvsPdJGlPzF6bXVmn8kYQQYj8dX78QuIByaXD8rGdO15iIdDMSkIQQ4qwhEUmI/oE9WBbSgcKAvcQ0DdrPFH5F7z6YKbNnJcXSpzqbJ28jfyVWzhS9CMTZ3d7ch6cCXpluzwD+FeaV9DDMPP0w5S5uG5iIeSOWZfQpzBj6TdjVWzJxYqL13rnvk9aJm2X/H0yQ+yHsKvods89NWwZBMTNsHN67Bfg48Dbg5VjmkV9x931Z60cIsV/wrmxH0jnNj3OjjmOxlxZfA3yAJnNax0YhxF5R7fD9tpiymuOz241b9xyJSEIM4/ww6O6rw58CN5zB/+aG2t8I3DMMQHPvnPw/rmEZD1edrQOQaMW9IbzD3qXpdgnwBOCBSby4EMuQcwHjVuwK7WcwP50PpufxmO+io7KOhgUQucn2Gia8vhf48nR7JObtcfGA8+rJdHy4Mg2G3osJfB8K+/OB9HvKPhJC7Dc8ZnkCcO/C8bYqHIe9K9vb0vlNMYsQZyYG2s5783xmnmnU2/zNeY8Tfd2N+5rY1AP/z9DqlqHvx5LgaRjv7clxUiKSEMO4kNluTHXPoPNMiUj+nw4BX4d1c9roOeh6WvhJ4MVYWZNK2RaPOokI7mk0TtvVP2zjOO/bySSJE2J7gYR7Uq2m/eb56fbQNCB6HHD/dLxYC/vVceAYJth+GvgoZmp+RZh27IY30aIXQuzzgekXp2PltGdAFrM738TshREhln0/2I5w0Db26JrGTjNh6o798lyNCXfjO/Ue/GbOmD0QkyQiCdG/845SoOOmw+OOz/oVs5u2eSKYF88qeRbWOSqaLrdlIW1iYtMrabIf1CZ3cfGW777trWTrLA8M4pWSSfiu2FmwF68cbdBkJU2Aj6Tbn6RjxQVYCax3ZzyOZYndWjgHj8M6kpArhNjPjEIM8uR0DPXjadtVeRfuTwLvo7lQpuOl2M1z/G6/1ze2yOOK+Hy6ZPt0vFWF10YhPo3vk7036vluHufm342Px+FxKT7O16F7io7T8WYVy35cDbHaODx2i4P4W3ncnndIzmP1vJlAHWL3Sct04vSm4bMb2IXnUynmvAWztfgszYXJXT1uSkQSYtjJ5aI5dr5NLOvgTJ30VoDvoN2csq2N+F+kA4yCseUgnljaghetx71b9jm+LmKm2CTt+237vwchMciQwCeEOFdYSQOdRwP3C8fCccd3Jpjo9CbM48/Pf7rwtb/j7t0WbobEunXh+ZmKq+oOcabquHUJN+Ps/fx+nN1cGDmQbmtBRIn3pccrIRaKr61kIswoPK9a/kNJuIlCTy4WjQrTGGefrVrGR/HmotAyM8EEpKsxv823Yl2438EuZ7lLRBKinxFmZJyr4KVMH89Euu0MBWMbwOOxK3qjMKhtu6LnvgIfwbwFPNNKwdj+EDbEmcfFoI0swCkFolNUqiaEOLfjKYCnYxfnatqzkPL45J+B67QIzyrzijtdmR9DYpxSpk59Fua5TZzpEjBWKGewuPCyFm6rQbiJt1Vms11y4SX+n3z6qwURJ/4ff38t/dbB8F9WM6FnkePfesB9NWCb9Qu1m2E7qwvb4qLuj1EMuwB4OObX+fXpuPnzwB9jmUq7NggVQvQHPZcwm+XTdTDZoBGRzsRB59swk+XJgJO0B2y/A1wrMUKIXQ9sJBIJIUQ5ltpMA9SnYh1GN0PM0pbx6ULSe7CSNnVl294gsy8+pDAgrTsG7lVhoH0mhINc1MlFllJmS8xwKd0OsFXIia/745WW12PmzqF0fzjdHwzvxftFGoPHMrpoyLyZfaYkzNRzbGNt5vmlzwzdVvPfbBOkqzmmMxr4+9Wcy3e771cDP18ze2HT1+GFwH8H3gW8k12qQJGIJMSwwOdONCmgpYNcfLyOme7uJV46c3fgK8LzLl+BSdrnP4P5Ia2jUjYhhBBC7D3ele3R2FXy0gApj6c204D7CuDy8Pp+zZ6uBgxSh2ZVtGVR7FbMVxfWr2ewRJElZsTk2TNdmTS5mBMzdkr3a4XHMcPmICbsHE6PD4XP7XUJU124rQexpm3Z1gPEliGm2kO2t9Lj8Ta+u9P/McTUe+gyrzqez/sf+6Yzz36dz9NuTM9f93Ggr7tNTHw/Px1337VbxwCJSEIMC3wuZqvfUJvSfZozIyKtA98A3DU7qLUdrKbpZPmnwDUsZoqqEEIIIfafMOID9WdhF+bco3HUMrCq0wBoDXhLilt2UwTZjXnarQF0qXxmL+a15H+T36LfTS7kxOfxNRdpDmKlNN5c4nxMrHEhJ5ZL5b46B7L/sdsx6pStwpo3yoifKQ30+0S4qnDf9VrcH8Yd4ka9C9vo0GnM81vbyRQa+ts1ezM+2Q0BCRZ77FRajlGg9e1usgvbl0QkIQbuJ3eg3ZgtP7icwlTf8R4FO57KvYaJSIfSiW/Uc2AZp//20vT/JCIJIYQQYq+pQpzyFJpSti4Pxxg/vQ8zi93JgG9Ils88A7Vc+NltSl46McsneubkPjyegePZN551E8Uevx0Kt8M0ws/h8P1c+GGXlh2UM6XWWz7XNi16BsW5eFMyqIZy5k09xzZVM1tuWQ34b3slTNR7OK2u0rGdztMQsafe5nQW7ZhYb2O51B3Tidlp7tE7wQTdy4G3s0sCEkhEEmLIDn4Iqyed9hyU/GR3AstG2is8JfxLgYdmJ9m2/+ctdf8B+OQenWSEEEIIIfKBj/sh3Rd4UGHwX4qnpmmcchr4YPr+mK3ZS30Dqhif7UXM09ZNaog/jws+ebZOLvQcxrJ7zk83z/Q5TDnTxwWm7QoGnpHjHn/+fCPd2pZlPUBs6crWIXuvy9umbyBcd2wXfSJD23zUA8SMPu+oM9VZt96D/bjumMe23692YR7mET3qOeenGjC9agHWS93zetzWXCgap2PCbcCvYN3aqt088AkhuvEa6riDdhlX30pjRrfbJ4Z4Yv124AiN8WTf92rMmf8WlIUkhBBCiJ0PLOkYLPprB7ALbE/HvBzpGWD6VfRDwGuBD7E7jQtyg+W89XjJsyd+5yAm4pxHU7Z1PrNeO26ufJBZcSdm/Ph7Xg62nfFYFHtyv50plnnelvkzZD22Zeu0fadu+UzX6zvd5obEvdvJumj7TlvWR9f/24n3zW7un3shYgxZtjsRYXarI1+1S9/dKz+xIdOvB+5XnrUIltF3GfD7afzn4tKueMpJRBKi/+B1fgoAhgQ9YCLNXtX0jjGB6sHAM8LzquPAvpn29Y8D72Zr21whhBBC7O94ZqcDq1I2QsWwNtgbKe54VhJgvBFI16DU71+d4qoLaEqFYglX7qcTPXY8c8dFniM0WT0X0GTyRG+f3MzZBSD/7E7LuVzk8cdecpIPIqeF1/JMnLaMna4OU/N0lKpaBq9DtrG9MPPeybSqXfqNId3D8rK2nQoZfaJC1zrajmg3tJtY7OrWNTaadiyD7XYuq5kvo6htW6j2cDvqWyewNbOu2uH2sp6Olx8F3gr8DdbZcpQdV3aMRCQh+jkvBRRD0x73SkTyoGATeB7m0zSl3JEtPp+kYOj5wE17cEIXQgghxO6d6+cduLRlBHQN5HcjDqhb4hTP7vHsnePAY4DHp7HH5gBxw+OuZwF3ZNZw2QWdQ5gYFMWhmO0z2oV5i8JPzPDpKunpW4dt5VuRccd7Q9b9bqzPeYWgUvZPdQb2jy6BBWYFna6LqFWLODFtWVdVx+/Wc+yb82yL8yyneuC0q57lV9rH657teidCzblCFJSn4fEkPJ+E55PsNS8vPQXckG6fxJIG3gBclX5nJX1+V8d+EpGE6Of8dDKfUlaM8xPOXpWLeXr3EeDrMGFok3YlPnoK3Aa8BBlqCyGEEHvBTjt2dQ3gp7v8P6M3T36fe/uM2Nq9yzN0Ymeu6OfjpV3u23MN8FjgHsxm2HR1pfLB/rPSrW8wlmf5bFDutlUNFBAio2zZ7dYgeSfZITspCystj3qHYkSb2LHd9vNd/7ettKemPTNryDYwpd3TqCSw1HMu177MpGrgdrlocXwutMblOGVr9l0pIy8XVUrb1CR8Jgoq+bS6ptv1mXqA0LOZ3U/o9lyrs/88Sd9dT/cuBvlrG+k+3k5n9/74FFYmfBvwORorFWct/e7GXqx0iUhC9HOExtyx62TrB/qbdunknuOG2l8D3J+tolY8YI3CAXcNy0L6RDi5qpRNCCGE2HlpQ6kt+175IeY+PVHYieVYB9hq0uwlWd6Byx8fYmsXr/idA+H1A0FEmmcMsUlTWj9la6kPHQLJKbZ6IXVlPMTbas/3zkRp1F5sp2dj2x/iDdMXI++GYDQNr0+3ua9WHQLNKHtvdJa3gSiYlESPkjCTiyxRwJiE/bEOQsYk+51J4fWNcFvPnvt0N7Jpbob7aeH3JgMFofi/4y3+xrRF2MnFrWnLa3XHZxZ93OSZn6Pw//eyyZNEJCF6TmCjJCJ1XTGIJ6EJcPMenejdB+B5NOpyxdYrMfnJdRP4C0yp3s20ZyGEEGJRBtPbGdSVypJ2g7wlegzw885deVv22F49ikKrbM3+cYPno1gX2QtTzOLlXeNdiIOmYTCbGzfng/O2spuN9L/nFW+q8L02saJi/nKfaoG25TMRk/U1hGHA+/WA6fQJqNWc66Yk+uQ+ULu9LqMgkYsTdctyyAWLPGMmZpzkt83Ca+uF+/VM5InixmYQeTaTeHA6PT+dPY8ZLZvh92OJVC4A7cdxQzXH86qgmezEZ24eX7KufTm+7+vrjK0riUhC9O/oFw046eci0m57Io3TtB8HfAHDumV4FtKbgX8Jn1EWkhBCiEUM3OcdeO9m9k8VxJ5cAPKyrlLJl2f8HAkiztF0fz6zGUAH2ZrpczB7vp3W7HVhgHma4SbIJaEh/8woG8iP6W+3XqX/sRLmazdio7owgJ9HPKkHCBZnStgZ4p/Ttv1XAweabSJbzFxvm2apTKyU0TXKtpPdjINLwklbtkjJWyYXcU4GYeUkTVmQ3/trJ9PzmPkyLRx3XGjZLIhC65mQcyrdopCzKMfl0v24Y71XA0SPIfte2zT69oftHvfrbR5nKJx3zlkkIgnRffAYYwbW+QmxTYGeAsf2QETyA+nXp8B0WggWSh5NAH+KDLWFEELsrgA0VJiAcubIbpZ9RSPnWOKV+/vEVu0u7ng2z3npdn5BBDovE3tie3bPDJpX/Cl5hEzCoHLasizrlpjEDW/jfcX8V8znzSTp8pfxwfVqtt7n7RDGnELL0G12u4bHfZ47Q39vOnBg3TWwLWXrxBKs0RzT3k6cXBcEFBdIYrbNlLKIFUuZfBrRA+ZU9rwtq2a98PqpIAb5/fEgGG2epWNoXEcrbBXoqo79YN59tm2b6xJjagknog+JSEJ0izYVcMkc39ukEZF2879MUpD75TQu+10p/e498Gng9TTtdZWFJIQQEn+20+66pt9MdujA1we3UeDJxZ5xdnPfn0M0rdtd+HGfnwvC7XzKmUAxG+jAnMthWhg8e6bDehik5Rk6o2z5xedx0DgqDCjrgQPK3WgPvV0hofTaKIgHI8ptz7ezHQ8xg96Neej7TJXNa5sYFOPJIV2tdmt+St44E/o9c9aZzaaZJPFlPd3nRsAu2JwAbk+3m9L9cZqsn81MUIqiUZxmvO0FuUl6l9jaNTYYetxry5psM5AWYimQiCRE/8nmTnMEOKeBG3f5hDBOJ9MvBe7H1lajpZPQJAXHzweu1moUQoh9If50DazbBjxdHYa2O9j2AXEu/uSZQP76Gk07ds/6OZ/ZDKDzMoEotnE/HMSiQ8wvgpU68vjguDTY6yoXL5V8jMKAtFSmxIDn8677euB6qjtEmKHbVV/2T2n7GtFc8NpOdnZft7qKcjZbX3vyPnGgKyNkN8SdvIV3qZX3Zst7k+y9KMCs05RjebbNyXDvGTz+uSgAxVKrmKkT35uegWNdXOYrLeus6tn2urajurAdKcNGiG0gEUmIbkbAnWmupOUnpvxkdiuNiDTk5DbPyfU5KXgu/Zf42UkK3NeBl4YgWVlIQgixGOJP6bN1QfzZDSEhPs6zfVYod/py4SfeYimXizlRAIpeQLEULN7miTvb2kGfZmtWUC5UDPHwGPcMYtnm8q8GiCDziEDVAGGo9HpfO/G2UrFqzm2xa3ltpO2lYriYFC+GxfU0pezTVO+i8FO3CDe5iJN3hMo9d6KpsZd1ncrEnFykcbHnZOG9U0H8yU2ZYzbPbh/HYpnkiPk8zbrEmXrAsWq3S16FELuIRCQhujmIlbPVHYFXDLhuYrYL2k5Pfm6ofU/MULvtZBufb6Zg/SXAR1oCSiGEENsXgvoMRbdj3Nn1Wp7pE0vASi3f3acnF3o8yyeWe+XPL2C23fsaO+t8Fgfmp4Mg0CW+tIk/Vctgtk1QqTrOm1XL8+2ss+0sm2qO3y6VUnWZIdcty5Wex9OWdVj1TLcqzNN6EkYOh8+NBsznOBOPKDyPna9KWTybhed+Ww83z+A5WRBy/BYze06kGO/2TPCJ0/Np7vWxKb9fKYg/1ZzHmTYT7jZBR3GlEOcoEpGE6OYI1p2tDoFr6Qqdm2rfmIKU3RJtRikg+UrgLpSvxMUTuWcpTYE/BG7RKhRCSPwZ/JmhV7+Hmu96mdMoiD3RC2iUCURrNGVdLvx4yZe3cXfBxz93ONy8HMwFoHlbvMeuRz6fG7SbPHeJOPkgd8T2PHt20n2nHrD+q13axuptTGOoeFQSjdp+uy87qktcyDN78v86z7L6DN2Z06V59Zjnzenx4SDM5AJPbpjsgs9tNF48/lp+O8nuZmfn2/tKz/odtazjNvGGjtfqns8O+e8Sg4QQcyERSYjuk+qRFIz3BWr++Abs6tdumFj7NFawUrYDNAJVWwA2SQORjwDvpN8IVQghFvH42yVODBnAz1NK0XUMLpV5HWC2E5h36HLhJu/o5fde0uXlYP66Z/5ckM45F9CUAG1HPIlC0CZlY9eugW0uFoxo7/C0F54xbdOd10x53tbpO/3P834m+vr0bfMlb6s8O2unxtq5T0/M7pkUXo/lVLF069b0/j8BTwLuzTBD7c20/1wGfAdwJU029m4eW/y2Qn/H3SHHlbrj+TKUYyk+FELMjUQkIbo5mgYHQ6+m3TQgCBnKOAVmTwQeRXOVbtQTDIyBv8W6xAkhxJlkng43uTDQNmjbSTenceGWd/5aTTcXfo5kt6M0ZV4u8kSj55gZtLaN/zkNgoILQOvMmkCXhIW2AXB8bzznutmuALGX20/Vs/10tYHfaRevKltP2+1O12bG3Wfe3Yd3zyoJPu7bE8u2vMQstkb3bJ7j4bGLQt4iPT6Ohs0xGyj6+BzCMoLuy9Ys7q79AOBSrFxspWU779r243SguzOWBBQhhNgmEpGE6A72jjL8StgmJiJtpwtJKUD2aXxj+h9Tuq/Cu8h0Anh5CuSUhSSE2M0Bfd9xa8igeog3ixOzgVbDffQG8tbvng3kmT5e3uXizxFmfYH8uYtAXjY2tO17zPjxQekptpbElfxi2jpBRSPbccdnS2bS+TLeroBS7/K2sVPm2Y7ysq+Sp0++DuqwrZXmr+4Qg/JlUg3cbmK781wIisbNuQjkBs2e8XMjWw2ZTwaxx9usu6eP+/mcYu/Kubyj7EHgsWk/3RywTDxb6XXAzWk6EnyEEGIBkYgkRDujJN60CTElI8tj2wjGS4Gxt8a9GPgyGiFrRHvq+0YaML0YuFyrT4hzlr421l3Hnlzo2MlAP/f9ib5AuTdQzARyMSdmAl2YjocXpccX0WQEecewA8yWqPQNWknHVR+oenfLk8znpRNLvUZsLd2pCss4X95dglBXa/ZqznXSts77tqczWRo9pKtZFdZjW4e7ksBREuLmFcRywafNuDnvruUGzbemWOFGtvr3eDaPd+KK2T2e+bOxw2ODb6MrLceGNsPxPvE3XsxaBx4JPDSLa7qW6SrwKaycrWJWQBJCCLFASEQSoj1gr9IApi0YzwP/CY2R9W50ZXND7Xulafelb3sA9+fIUFuI/XY8mvc72zVZLRntxs5f4+x+RNPB64LCzc2hY2ZQ7BTm994Sfo1hmUDxmBdLVNYpZ5tMCwPlkrCQl9BsN7N0lP1PBgzAq5bHFAbzO80E6vq9ahvb49B29X3bbElwKwk983j/RH+o2I49b9M+zZ6774+LOLdiWTwuBt1Ok9lzW3r/tvC5mAF0YoeCyCgsh9XC/A/Zxsj2lwl7JwpOgGel/XrKMAPxEfAm4Jpd2saFEELsERKRhOgO2o70DDhiQDtNweNu/K4P3L49DaomtF+p9mBwDTPUfjsy1BZiP4hB28kIip/PM3/abm4OHbt9xc5gR2iyfzwr6ChNGdhRGpPoef9nFID8/lQmvpSOfW3+KF0+QX1iym6tt6HCyZDfrOb8T3VBmCk9z7OloshWz/m/+pb5TpZhFHpi+VdspZ6Xf8W27bEjl2f9uPDjAk/09InZPzE7aGMH+300ch717N+lDOfYfXU7x4MzjW9LX0TTXW004DgA8C9p3SzDfAohxDmLRCQhugPxCwYG7y4i3bYLvz1OAeyTgMexteNKqfTBDbX/DOsQJ4TYPXZyRXy7QlAuckRPoJgZ5K+7H5CXfx2hEYM8KyiaQx8Jr0evoHn+Vyw3mabjVtvn2kpkcuFn3HOc3algU7cM1He6nrfzu/Nsd9sVIbu8gvoMi7db6hVNnaPRcykTaIPZjJ9o8HwyCQq3YBdobgmPowjkZV7uB+TC0m7s96MQL5c6pvXt8/GxL4v9LI6M0rK/J/CQgcc+70J7O/CutC0oC0kIIRYYiUhCdAdDRwYG+VUKnHZDRPJpfkca1E1pDCYpBP4egN0EvDQF0MpCEmL4AL3r/Z2KQPk03QsoikAuCq1iGYXuBxRFnwuBO6R7v0XByIWg8cD/Mi0MdjcKA9/SvLeZQY/ZHcFtN9dlKRtnXlFmN46nJWNssuVfdSyPkvgDw7Kzhm4PUezJhZ82H6BTafDvYo9n+dwaHt/ObFaQZ/qcYNYzaLcyfjy+rVr25yEm8Pmyn+qcOggvxX9qOl7FzrZVx7a3BrwDuCJ8Vn5IQgixoEhEEqI8kPFA88jA7+yWJ1K8ivfsAQMMF68OA68ErtTqE+cQu+ELM897Lv60eQR5+ZibRMcuYV4e5hlALgxdQmMYHUvFRnMer+IAfzpwuZUyT0a7sFyrOZYzPYP7M3G8r+aYp7Yua33TKpUlVQPuqznmo+T3UzJ79vto9uzlXrn4k2f8+OMo/Jza4bZSEn+6zMi7lm1cFiDh52wdk5+WjnvTjmN19CsD68p2vRahEEIsPhKRhOgOhi6YIwjNM5G2E7y6iPRVwD3SNFYoC0k+kBmlIOwFKbhX4CyWfQCynQF9vc3fi93B3BvIW8gfTMeAo9hV9YtpMoBc9Dk/fMYNpN08em0OAaDOhIC2zkSlDJNRuN9OCdKQ9bCdTm3VHNMrfXY3jmNt5WtDO461Za2UTJ9Hc27HuQASDZ5LmUETTLzZoMnscVHHzZ2P0QhBnhnk4pCXhPl3JjvcPqLXz5Dtri3bp87Oo2J5j9+b6bj5+Wm72Bywb3mm9QdpBEnFMEIIscBIRBKiO8A5Qn9rWg92NlJwnncAquf4PQ+onpfu+/wTvC3uh5Ghtli8/WcnA/+h7/s2n5tFx7bysVQsij4uBt0RuAtw13S7OL3vGURD/3PsGOYeQVPK5WG5aDIOz/M28bvhDzJPt6O9OH7UPf+rdOyqOtb5PNtem4F0SfyptjFfueiTC0ExK8jFn5Phdjzc387Wzl/++Jbw/q3pfjv75XbEn67l7/Mqzm1GaVt/LNZVlgHx0zQdm6/CGoP4dLQ9CSHEAiMRSYhykO1izpE5BlSe4j/0CndbAPY04JE0XgJdQZh3ZXsBcLNWndjj/WLIfrNTUcIHt21dxFYwcce7grkf0NF0uyi8fh5NiZg/X6PJNCplv0TRpyQE5fM7opyVMs7uS2b4VcvrQ5f5bq6/edfpdv/DtGP7KGWUDSkba+vQVmKcCR95OWC8RRHI/Xpc8PEsIH8exZ5YCuZlYt4ZzP2BTrGzTCAXR6ue7ajL5FkXG8Ru4jHMUzChfjpgf/QLYW8FrtUiFEKI5UAikhDtA5pV+svZ4nu3Yl4TY7Z3Fc0DrW9Og90J7R2NfBCwihlqv4ymM5IGBmI7okLbILRNFO0zpo0DizZBaIyVjx2m8QW6KD2+A42RdBSH/HY+/SbSuQdNHDhvZIPrmJWSm0W3LacusbjqEUfaBvvVGTrGVQN/MxfYtvM7ffM5jwdQXKd55lcpK8hLwWK3L8/68dvtWBnYTZgYnwtBLg7thvjTZv7c1fmrSwjSMV8s2nnlC7CS3s0B+7Jvu6+nuRCm7VkIIRYciUhCtOMmuEP8VmrgRtqzFYYEXhPMZPdZtLdfjgMzN9R+PXC5VpfoEQTyAf0Qf5L89dhdLBeFDmBZPrFtfLxdRNNh7GLgzjSC0cH0/b6BRhSDNtnaTaw0r7FNdxzEj5jfs6cesLxK36861lOb11m1wwFVyTeqyoSH/LXS/61blkGb+NGHl6qUbnnp1zom2qzTCDje2ctFoWj4HDOBPPvnGI0f0EkaT6F5l2Uu/tBxfG7bhvJlr8Gy2C94FtIdgId0HM/y/WE17ZcfTPu8yvGFEGIJkIgkRDveXak0qMqzEKY0XUWGdOrJGacA6umYl8CErV2S2nw9/iINkMT+pOoZ4PdlvHQJI7HVfN5xzI2lz0+3CzEx6GIaUegimmyhi2g6jh1M3x/3/JcoIJzOhI22jJVYLtbWsXCeZTp0MN8nGs1DTbtvWt0yv/T8fv69aUHYaBOL+gS10jqL5V514bELfS4AnWCr6HMbs8bPN2FivIs+Lgy5eLQT0+U4jyvZ8m3bHvL9qs8bSIhzFW8K8kjsAoHvK11+SJN0rngX8GktQiGEWB4kIglRHmDWaeC82jKoLWUK3NQynSG/57fnpN/czIKvOCgcpQH3GvA+4C3IUHsZt7GhYgMMLyOLWUIrzIpEBzBh1DODLqTpOhZLxzxj6EIaTyHvWNZFA5QOgQAAJN9JREFU7iXkokKbaBKzg8Ydy6SaYzlV21jm2+1ENu/+1iZ49Yl+pfLCKBDN2xmsVPoV19dmeOwCkGf0HMNKTm5mttNXNIaOptGxZGxjm/tJWwZQ/n5b1k983CYYVuyuSCjEuYYff57OVhuAXNzP97XXYeKxEEKIJUEikhDtA8jzaFrPVj0D+800oNrOQNNL0x6AGVLWPUKBZwCMgD+iEa80+Dm7DMkY6tqG2qZZKh9zcWiNRhCKfkIXYaWRF9P4C90xBffn0916PvrM5KbDU9rLl6KX0Iide/ts1ytoJ2Vg9cD1O6QcqatVfanULR4rupafb0sxEyhm/sSysA1mhSAXeaLZsz++JQ3kbmQ2Q8g/s919InYCy+e3a/m3lX6dyc5xQohheEzyOOyCQ59fV7yQ8NZwjNG+KIQQS4BEJCHaBz/n0XReytOyc3FoQllEGoKngX8V1mZ8mvbNtg5EUywz5HrgH5GPwJncJrYjflAQQ2JLem/n7m3oD2PC0CU0/kF+uzC97qVjLhqtUfZpiYPwKjw+RZOJ0uVtk3eB6lse1YDlshfLu1QSNsT4OhcsugSotvKM+DtDDaJjFpCLdDETyEWgdUwIOo0JQC703ELj9ePiUDSDPs5sdzDvHDnv8m8TgPrWbVdWkI5TQuwvxul49YB0c3+kcccx2P2QrgU+kU1HCCHEgiMRSYjygGiElfH0lbD5/XZFJBeF1oCvoRGUunxv3FD7VcA1Gphti74sj9L9kGXsXkLRX8i9hc6jaUvv4o8bTLtg5B5DR9Pnc1+h3NsmliZt0u7ZErOExuF53SKGtG33Q/adPjFmyPeHrr8orMb1lHvZlIyr6471nwtCbf+15A/k9xs05t8uBJ2iEYNuZrY7mJeHHaPxBIq349vYxmOp22rh9b4OYITjm44xQoi2Y02NZVLfhWHZgxPsYtilwHWKY4QQYrmQiCREOSAapQH+0AyfDbZnbu0D4EcDj6JJCe/qeOTZUS/exsDyXFl/XSLFqCe4LZnqejnZiFnPoYNYidgdgLsBd003F4a8xOxo+twhGuPqUiZQ7JY1pSlHKn1unG2vFKbTt3yqDnGGnum0vTev8NT2/7r8a6aZIBLFtVG2/kZszQzK/1veHSyWg22Gmxs8uwh0C43IcyzduyDkmUEnmM0QmtcbyP//CrMC15R20+18ACcRSAix1+fcp2AXPyZzHP9fl46d6BglhBDLg0QkIcoD4HlEJPcnublFhBgSfH1VCr6mPYN2v3r3SeBtyFC75CdDz3LxZRxFoXhbwcSeo1j52MWYIHRnzFfoDsCd0s39hg4xK+qUBvJRrMhNf2MGz4iyMASzIlhJrCllAs0j5tTM17K97fP5/XTAd+Pr08L8lTqJEV6L/k0u+sTMIMLzTSwzKBpG++1mrGTMRaJjNN3DXBQ6Pec2mpeGdYlv+bYT930hhFgkRumYegHwCJpOs13nj00sM/JG4B004v9Ui1MIIZYDiUhCtAdGF9LU9vd1fZqyNROpT9zxge9FmIg0DsFU3SIETNL7r6URrfYDXcsqZpu0ea/U2XL1zmSeNbSKlZJdgok/bjTtj92M2gWjI1jJYKlzWF42FYWJ0rzErlklYWglW89trd9L20PVsRxLGU5t5J4+bQOAvLwvZsTkZWUlEShfLl3eQXm52Ea4rdMYRq/TiD3XpXvPEIrlYrFT2Inw2mSObTSWBNKynClskzX9RrNCCLFsjNMx+QnA/ekvA4amhP+twGe1CIUQYvmQiCRE+4DxwoGfdR+j28IgcehAcQo8A7hfECG6ArAqBWwvwspqlm1QWhI2+rKpfHnmXcpGWFbWQRojas8O8sd3wjKIvLzsSPp8W7t1Xyd5+/M2sQpmy9tK02PAes1FiC5BYp6W9F0Bfcnny5dzqaSvrYSqTwzyUqpJeOxdxDbSa6cxMchNom/CRNKb0u1G4IZ08/byLgidYr4sndxPadyzbtpMoiUGCSGE8cXp/Np1LM7PK69kawa3EEKIJUAikhBlPBMpigVdg9IpltkwtLQsZjU8F7sqF7uZjAqCwiR97kPA+1rEhkWg6hiEt4kTbvw7Co8PYNlDF9FkDd0ZuDvmO3QxZuJ5SfrcoWxdlQb/dRIupoX/OGKrAfXQ+a1bXitlBg3ZLqYdy7Mk/lS0C09VYXnH5TFiayZSX4v53ETaM4VOYWLQCUzguYGmm5h7B93GVh+hW8LrkzmWE2zNFmsr86sLz1U+IYQQ2z/X1+l8/eR0zt7Mzkd5dquXst2AleSru6wQQiwhEpGEKOMi0pCsopqmtGZo4OVCwb2Bp7aIGvmA10Wmf+DsXr3rEony57GVvd+8tOxiZsUhN6a+I1szh1Y7fs+zhTY7lkkUh1bmnL/8d9s8iOqOz8XPVwN+Ly/hy1vL5+LUlPZOZNFnKf/fsbvghNnsK/cNOo0JpMdS4H8TcH14fGO6+WvH59gX8v+Zt5PPt6VpYd3XaAAihBBnI07aBB6DlbK5MN+V3RlL2T6tRSiEEMuJRCQh2oOjo1kg1JUR4p2bhl5R8+Dr2ZiIErttjSi3Xh+n33gFlvWxk6t3bd/tE4hykST6DnlJ13mYAHTHcLsXcA9MJHIfoguxK5dxurFcygUCN0qO/29UWDcrPfPSR1fL97b1ny+PkkiUZ5Xl08q/nxtyt2UzjdmaQTTNlmVchhtYhpB3F4uZQJ4xdBONp9AxmiyiYwwzkx7RLtSVsoPyzmrKDBJCiOWJkybYhbCL2Hqxo3QO8OP9G9leR1shhBALgEQkIdqDoyMMF2lOMX/r7gr4SrZ2Myl5BG1iV+/eBXywQ/To+z0oZ7lQmGbewWyc/sMRmqyhu2HlZffCSsu8g9lRTCAq+ehEz6FTzPrtRCGiyv5DaV6GBKvVwOXV9rm2zKI88yd/HoWdaZiv/HOjQvA9Layf3KtpgmX8nKQpE/OOYp4hdDMmEF1H4yl0e/rMdMDyiAJVW4bQNJt/CUFCCHFuxEkAX5hig75jv78/Ad4ZYiZlkgohxJIhEUmIsmCwimXUtJUf5UHPSUzoGQ8IiDwL6WHAY2nK1ErdsaLg4KVsx3sG/m1G1W0CkT9ew9r0ujG1398NuC+WSXR37Irj+WkZTcL0ppnYcZKtneZiedWI2WyarvUR/3fXuit1F+vrdtb1e/l6KH0u9xaiZTn7Z3PRyUvJ1mkEnpswUeh2Gs+gW2hEotiG/rZ0O01jtt61fURRqG0ZlOZPCCGEiHHMHYFHMNtdtg0vZfsocHlHPCWEEGLBkYgkRFkwWMMyafrSs33QfaJHiKAgXnwpJtJED4GSoOH3NwP/SFPKVvqt+DxmER3AsoPuhmUN3S89vgQrLbszJg5diLW2H1NuKV8HUeF0EEFiVo1/N/rwdLWZ347Y07UuctPlitkMmbb5Kt3HaYxa/k/MGIolZJvp5plCJ2i6j7kwdCNwLXAV1ur42vT6cUxUYuC2FLO28gyiUomcSseEEEJsFxeRHpfih76LDVWKFQ4Cr0/nPiGEEEuKRCQhtgY6NSakrPUM2iOnBk7fs1UOAF+d9sFJyzSjCHAA62QSS9lcsPH7gzSt7e+OlZc9CLgnZuB9Jyy7yOdrwlYfIhcbNmnPyom3Ee1lTpFSNzE65rcr+6tqmXaeMVRlgW2pjKwkNsFsOVlsS79JY6J+nCZr6Pp0f0N2Hz2GvHPZtGf7y/9fSYjL5ykXiYQQQoi9IpaynUeThZSfj0vn9fcye+FNCCHEkiERSYgyB9L+MaQ9e42VHQ1lAnwB8OgkSgzJdBpj6d8XAg/ARKJ7psf3BO6DiUQXYa3uYxZV7MA1pemcFYO7UbhBe5t0Ct8tvd82H/njLqPpKJjEjLC2Tnb+mVwYiv91Eqa3np57GdgpmtKwY1jm13Xhdg0mFh3DRKHbGZ4tlBti58JQ6SaEEEIsIn7x6Ykp3lhnNmM3jxOmWAn87cCHwvd1rhNCiCVEIpIQZUHiYAqMNhhWTnV84PR9Wl+L+QpN2Np+nUxgiFf8XoV5E10Q9t+S8XLMJIriykphftt8hIa2oq8HznepfMwfl8qtCPMexa02A2rCfE9TUHsqrZubsXKxq7GSMb/dQNOpzEvNNgauw7zEra2zXZ4NJYQQQiwr3gzkEVi2c36OLnkDuh/Se4HPzBk/CCGEWDAkIgkxG8zEcrYhAY4LGLcN/I0pVmb2pfRnnMRsndPpe2s0Le9P03gpRQ+icfabcXp52VrX7w6ZnyHfy8WhPGNoXPifU2a7kHmL+nUaA+pjNEbTbjZ9PU27+ti2/hb6/Rry5diWjTVF2UJCCCHO3XgJ4ElYdnTeXbYUA/iFoUvTuXueWEMIIcSCIRFJnOtBUHw8DoHOIWYFmi5yY+2u36yBZwAPZLYrWxej8Fn3HRjTdNdqM61ua3Mfs5sqtnZUKXWIK02z5MvTJsZEfyIXhzZS8LmRbrdhgs+1WMbQzeHmLetvTAHoMYb5UMX/M+4IcEFdyIQQQoihPAnL2p7S7heZZ1S/k6akXgghxJIiEUnsZ0olRlBu1x7FFBc/1rP328q5pgwvZxthhtpeKjfUc8l9kaIQ4n5HUQSqO+Y9Pi9lBJFNY8pWQanUoSwKQy4KuQF1LCe7Bispu47GbygaUN/McDGOsK7aOrnFjmnxSqgQQggh5meUzqV3AB5Jc5Gr6ohfvAPtzcBl4VytizZCCLGkSEQSy0yehdOWIRM/6+3uL8BMqO+IdTS7K+Y1dE8sPfseNJ3HRh0Bkv9un/jhgdfDgKfSeCGNaO+CVhee5/OYG0e3GVT7vf+PKKxEcWjEbBYRbC0ri+LQMUwYugrLHrqe2Ywh7152O8PKyXKRqlR+FzOfJAwJIYQQZy7umgCPwhp6+AWukr9ijM1WgXcDn9MiFEKI5UcikljUICV/XHUICTFY8c+vAUcwH6F7AvfDhCJvd3+P9P5hGqEo/g40Qg+0t6X3zx0v/Pd8nirMC+kuNOVpbd+ps+nD1pKzkiG1i0Tj8HxcmGYsL3MzavdaOomJP+4p5J3Jrkz319F4DZ2g8UMo0WaInYtk0+xeCCGEEIsZnz0Raw4Ss5pryiXwfl5/NY0fkhBCiCVGIpI424FI/rhuuY/eOmNM/LkQuBtwr3S7MyYO3QW4O41ItJpt655944HNZvZbMFvW1oYHTBO6M5E8qDoCPIdG6GnzMooZQPH/+f+C2YyhOpufUfrOlKZt/UmaDKGrsauBx2i6knlb+1vC/Sm6RZ1S9lBV+I5MqIUQQoj9E7c9HsvqrrM4Jz72WMdjhPdgmcyVFqUQQiw3EpHEmQg28pKrkidRFEVWaUSiO2PZQ/fBhKG7pdfuAlyMGWBHg+nc98enP2n5vbYsoKGvV5hgc7xlGUSB5/FYOds63YbaMRAbpXmM4owbUR/HxCs3nb4KyxS6EbgCyxy6icaE+gTzdV6Lnd7aOrtJIBJCCCH2P+5/dA/gvsx6MpYu/HnstYp5IX08vKesYyGEWGIkIomdEsWbvDwpL0GLvkQrmC/RXYEHAA/FxKK7p9fuDBzF0qVL4kXM1onlZzE7psp+F/oFj+0IIrknUu5R5PP7HCwb6TRlDwEK07gKM6O8CvgI8Jl085Ky29P767SXlcXl3jWP+fqaIvNLIYQQQjQi0lOw7G9o78bmsYbHEa/FLmptN84SQgixQEhEEn1ULfdtbdFdqDhAk010d+D+2NWru2JZRfcC7oSZW3tKdMlIekrZ/yhvH5977uSUUq4pBDTVNpZP9EQqTWeCeTI9A8sg6spA8ukdSEHXd6fA6yTtV+7yrCHYvWwhBXtCCCGEcJ6AXQScsDWju26JhV6Hlc0LIYTYB0hEEtDexj2aHeclVhVNNtEdMWHoQZhYdHcab6KLMZPr3Nw5ZhJFT6I8eyg3a8yzfOqW6ZIFNaWsKH9vxNZuX/OISdETqSrsYxsp6LofTWp3V8mc8xtYSVqbSBTvlRouhBBCiL0gNu14RIptchEpF5D888eAj4UYSRenhBBiyZGIdO4GA1AuCYtCixtYH8UEoXtjItF9aUrO7kEjFHn9u7dzjRlEk2z6sTNZyZsoN2mkJUih8F7VEqhUhQCH7L/Fz7X9h5wNzKC6TRRaBb4uzfOkZ3q+bD4DvKPwX4UQQgghziTuY/TAFAOWurLlcdM0xYZvA67VIhRCiP2DRKT9e7KP97C1Rj0ywjKK7gE8HDN/dm+i+2Bi0RFM3MgDBp+el2n561EsqZhfmMmpW17LM5NKBt7TwrLxeckzr6pwz4DfBDOtvjnMm4tFfn9/4LHhta71tomJTq8N0xRCCCGEOFu4H9JjsezzqiP2jDEYwOuxjq9CCCH2CRKRlpsozETT5CllH5wKOA8Thx6IpSTfL93uj3kUHQ6fzcu7akzkiEKKCzHjwn8qeRzFx23dzkr+SDArhJXEorzszZdL/G9TzIT6dqw+/3bgeqzt/aeByzFB7JfSctpk1mupKvwHn1ZbJtITgTukaR1oWZdx2awDz0//A5T6LYQQQoizG2sCPDrFMdOW9x3v2jbFsqrX0UUxIYTYN0hEWq6TeBRuosAzzU7oq1hXsztjaccPxfyKHowZWl8MHKQRV6In0KQjgIhi1dBuZ/l02gyuu577/NWF3xyFW75sbgduAD5JIxBdg/kMXY8ZVp9It0n4nTsB/4X27Cf/f77Mb00BUizhixlPX4aldHeVsvn0VrA2uO9B3gFCCCGEOPvxp8c1j0nxo/sdtcUo0xQTfQq4ohA3CSGEWGIkIi3eiTq/j5k5fvL1k/Yq5ld0Nyyb6CE05tZ3xTqjHU6fi93MprSbTY8G/td6wPu5+XXufVRKfc67ivn/yTOdXPA6iZV9XY2JRZ9L9x8FrkrvHStMN8eFqDot08Md85h3pjuWBU6+HDcxL6kvSP91NGCZVcCLC/9ZCCGEEOJsxKZT4BLsQiQD4hOP394A3DgwbhRCCLEkSEQ6+ydmvy+VZ0UOpJP35wGPw7yK7oN5Fx2lMbb2rmm5z0+eIZNnFOUn/3nmoe3zo8Lnptl/yT2TRtk0N4HjKQj5DCYMfRoTii7HRKPrsGyi9ZbgpuTLlM9nvDo2zvaNku9SnI9jhWWxkv77k4F7hoCqKwtplObjhTSi00S7iRBCCCHOYqw6wS5U3rEQQ9aFGNIvyr0aK/cXQgixj5CIdOZPxFFIcFElT++9EBOIHoplGD0ynbzvjhlcR0PoXHSaMpu1FE/0XWbR+f+se+Yj/278ThSLyH7f/ZOih9MGTUbRtTSlZ5djYtFnMBHpVsoZS/n08wyroRk9sSvdmHYPpvw7xwqveevbL0/T2uxYlr68VoC3Ax9Gad9CCCGEWIzYFazxykGai1ujltjKS90+Dbw7fFYxjRBC7BMkIu3tCbckGOWZJUeBB2AlaI/G6s3vj/kWHabJisnL0GDW9DoKNHXHf2r7v3XPvESiuDJhqwdQNLOOXkunsCtSV2EC0RWYQHQ5Vo52PeZjdIqtPkiEZRrnuU1U2u56q5kVuaoBy+X2bF5XMWHsTsDTQ0BVdSxXn59XAaeRiCSEEEKIxYlpH4VlvQ8xyB4D709xHaiUTQgh9hUSkXbvBBtLt9pMqi/BMooehZU4PRgTjO6CCUZrNGKDC05TLIvFfyMv9yL73TbyzmV5dk1JmPLn08Ln/H8eCP93ExNUbqIpOfssjZn1FSmguDlMO2ZN5cszv3JV+uxuEr2m4hW2Use56FN1PPucf+ZpwD1osoy61glYptVraErbhBBCCCHOJh533S/FfhO6M9v9828M8ZEQQoh9hESk7ROFo1wwWkniweNoStHuhXVLO59GMIrlaHlZm2cVuViTCxTb6Y4Wv5cHABPK5V8rmKiSf/Y41vnsCuBDNOVnn8IEo5OYqJSbgufLLxff4vI8W93JDtKeph0FOH98IvxvF9TGwDel+yllISoKdSvA+7DObCO2CkxCCCGEEGcSv5h3Pnbxsy2GjIwxj8q3Y1nZimWEEGKfIRFpfqJ44MLRGlYr/nTg8zHh6M7AeWkZr4ST8YQmwyh68OSeRW1iUanbWV8r+vjaJDx288OY4RSFjQ0sq+hq4BNYdtFnsM5nV2BZRacwsait/Cw38o6lZ32m0Wcr6DgvBEHjns9upmXg8+rr+L7AF6b3Rz3z51lnf40JUgq4hBBCCLEIMe+ExmahLzaZYBceP4hdFEMxjRBC7D8kIs1/MvVMkzsBzwK+DMs4ujOWYeSd0aJf0GY4EXv3tLZyMtgq/OTlZ23vR2FiUviuexXlosYJrMPZFel2JZZV9LH0+KY0D1EsKi2bUrCQ/69FxpfTEdozkSIjZkUk36emwJdiXUxciCqtJ9+WVjDj8NfTCHtCCCGEEGcTL197NHAB/ZYCHtu8jaYrmwQkIYTYZ0hEGoaXlm1iJtg/AnwJ1i0tegLl2Th9GSilbCF/PZZMxc94aVTMYon3I2Y7oPn3TmOeO9diV4c+iXkVfTI8vo1GfJq0nPg9ayk3st4vQcIoBUp924PPbxSRXDBcAb4hW8+jlu1gkrahN2ICnouNQgghhBBnE49jHoplGHU1MYkXx16L/JCEEGLfIhGpnyggfS/wc8DdMhHBxZ4+0aga8Fslv5zoKeSmy7lYFH/rdqz07DJMMPpEur8Ka0d/nEYkaitBK5lvw/7vGBZFpD5hzLeL4zQZZhuYcfrj0nvjlvWem5z/HZa1NCQDSgghhBBir+Nf50E0mdZtsa5nVn8OeG8hrhVCCLFPkIjUfwJ1oeCngZ/ASp02guAQs31qyllFpXKztuyjKbOZSD79vGPYOiZeXI8ZW78fE4kux0Sjm9L/dP+laUdwkAtFNctVhrZb69qX+RARyT+7yVZj7Wen7eQkWz2Vqmxdr2Bm5K/X7iaEEEKIBWKKZUvfjf4LodMUq74Fy3oXQgixT5GI1L98NoCnAt+XhIFT6YSaG13n2TuxhKnNyyg3uh7ReCoR3j+BmVt/BvgI8AEsy+ga4GaaTmhtYlHV8ttidpmQlv35hfVVwtO2T6bnm5gp95en6Y1bplNlAder03ocsf8zvYQQQgix+PiFy6Mp/oXyxVJCTANwKSplE0KIfY1EpG6BYIyJSF+LGWevh4F+qfQsv49CUV04AY+SiOBiw2maTmgfwjKLPppu16X3JzSCUdd/L2UVif5lVmEG6UOZYMKiexk9FPi8tN30lTeO0jp9IU0bXCGEEEKIRYiLptiFtQM9cadfCD2JmWpPUCmbEELsWyQideMnv7vTlLX54N/rwqNYE8WiaHTt2UV5NtCtWGbR+4H3YGLRp7CslI00jY2WE3teglb632J7QdOhOT4/pfHFGgHPBC7ChKVRNt0oHrkB94eAdxU+I4QQQghxtuPg87ALntB+sWszfeZdmK2CEEKIfYxEpO4TpwtB7wG+Ji2vdRrfotilzDOXVrOT7DrmW3QFTZbRR4CPYeaDXo62TnspGuzPTmiLSAUcnGMZTzChr8a8lL482zZy76lcZHwJZoReoVI2IYQQQixWTHSgJ1YmxD2vSDGNEEKIfYxEpH6BYAT8IfAUTEha7TiR3g58Esso+hiWVfRhzGDwliA4tJWjlQyuxZll1BMw5etqkyZt+zHA59N0ZYufi99zQ+1N4O/Ddqb1LYQQQohFIjZ5yS9oekzjGdaXYmX6yqwWQoh9jESkblzouQn4N8BfYZkm96Ypb/s0TTnaZ4EbaYyuJ8yXXaIT7mKwOse62EgB0xj4Iizt+xRbu7Ll63mMmaN/SOteCCGEEAtKX3wySXHT+7GLqEIIIfY5EpGGUWHi0AuwzJHVcGLdoMkuEssfJFVz7hdTrBTxQkxEgrKAlBuxV8CLsM576somhBBCiEUk+n2W4hovZXsJZtEghBBinyMRaRjR2+bEgM8rjXf5iOtsXhFpA+vI9nCaDn5925J3ZZuirmxCCCGEWMzY17PrS1YL0xAbvyLFQIqBhRBinzPSIpjrZApNFkm8tX1WLCcrzGesPcKykI7SXJFr2yb8/SuwtG/tg0IIIYRYxLi3wvw+4wWyGPtOMB/JNwIfD+8LIYTY54NlMd8JVezvdVvR38o2MgHuADybrd3Yun7npch8UgghhBCLGxetYJ2Eb2S2G7E/9m7Fv4M1kFGnWSGEOAdQFoQQRhR/DoRAqer4vIs/nwc8ChOU2rqyeUDmhux/g8QjIYQQQiw2E+Ad2IUv90eaAMeBw8CfAa9n2IU0IYQQ+wCJSEJs3ScOMiyjyEWhZ6TvRH+jkkDkV+feDXwQZSEJIYQQYjFxsQisO7FnTx/HLoYdAd4L/Fes5E1ZSEIIcQ4NmIUQDRWwRvcVtZihdAnwzPR4zNbsparwvb9B5pNCCCGEWGymaazwbuAngM9i2dongTcB/xb4hOIZIYQ4xwbMda1jvhAhALoEeAtwX8rlaTFQqtJnKrYKsv45v/dA7AbgycAnFXQJIYQQYgniI1I89GCsfP9G4EPA1Vo8Qghx7iFjbSG2BkurLQFUvHcByPehUuZS/j2wDiaXY4KS0r6FEEIIsch4fLOJCUcfRhfAhBDinEblbEJs3SfGhQCpKgRVft9nJhkDsL9C4pEQQgghlofYbKSv8YgQQohzYMAshJjdJ8YDPpdnJfUFXyPgeiwTyV8TQgghhFgG8otmimOEEOIcHjALIWb3Cd8v+rKLhgZR/pm3YZ5IIwVfQgghhFhCasUwQgihAbMQYnafaOuu1hVQ9b03BV6iwEsIIYQQQgghxDIPmIUQe7dPeCnbtcAbwmtCCCGEEEIIIcQ5PWAWYtkZM5t9NFTwqQs3f70CPgJcRdm0WwghhBBCCCGEWHgkIgkxy252G3GxaAK8Bitpk4AkhBBCCCGEEGIpkYgkxN7hpWwngX9Kr6klrhBCCCGEEEKIpUQikhDd7ET08ayj9wAfTtOaapEKIYQQQgghhFhGJCIJMUsuGtW7MK3XA6fT/qZyNiGEEEIIIYQQS4lEJCH2BjfUvg14bXhNCCGEEEIIIYRYSiQiCbGVepemUQGfAN6HvJCEEEIIIYQQQiw5EpGE2MpuZQxNgX8AbsdEJGUiCSGEEEIIIYRYWiQiCTFLzazYU21zGt6V7eVpGhKRhBBCCCGEEEIsNRKRhJglF5G2g3dg+wTwoTBdIYQQQgghhBBiaZGIJMQsuyEi+XRehWUjjWiEJSGEEEIIIYQQYimRiCTELBNM8NmuEXYNjDHx6EXhNSGEEEIIIYQQYqmRiCTELDUmJPnj7Xwf4NPAB7SPCSGEEEIIIYTYL2iAK8QsE2Bjh9OogUuBU1hGk0rZhBBCCCGEEEIsPRKRhJjFRaR5ytmq7PE68DItSiGEEEIIIYQQ+wmJSELMMsH8jLaDl7J9Cng7JijJD0kIIYQQQgghxL5AIpIQs0yB4wzPRKqy+xp4E3ALZrCtUjYhhBBCCCGEEPsCiUhCzOKZSEOyiKLQ5J89Drwye00IIYQQQgghhFh6JCIJMcsUOLGN79Vpf7oWeCsqZRNCCCGEEEIIsc+QiCSEUYf7m9meADQB3gJcj5WySUQSQgghhBBCCLFvkIgkxCwT4AYsk6jPFykKTxXW1e012etCCCGEEEIIIcS+QCKSEIaLRhPgRoYJQNFMuwKO0ZSyyVBbCCGEEEIIIcS+QiKSEEadbhPM16gOt6F8AvgMEpGEEEIIIYQQQuxDJCIJYcRMpM9hItCQcjYXmSbAP6b7SotTCCGEEEIIIcR+QyKSEEbMOLoG8zcaKgZVwDrwatSVTQghhBBCCCHEPkUikhBbuQHzN+orS3PBaARcDnwgvS4RSQghhBBCCCHEvkMikhBbOY75Io1pTLPbcKHpzcDJ8B0hhBBCCCGEEGJfIRFJiAYXf04D/5Ieb9JusO1ZSieAv8umIYQQQgghhBBC7CskIgkxS4WJSH+PmWRDIxaVBKIauBp4I+rKJoQQQgghhBBiHyMRSYhZPOvojcC7gTXMNHtEU9bm95vp/s+AU+kzykQSQgghhBBCCLEvkYgkxFYq4HrgfwIraT85gXVsm6b7deAAcBnwB0hAEkIIIYQQQgixz5GIJMRWXAx6GfCz6fF5mGk2mHh0ELgS+CHgxvS6StmEEEIIIYQQQuxbqrpW8oQQHawBzwW+E3gkcAHWve2fgd8HXouJsRKQhBBCCCGEEELsayQiCdFOFIfuD9wTy0g6DnwUuBYJSEIIIYQQQgghzhEkIgnRs4+k+9KO4j5I2omEEEIIIYQQQux7VrQIhOikxoQk90OKotIUCUhCCCGEEEIIIc4RlIkkxJz7DBKOhBBCCCGEEEKcg6g7mxDzIQFJCCGEEEIIIcQ5iUQkIYQQQgghhBBCCNGLRCQhhBBCCCGEEEII0YtEJCGEEEIIIYQQQgjRi0QkIYQQQgghhBBCCNGLRCQhhBBCCCGEEEII0YtEJCGEEEIIIYQQQgjRi0QkIYQQQgghhBBCCNGLRCQhhBBCCCGEEEII0YtEJCGEEEIIIYQQQgjRi0QkIYQQQgghhBBCCNGLRCQhhBBCCCGEEEII0YtEJCGEEEIIIYQQQgjRi0QkIYQQQgghhBBCCNGLRCQhhBBCCCGEEEII0YtEJCGEEEIIIYQQQgjRy/8Pp5KpAYXaN+UAAAAASUVORK5CYII="
                        width="1169" height="536" />
            </mask>
            <mask id="reveal" maskUnits="userSpaceOnUse" x="0" y="0" width="1169" height="536">
              <path className="pen"
                        d="M40,251 L35,248 L31,243 L28,238 L26,233 L26,228 L25,223 L25,218 L25,213 L26,208 L27,203 L29,198 L30,193 L32,188 L34,183 L36,178 L39,173 L41,168 L45,163 L48,158 L51,153 L55,148 L59,143 L63,138 L67,133 L71,128 L76,123 L81,118 L86,113 L91,108 L96,104 L101,100 L106,96 L111,92 L116,89 L121,86 L126,83 L131,81 L136,79 L141,77 L146,76 L151,75 L156,74 L161,74 L166,74 L171,75 L176,76 L181,78 L186,81 L191,86 L196,91 L199,96 L202,101 L204,106 L206,111 L208,116 L209,121 L210,126 L211,131 L212,136 L213,141 L214,146 L214,151 L215,156 L215,161 L216,166 L216,171 L216,176 L216,181 L216,186 L217,191 L217,196 L217,201 L217,206 L217,211 L217,216 L217,221 L217,226 L217,231 L216,236 L216,241 L216,246 L216,251 L216,256 L216,261 L216,266 L215,271 L215,276 L215,281 L215,286 L215,291 L214,296 L214,301 L214,306 L213,311 L213,316 L213,321 L212,326 L212,331 L212,336 L211,341 L211,346 L211,351 L210,356 L210,361 L209,366 L209,371 L209,376 L208,381 L208,386 L208,391 L207,396 L207,401 L206,406 L206,411 L205,416 L205,421 L205,426 L204,431 L204,436 L204,441 L203,446 L203,451 L203,456 L203,461 L203,466 L202,471 L202,476 L204,481 L205,486 L205,491 L204,496 L204,501 L204,505" />
                    <path className="pen"
                        d="M204,505 L204,500 L204,495 L205,490 L205,485 L209,481 L214,477 L216,472 L217,467 L219,462 L221,457 L223,452 L224,447 L226,442 L229,437 L230,432 L232,427 L234,422 L236,417 L238,412 L240,407 L242,402 L244,397 L246,392 L248,387 L250,382 L252,377 L254,372 L256,367 L258,362 L260,357 L263,352 L265,347 L267,342 L270,337 L272,332 L274,327 L276,322 L279,317 L281,312 L283,307 L286,302 L288,297 L291,292 L293,287 L295,282 L298,277 L300,272 L303,267 L305,262 L308,257 L310,252 L313,247 L315,242 L318,237 L321,232 L324,227 L326,222 L329,217 L331,212 L334,207 L337,202 L340,197 L343,192 L345,187 L348,182 L351,177 L354,172 L356,167 L359,162 L362,157 L365,152 L368,147 L371,142 L373,137 L376,132 L379,127 L382,122 L385,117 L388,112 L391,107 L394,102 L398,97 L401,92 L403,87 L407,82 L410,77 L413,72 L416,67 L419,62 L422,57 L426,52 L429,47 L432,42 L436,37 L439,32 L443,27 L444,26" />
                    <path className="pen"
                        d="M390,273 L387,278 L385,283 L382,288 L379,293 L377,298 L374,303 L372,308 L370,313 L368,318 L366,323 L364,328 L362,333 L360,338 L359,343 L358,348 L358,353 L357,358 L358,363 L358,368 L361,373 L366,376 L371,377 L376,376 L381,375 L386,372 L391,370 L396,367 L401,364 L406,360 L411,357 L416,353 L421,349 L426,345 L431,340 L436,336 L441,332 L446,328 L451,323 L456,319 L461,315 L466,310 L471,306 L476,301 L481,298 L485,303 L490,308 L494,313 L497,318 L499,323 L501,328 L503,333 L503,338 L499,341 L494,342 L490,343" />
                    <path className="pen"
                        d="M490,343 L495,342 L500,341 L503,343 L502,348 L501,353 L500,358 L497,363 L493,368 L489,372 L484,375 L479,378 L474,378 L469,378 L464,376 L463,371 L464,366 L467,361 L471,356 L476,352 L481,349 L486,346 L491,343 L496,342 L501,340 L503,336 L502,331 L500,326 L499,321 L496,316 L492,311 L488,306 L484,301 L479,296 L475,291 L472,286 L472,281 L472,276 L475,271 L479,266 L484,263 L489,261 L494,260 L499,261 L502,263" />
                    <path className="pen"
                        d="M472,277 L472,282 L473,287 L476,292 L480,297 L485,302 L489,307 L493,312 L497,317 L499,322 L501,327 L502,332 L503,337 L503,342 L502,347 L502,350" />
                    <path className="pen"
                        d="M502,263 L503,268 L502,273 L500,278 L495,283 L490,288 L486,292 L481,297 L477,300" />
                    <path className="pen"
                        d="M501,327 L502,332 L507,332 L512,330 L517,328 L522,325 L527,322 L532,319 L537,316 L542,313 L547,309 L552,306 L557,303 L562,302 L567,299 L569,294 L571,289 L573,284 L575,279 L576,274 L577,269 L578,264 L579,259 L580,254 L582,249 L583,244 L585,239 L586,234 L588,229 L589,224 L591,219 L593,214 L595,209 L597,204 L599,199 L601,194 L603,189 L606,184 L609,179 L612,174 L617,169 L622,169 L625,173 L625,178 L625,183 L624,188 L623,193 L622,198 L620,203 L619,208 L617,213 L615,218 L613,223 L611,228 L609,233 L606,238 L604,243 L601,248 L598,253 L595,258 L592,263 L589,268 L586,273 L581,275 L576,278 L573,283 L571,288 L570,293 L568,298 L565,303 L565,308 L564,313 L563,318 L561,323 L561,328 L560,333 L562,338 L560,343 L558,348 L556,353 L554,356" />
                    <path className="pen"
                        d="M554,356 L556,351 L559,346 L561,341 L562,336 L561,331 L561,326 L562,321 L563,316 L564,311 L565,306 L565,309 L564,314 L562,319 L561,324 L561,329 L560,334 L564,338 L569,336 L574,332 L577,327 L581,322 L585,317 L589,312 L594,307 L599,302 L604,297 L609,293 L614,289 L619,287 L624,286 L629,286 L634,288 L639,293 L642,298 L643,303 L645,308 L647,313 L649,318 L651,323 L653,328 L656,333 L660,338 L665,341 L670,342 L675,341 L680,339 L685,335 L690,331 L695,326 L699,321 L703,316 L707,311 L711,306 L715,301 L719,296 L723,291 L728,289 L731,285 L732,280 L732,277 L732,282 L730,287 L732,292 L733,297 L733,302 L734,307 L735,312 L736,317 L737,322 L738,327 L740,332 L742,337 L747,341 L752,341 L757,337 L762,332 L765,327 L769,322 L773,317 L776,312 L779,307 L783,302 L786,297 L789,292 L792,287 L795,282 L799,277 L801,272 L805,267 L808,262 L811,257 L815,252 L816,251" />
                    <path className="pen"
                        d="M851,247 L849,252 L848,257 L846,262 L845,267 L843,272 L841,277 L841,282 L840,287 L839,292 L837,297 L834,302 L832,307 L830,312 L828,317 L827,322 L828,327 L833,329 L832,329 L827,326 L824,330 L822,335 L820,340 L818,345 L817,350 L815,355 L814,360 L812,365 L810,370 L809,375 L807,380 L806,385 L805,390 L804,395 L805,400 L800,401 L798,406 L798,411 L797,416 L795,421 L794,426 L792,431 L791,436 L789,441 L788,446 L787,451 L785,456 L784,461 L783,466 L782,471 L781,473" />
                    <path className="pen"
                        d="M851,247 L849,252 L848,257 L846,262 L845,267 L843,272 L841,277 L841,282 L840,287 L844,288 L849,286 L854,282 L858,277 L863,273 L868,268 L873,264 L878,260 L883,256 L888,253 L893,250 L898,248 L903,246 L908,244 L913,243 L918,243 L923,243 L928,244 L933,247 L937,252 L939,257 L939,262 L939,267 L939,272 L937,277 L936,282 L933,287 L930,292 L926,297 L922,302 L917,307 L912,311 L907,315 L902,318 L897,321 L892,323 L887,325 L882,327 L877,329 L872,330 L867,331 L862,332 L857,333 L852,332 L847,332 L842,331 L837,330 L837,330" />
                    <path className="pen"
                        d="M76,465 L81,463 L86,462 L91,461 L96,460 L101,459 L106,458 L111,457 L116,457 L121,456 L126,455 L131,454 L136,454 L141,453 L146,452 L151,451 L156,451 L161,450 L166,449 L171,448 L176,448 L181,447 L186,446 L191,446 L196,446 L201,445 L203,446 L203,451 L203,456 L203,461 L203,466 L202,471 L202,476 L204,481 L209,481 L214,477 L216,472 L217,467 L219,462 L221,457 L223,452 L224,447 L226,442 L231,441 L236,440 L241,440 L246,439 L251,439 L256,438 L261,438 L266,437 L271,437 L276,436 L281,436 L286,435 L291,435 L296,434 L301,434 L306,433 L311,433 L316,432 L321,432 L326,431 L331,431 L336,430 L341,430 L346,429 L351,429 L356,428 L361,428 L366,427 L371,427 L376,427 L381,426 L386,426 L391,425 L396,425 L401,425 L406,424 L411,424 L416,423 L421,423 L426,423 L431,422 L436,422 L441,421 L446,421 L451,421 L456,420 L461,420 L466,419 L471,419 L476,419 L481,419 L486,418 L491,418 L496,417 L501,417 L506,417 L511,416 L516,416 L521,416 L526,415 L531,415 L536,415 L541,415 L546,414 L551,414 L556,414 L561,413 L566,413 L571,413 L576,412 L581,412 L586,412 L591,412 L596,411 L601,411 L606,411 L611,410 L616,410 L621,410 L626,410 L631,409 L636,409 L641,409 L646,408 L651,408 L656,408 L661,407 L666,407 L671,407 L676,407 L681,406 L686,406 L691,406 L696,406 L701,405 L706,405 L711,405 L716,405 L721,404 L726,404 L731,404 L736,403 L741,403 L746,403 L751,403 L756,402 L761,402 L766,402 L771,402 L776,401 L781,401 L786,401 L791,401 L796,401 L801,401 L806,400 L811,400 L816,400 L821,399 L826,399 L831,399 L836,399 L841,398 L846,398 L851,398 L856,398 L861,398 L866,397 L871,397 L876,397 L881,397 L886,397 L891,396 L896,396 L901,396 L906,396 L911,396 L916,395 L921,395 L926,395 L931,395 L936,395 L941,395 L946,394 L951,394 L956,394 L961,394 L966,393 L971,393 L976,393 L981,393 L986,393 L991,393 L996,393 L1001,393 L1006,392 L1011,392 L1016,392 L1021,392 L1026,392 L1031,392 L1036,392 L1041,392 L1046,391 L1051,391 L1056,391 L1061,391 L1066,391 L1071,391 L1076,391 L1081,391 L1086,391 L1091,391 L1096,391 L1101,391 L1106,391 L1111,390 L1116,390 L1121,390 L1126,390 L1131,390 L1136,390 L1140,390" />
              <circle id="dot" cx="407" cy="227" r="0" fill="#fff" />
            </mask>
          </defs>
          <g id="world">
            <g id="sky" />
            <rect x="-3000" y="500" width="7000" height="700" fill="url(#gr)" />
            <line
              x1="-3000"
              y1="500"
              x2="4000"
              y2="500"
              stroke="var(--ink)"
              strokeOpacity="0.3"
              strokeWidth="3"
            />
            <g stroke="#e8e2d0" strokeWidth="5" strokeLinecap="round">
              <line x1="186" y1="500" x2="186" y2="428" />
              <line x1="200" y1="500" x2="200" y2="428" />
              <line x1="214" y1="500" x2="214" y2="428" />
              <line x1="184" y1="426" x2="202" y2="426" />
              <line x1="198" y1="426" x2="216" y2="426" />
            </g>
            <ellipse id="shB" rx="60" ry="7" fill="#000" opacity="0.28" />
            <ellipse id="shT" rx="60" ry="7" fill="#000" opacity="0.28" />
            <ellipse id="shBall" rx="9" ry="3" fill="#000" opacity="0.3" />
            <g id="bt" />
            <g id="bw" />
            <g id="wfx" />
          </g>
          <g id="sig" transform="translate(15,40)">
            <g mask="url(#reveal)">
              <rect width="1169" height="536" fill="var(--ink)" mask="url(#shape)" />
            </g>
          </g>
          <polyline
            id="trail"
            fill="none"
            stroke="var(--ink)"
            strokeOpacity="0.32"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <g id="fx" />
          <g id="ball">
            <circle r="11" fill="#cf1f2e" />
            <path
              d="M-8,-5 Q0,2 8,-5 M-8,5 Q0,-2 8,5"
              stroke="#fff"
              strokeOpacity="0.85"
              strokeWidth="1.6"
              fill="none"
            />
          </g>
        </svg>
        <div id="flash" ref={flashRef} />
        <button id="skip" ref={skipRef} type="button">
          Click to skip
        </button>
      </div>
    </>
  );
}

IntroScreen.propTypes = {
  onFinish: PropTypes.func,
  onComplete: PropTypes.func,
};
