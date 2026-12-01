import React, { useRef } from 'react';

/** On-screen joystick for walking on touch screens. Reports x/y in [-1, 1]. */
export default function Joystick({ onChange, label = 'Move' }) {
  const pad = useRef(null);
  const knob = useRef(null);
  const id = useRef(null);

  const move = (e) => {
    const r = pad.current.getBoundingClientRect();
    const R = r.width / 2;
    let x = (e.clientX - r.left - R) / R;
    let y = (e.clientY - r.top - R) / R;
    const l = Math.hypot(x, y);
    if (l > 1) { x /= l; y /= l; }
    knob.current.style.transform = `translate(${x * R * 0.6}px, ${y * R * 0.6}px)`;
    onChange(x, y);
  };
  const end = (e) => {
    if (e.pointerId !== id.current) return;
    id.current = null;
    knob.current.style.transform = '';
    onChange(0, 0);
  };

  return (
    <div
      ref={pad}
      className="tjoy"
      role="application"
      aria-label={label}
      onPointerDown={(e) => { id.current = e.pointerId; pad.current.setPointerCapture(e.pointerId); move(e); e.preventDefault(); }}
      onPointerMove={(e) => { if (e.pointerId === id.current) move(e); }}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <div ref={knob} className="tjoy-knob" />
    </div>
  );
}
