import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';

// Six imigongo-style patterns (zigzags, diamonds, chevrons, spirals of squares)
// in the site's browns and cream, drawn as tiny SVG tiles.
const svg = (body, bg) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'><rect width='40' height='40' fill='${bg}'/>${body}</svg>`)}")`;
const FACES = [
  svg("<path d='M0 30 L10 10 L20 30 L30 10 L40 30' fill='none' stroke='#FDFBF7' stroke-width='5'/>", '#8D493A'),
  svg("<path d='M20 2 L38 20 L20 38 L2 20 Z' fill='none' stroke='#2C1A14' stroke-width='4'/><path d='M20 12 L28 20 L20 28 L12 20 Z' fill='#8D493A'/>", '#EADBC8'),
  svg("<path d='M0 12 L20 2 L40 12 M0 26 L20 16 L40 26 M0 40 L20 30 L40 40' fill='none' stroke='#EADBC8' stroke-width='4'/>", '#5B2A1E'),
  svg("<rect x='5' y='5' width='30' height='30' fill='none' stroke='#FDFBF7' stroke-width='4'/><rect x='14' y='14' width='12' height='12' fill='#FDFBF7'/>", '#C88542'),
  svg("<path d='M0 0 L20 20 L0 40 M40 0 L20 20 L40 40' fill='none' stroke='#8D493A' stroke-width='5'/>", '#F6E3DB'),
  svg("<path d='M0 20 L10 10 L20 20 L30 10 L40 20 M0 34 L10 24 L20 34 L30 24 L40 34' fill='none' stroke='#C88542' stroke-width='4'/>", '#2C1A14'),
];
const FACE_TRANSFORMS = (half) => [
  `rotateY(0deg) translateZ(${half}px)`,
  `rotateY(90deg) translateZ(${half}px)`,
  `rotateY(180deg) translateZ(${half}px)`,
  `rotateY(-90deg) translateZ(${half}px)`,
  `rotateX(90deg) translateZ(${half}px)`,
  `rotateX(-90deg) translateZ(${half}px)`,
];

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * A small CSS-3D cube covered in imigongo patterns. It turns slowly on its
 * own, leans toward the pointer, and a tap (or Enter/Space) flings it into a
 * spin that settles with a soft bounce.
 */
const BURST_COLORS = ['#8D493A', '#C88542', '#5B2A1E', '#EADBC8', '#2F6B3D'];

const ImigongoCube = forwardRef(function ImigongoCube({ size = 76, label = 'Spin the imigongo cube', onSpin }, ref) {
  const cubeRef = useRef(null);
  const [burst, setBurst] = useState(0); // bump to replay the burst of pieces
  const shadowRef = useRef(null);
  const state = useRef({ rx: -22, ry: 35, vx: 0, vy: 0.35, tiltX: 0, tiltY: 0, squash: 0 });

  useEffect(() => {
    const s = state.current;
    const apply = () => {
      if (!cubeRef.current) return;
      const scale = 1 - s.squash * 0.12;
      cubeRef.current.style.transform =
        `scale(${scale}, ${1 + s.squash * 0.08}) rotateX(${s.rx + s.tiltX}deg) rotateY(${s.ry + s.tiltY}deg)`;
      if (shadowRef.current) shadowRef.current.style.transform = `scale(${1 - Math.min(0.3, Math.abs(s.vy) / 60)})`;
    };
    apply();
    if (reducedMotion()) return undefined;

    let raf = 0;
    const tick = () => {
      // Spin decays back to a slow idle turn.
      s.vy += (0.35 - s.vy) * 0.03;
      s.vx += (0 - s.vx) * 0.04;
      s.ry += s.vy;
      s.rx += s.vx;
      s.rx += (-22 - s.rx) * 0.02; // drift back to a nice viewing angle
      s.squash *= 0.86;
      apply();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    // Lean toward the pointer anywhere in the window.
    const onMove = (e) => {
      const el = cubeRef.current?.parentElement;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
      const dy = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
      s.tiltY = Math.max(-25, Math.min(25, dx * 60));
      s.tiltX = Math.max(-25, Math.min(25, -dy * 60));
    };
    window.addEventListener('pointermove', onMove);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('pointermove', onMove); };
  }, []);

  const spin = () => {
    const s = state.current;
    s.vy += 18 + Math.random() * 10;
    s.vx += (Math.random() - 0.5) * 14;
    s.squash = 1;
    if (reducedMotion()) { s.ry += 90; s.squash = 0; }
    else setBurst((n) => n + 1);
  };
  useImperativeHandle(ref, () => ({ spin }), []);

  const half = size / 2;
  return (
    <button
      type="button"
      onClick={() => { spin(); onSpin?.(); }}
      aria-label={label}
      title={label}
      style={{
        display: 'block', margin: '4px auto 14px', padding: 0, border: 'none', background: 'none', cursor: 'pointer',
        width: size * 1.6, height: size * 1.45, perspective: size * 7, touchAction: 'manipulation',
      }}
    >
      <div style={{ position: 'relative', width: size, height: size, margin: `${size * 0.12}px auto 0`, transformStyle: 'preserve-3d' }}>
        {burst > 0 && (
          <span key={burst} aria-hidden="true" style={{ position: 'absolute', left: '50%', top: '50%', width: 0, height: 0 }}>
            {Array.from({ length: 14 }, (_, i) => {
              const angle = (i / 14) * Math.PI * 2;
              const dist = size * (0.85 + (i % 3) * 0.18);
              return (
                <i
                  key={i}
                  className="imigongo-burst"
                  style={{
                    '--bx': `${Math.cos(angle) * dist}px`, '--by': `${Math.sin(angle) * dist}px`, '--br': `${i * 47}deg`,
                    borderBottomColor: BURST_COLORS[i % BURST_COLORS.length], animationDelay: `${(i % 4) * 25}ms`,
                  }}
                />
              );
            })}
          </span>
        )}
        <div ref={cubeRef} style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d', willChange: 'transform' }}>
          {FACES.map((bg, i) => (
            <span
              key={i}
              style={{
                position: 'absolute', inset: 0, backgroundImage: bg, backgroundSize: `${size / 2}px ${size / 2}px`,
                transform: FACE_TRANSFORMS(half)[i], borderRadius: 6,
                boxShadow: 'inset 0 0 0 2px rgba(44,26,20,0.18)', backfaceVisibility: 'hidden',
              }}
            />
          ))}
        </div>
      </div>
      <div
        ref={shadowRef}
        aria-hidden="true"
        style={{ width: size * 0.9, height: 10, margin: `${size * 0.22}px auto 0`, borderRadius: '50%', background: 'rgba(44,26,20,0.16)', filter: 'blur(3px)' }}
      />
    </button>
  );
});

export default ImigongoCube;
