import React from 'react';

/**
 * A schematic cross-section of Rwandan geology for the Mining card:
 * laterite soil over folded metasediments, a granite body, pegmatite veins
 * with dark tin/tantalum crystals. Illustrative, not to scale.
 */
export function StrataArt({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 400 300" role="img" aria-label="Illustrated cross-section of Rwanda's rock layers" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="sa-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E9DCCB" />
          <stop offset="1" stopColor="#F4ECE1" />
        </linearGradient>
        <pattern id="sa-schist" width="14" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">
          <path d="M0 4 Q3.5 1 7 4 T14 4" fill="none" stroke="#6F5A4E" strokeWidth="0.8" opacity="0.45" />
        </pattern>
        <pattern id="sa-granite" width="12" height="12" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.1" fill="#3B2F2A" opacity="0.5" />
          <circle cx="9" cy="8" r="0.9" fill="#F7F1E8" opacity="0.8" />
          <circle cx="6" cy="11" r="0.7" fill="#C98A73" opacity="0.7" />
        </pattern>
      </defs>
      <rect width="400" height="300" fill="url(#sa-sky)" />
      {/* hills */}
      <path d="M0 92 C40 60 80 58 120 80 C160 100 190 62 236 58 C282 54 312 92 352 84 C374 80 390 70 400 66 V300 H0Z" fill="#B5502F" />
      <path d="M0 104 C40 74 80 72 120 94 C160 114 190 76 236 72 C282 68 312 106 352 98 C374 94 390 84 400 80 V300 H0Z" fill="#9C4227" />
      {/* folded metasediments */}
      <path d="M0 122 C60 100 110 140 170 124 C230 108 280 142 340 126 C370 118 390 116 400 118 V300 H0Z" fill="#8A7466" />
      <path d="M0 122 C60 100 110 140 170 124 C230 108 280 142 340 126 C370 118 390 116 400 118 V300 H0Z" fill="url(#sa-schist)" />
      <path d="M0 168 C60 146 110 186 170 170 C230 154 280 188 340 172 C370 164 390 162 400 164" fill="none" stroke="#5E4B40" strokeWidth="1.2" opacity="0.6" />
      <path d="M0 206 C60 184 110 224 170 208 C230 192 280 226 340 210 C370 202 390 200 400 202" fill="none" stroke="#5E4B40" strokeWidth="1.2" opacity="0.6" />
      {/* granite body */}
      <path d="M150 300 C150 248 176 214 222 208 C270 202 304 236 312 300Z" fill="#CDB8A8" />
      <path d="M150 300 C150 248 176 214 222 208 C270 202 304 236 312 300Z" fill="url(#sa-granite)" />
      {/* pegmatite / quartz veins */}
      <path d="M196 214 L170 170 L182 150 L164 126" fill="none" stroke="#F3EEE6" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M262 212 L286 176 L278 150 L300 128" fill="none" stroke="#F3EEE6" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      {/* dark ore crystals */}
      <g fill="#2B2420">
        <path d="M172 168 l5 -3 l3 5 l-5 3z" />
        <path d="M180 152 l4 -2 l2 4 l-4 2z" />
        <path d="M284 175 l5 -2 l2 5 l-5 2z" />
        <path d="M279 151 l4 -3 l3 4 l-4 3z" />
      </g>
    </svg>
  );
}

/** Imigongo-inspired band: interlocking chevrons in black, white and earth red. */
export function ImigongoBand({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 240 16" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <pattern id="imigongo-band" width="24" height="16" patternUnits="userSpaceOnUse">
          <rect width="24" height="16" fill="#2A211D" />
          <path d="M0 16 L6 2 L12 16 L18 2 L24 16" fill="none" stroke="#F4ECE1" strokeWidth="2.4" strokeLinejoin="miter" />
          <path d="M3 16 L6 9 L9 16Z M15 16 L18 9 L21 16Z" fill="#B5502F" />
        </pattern>
      </defs>
      <rect width="240" height="16" fill="url(#imigongo-band)" />
    </svg>
  );
}
