import React from 'react';

// Layered ridgelines at dawn — an illustration of Rwanda's "thousand hills",
// drawn rather than photographed so no place is misrepresented.
const RIDGES = [
  { d: 'M0 300 C120 250 210 270 300 240 C420 200 520 250 640 220 C760 190 860 240 1000 210 C1110 186 1200 214 1200 214 V600 H0Z', fill: '#4b5d6b', o: 0.55 },
  { d: 'M0 340 C100 300 200 318 300 296 C420 268 500 320 620 300 C740 280 840 310 960 284 C1080 258 1160 290 1200 280 V600 H0Z', fill: '#3d5160', o: 0.7 },
  { d: 'M0 390 C90 360 180 372 280 350 C390 326 470 380 600 362 C730 344 820 372 930 350 C1050 326 1140 360 1200 352 V600 H0Z', fill: '#2f4a3c', o: 0.85 },
  { d: 'M0 450 C110 410 200 432 320 408 C440 384 530 440 660 420 C790 400 880 436 1000 412 C1100 392 1170 420 1200 416 V600 H0Z', fill: '#2a3f2b', o: 0.95 },
  { d: 'M0 520 C120 478 230 500 360 470 C490 440 580 500 720 480 C860 460 950 500 1080 474 C1140 462 1180 470 1200 470 V600 H0Z', fill: '#1d2b1e', o: 1 },
];

export default function HillsLandscape({ animate = true, className = '' }) {
  return (
    <svg className={`hills ${animate ? 'hills--animate' : ''} ${className}`} viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="hills-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1c2430" />
          <stop offset="0.55" stopColor="#6d5a55" />
          <stop offset="0.85" stopColor="#d99a6c" />
          <stop offset="1" stopColor="#f0c08a" />
        </linearGradient>
        <radialGradient id="hills-sun" cx="0.68" cy="0.42" r="0.22">
          <stop offset="0" stopColor="#ffe2b0" stopOpacity="0.95" />
          <stop offset="1" stopColor="#ffe2b0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hills-mist" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3d9bd" stopOpacity="0" />
          <stop offset="1" stopColor="#f3d9bd" stopOpacity="0.35" />
        </linearGradient>
      </defs>
      <rect width="1200" height="600" fill="url(#hills-sky)" />
      <rect width="1200" height="600" fill="url(#hills-sun)" />
      {RIDGES.map((r, i) => (
        <g key={i} className={`hills-layer hills-layer--${i}`}>
          <path d={r.d} fill={r.fill} opacity={r.o} />
          {i < 3 && <path d={r.d} fill="url(#hills-mist)" />}
        </g>
      ))}
    </svg>
  );
}
