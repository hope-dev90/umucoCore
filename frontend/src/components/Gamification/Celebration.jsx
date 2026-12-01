import React, { useEffect, useRef } from 'react';

// Brand palette only (UmucoCore browns, gold, cream, tea-green).
const COLORS = ['#8D493A', '#C88542', '#EADBC8', '#5B2A1E', '#2F6B3D', '#F6E3DB', '#D9A066'];

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Canvas confetti: two bursts from the lower corners plus a light rain of
 * imigongo-style triangles, diamonds and ribbons. Covers its positioned parent,
 * never blocks clicks, and stops by itself. Skipped for reduced-motion users.
 */
export function Celebration({ duration = 3200 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const rand = (a, b) => a + Math.random() * (b - a);
    const shapes = ['tri', 'diamond', 'ribbon', 'dot'];
    const pieces = [];
    const burst = (x, dir) => {
      for (let i = 0; i < 70; i++) {
        const angle = rand(-Math.PI / 2 - 0.55, -Math.PI / 2 + 0.55) + dir * 0.35;
        const speed = rand(7, 14);
        pieces.push({
          x, y: h + 10,
          vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
          size: rand(6, 11), rot: rand(0, Math.PI * 2), vr: rand(-0.25, 0.25),
          wobble: rand(0, Math.PI * 2), color: COLORS[(Math.random() * COLORS.length) | 0],
          shape: shapes[(Math.random() * shapes.length) | 0], life: 1,
        });
      }
    };
    burst(w * 0.12, 1);
    burst(w * 0.88, -1);
    // A second, softer wave from the top shortly after.
    const rain = setTimeout(() => {
      for (let i = 0; i < 45; i++) {
        pieces.push({
          x: rand(0, w), y: rand(-80, -10), vx: rand(-1, 1), vy: rand(1.5, 3.5),
          size: rand(5, 9), rot: rand(0, Math.PI * 2), vr: rand(-0.2, 0.2),
          wobble: rand(0, Math.PI * 2), color: COLORS[(Math.random() * COLORS.length) | 0],
          shape: shapes[(Math.random() * shapes.length) | 0], life: 1,
        });
      }
    }, 350);

    const draw = (p) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      const s = p.size;
      ctx.beginPath();
      if (p.shape === 'tri') {
        ctx.moveTo(0, -s / 2); ctx.lineTo(s / 2, s / 2); ctx.lineTo(-s / 2, s / 2); ctx.closePath();
      } else if (p.shape === 'diamond') {
        ctx.moveTo(0, -s / 2); ctx.lineTo(s / 2.6, 0); ctx.lineTo(0, s / 2); ctx.lineTo(-s / 2.6, 0); ctx.closePath();
      } else if (p.shape === 'ribbon') {
        // A ribbon flips as it falls: squash its width with a sine.
        ctx.scale(Math.cos(p.wobble), 1);
        ctx.rect(-s / 4, -s, s / 2, s * 2);
      } else {
        ctx.arc(0, 0, s / 3, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.restore();
    };

    let raf = 0;
    const start = performance.now();
    const tick = (now) => {
      const elapsed = now - start;
      ctx.clearRect(0, 0, w, h);
      for (const p of pieces) {
        p.vy += 0.22;          // gravity
        p.vx *= 0.985;         // air
        p.vy *= 0.985;
        p.wobble += 0.12;
        p.x += p.vx + Math.sin(p.wobble) * 0.6;
        p.y += p.vy;
        p.rot += p.vr;
        if (elapsed > duration - 900) p.life -= 0.02;
        draw(p);
      }
      if (elapsed < duration) raf = requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, w, h);
    };
    raf = requestAnimationFrame(tick);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(rain);
      window.removeEventListener('resize', resize);
    };
  }, [duration]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 2 }}
    />
  );
}

/** Ring that draws itself, then a check mark: the "done" moment, without emoji. */
export function DoneMark({ size = 64 }) {
  const reduce = prefersReducedMotion();
  const anim = (name, dur, delay) => (reduce ? undefined : `${name} ${dur}s cubic-bezier(.65,0,.35,1) ${delay}s both`);
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" style={{ display: 'block', margin: '0 auto' }}>
      <style>{`
        @keyframes umDrawRing { from { stroke-dashoffset: 176; } to { stroke-dashoffset: 0; } }
        @keyframes umDrawCheck { from { stroke-dashoffset: 40; } to { stroke-dashoffset: 0; } }
        @keyframes umPop { 0% { transform: scale(.6); opacity: 0; } 60% { transform: scale(1.08); opacity: 1; } 100% { transform: scale(1); } }
      `}</style>
      <g style={{ transformOrigin: '32px 32px', animation: reduce ? undefined : 'umPop .5s ease-out both' }}>
        <circle cx="32" cy="32" r="28" fill="#F6E3DB" />
        <circle cx="32" cy="32" r="28" fill="none" stroke="#8D493A" strokeWidth="4" strokeLinecap="round"
          strokeDasharray="176" style={{ animation: anim('umDrawRing', 0.7, 0.1), transform: 'rotate(-90deg)', transformOrigin: '32px 32px' }} />
        <path d="M20 33 l8 8 l16 -17" fill="none" stroke="#8D493A" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"
          strokeDasharray="40" style={{ animation: anim('umDrawCheck', 0.4, 0.7) }} />
      </g>
    </svg>
  );
}
