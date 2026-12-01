import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Building2, Footprints, Map as MapIcon, RotateCcw, Rotate3d, X } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { MuseumViewer, VIEWS, webglAvailable } from './museumViewer';
// Compressed web versions shared with the Tourism experience (public/models/kandt-house).
// Phones get the lighter model.
const modelUrl = typeof window !== 'undefined' && (window.matchMedia?.('(pointer: coarse)').matches || (navigator.deviceMemory || 8) <= 4)
  ? '/models/kandt-house/kandt-house-low.glb'
  : '/models/kandt-house/kandt-house-high.glb';
const skyUrl = '/models/kandt-house/sky.hdr';
import './KandtTour.css';

const MODEL_MB = 12;
const FOCUSABLE = 'button:not([disabled]), select, [href], input, [tabindex]:not([tabindex="-1"])';
const MOVE_KEYS = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight']);

/**
 * Full-screen 3D tour of the Kandt House Museum. Rendered over the page that
 * opened it (so closing returns the visitor exactly where they were).
 * Loaded lazily: three.js and the model are only fetched when this mounts.
 *
 * @param {{ place: {name, description, image, province}, onClose: () => void }} props
 */
export default function KandtTour({ place, onClose }) {
  const { t } = useLanguage();
  const rootRef = useRef(null);
  const stageRef = useRef(null);
  const mapRef = useRef(null);
  const closeRef = useRef(null);
  const viewerRef = useRef(null);
  const [status, setStatus] = useState(() => (webglAvailable() ? 'loading' : 'nowebgl'));
  const [progress, setProgress] = useState(0);
  const [mode, setMode] = useState('orbit');
  const [roofVisible, setRoofVisible] = useState(true);
  const [hotspots, setHotspots] = useState([]);
  const [info, setInfo] = useState(null);
  const [hover, setHover] = useState(null);
  const [showHelp, setShowHelp] = useState(true);
  const [reducedMotion] = useState(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
  const [coarse] = useState(() => window.matchMedia?.('(pointer: coarse)').matches ?? false);

  // ── viewer lifecycle ───────────────────────────────────────────────────────
  useEffect(() => {
    if (status === 'nowebgl' || !stageRef.current) return undefined;
    let viewer;
    try {
      viewer = new MuseumViewer(stageRef.current, {
        modelUrl, skyUrl, reducedMotion, coarsePointer: coarse, label: t('tour.canvasLabel'),
        onProgress: (p) => setProgress(p),
        onLoad: ({ hotspots: hs }) => { setHotspots(hs); setStatus('ready'); },
        onError: (err) => { console.error('Kandt tour failed to load', err); setStatus('error'); },
        onModeChange: setMode,
        onRoofChange: setRoofVisible,
        onInfo: setInfo,
        onHover: setHover,
        onFrame: () => drawMap(mapRef.current, viewer.mapState()),
      });
    } catch (err) {
      console.error('Kandt tour could not start', err);
      setStatus('error');
      return undefined;
    }
    viewerRef.current = viewer;
    if (import.meta.env.DEV) window.kandtTour = viewer;     // handy for manual testing in dev only
    return () => {
      viewer.dispose();
      viewerRef.current = null;
      if (import.meta.env.DEV) delete window.kandtTour;
    };
    // the viewer is created once per mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── dialog behaviour: initial focus, Escape, focus trap, scroll lock, key forwarding ─
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKeyDown = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); onClose(); return; }
      if (e.key === 'Tab' && rootRef.current) {
        const els = [...rootRef.current.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
        if (els.length) {
          const first = els[0], last = els[els.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
        return;
      }
      const tag = e.target?.tagName;
      if (tag === 'SELECT' || tag === 'INPUT' || tag === 'TEXTAREA') return;
      const v = viewerRef.current;
      if (v && v.mode === 'walk' && MOVE_KEYS.has(e.code)) {
        e.preventDefault();
        v.keyDown(e.code);
        setShowHelp(false);
      }
    };
    const onKeyUp = (e) => viewerRef.current?.keyUp(e.code);
    const onBlur = () => viewerRef.current?.clearKeys();
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  const toggleMode = () => viewerRef.current?.setMode(mode === 'orbit' ? 'walk' : 'orbit');
  const goTo = (id) => { if (id) { viewerRef.current?.goTo(id); setShowHelp(false); } };
  const roomSpots = hotspots.filter((h) => h.type === 'room');
  const outdoorSpots = hotspots.filter((h) => h.type === 'outdoor');

  return (
    <div className="tour" ref={rootRef} role="dialog" aria-modal="true" aria-labelledby="tour-title">
      <header className="tour-bar">
        <button type="button" ref={closeRef} className="tour-btn tour-back" onClick={onClose}>
          <ArrowLeft size={15} aria-hidden="true" /> <span>{t('tour.backToMap')}</span>
        </button>
        <h2 id="tour-title">{t('tour.title')}</h2>
        <button type="button" className="tour-icon-btn" onClick={onClose} aria-label={t('tour.close')}>
          <X size={18} />
        </button>
      </header>

      <div className="tour-stage" ref={stageRef} />

      {status === 'loading' && (
        <div className="tour-overlay" aria-live="polite">
          <div className="tour-loading">
            <Building2 size={22} aria-hidden="true" />
            <p>{t('tour.loading', { size: MODEL_MB })}</p>
            <div className="tour-progress" role="progressbar" aria-label={t('tour.loadingLabel')}
              aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
              <span style={{ width: `${Math.round(progress * 100)}%` }} />
            </div>
            <small>{Math.round(progress * 100)}%</small>
          </div>
        </div>
      )}

      {(status === 'error' || status === 'nowebgl') && (
        <div className="tour-overlay tour-overlay--solid">
          <div className="tour-fallback" role="alert">
            <h3>{status === 'nowebgl' ? t('tour.noWebglTitle') : t('tour.errorTitle')}</h3>
            <p>{status === 'nowebgl' ? t('tour.noWebglText') : t('tour.errorText')}</p>
            {place && (
              <article className="tour-fallback-place">
                {place.image && <img src={place.image} alt="" />}
                <div>
                  <strong>{place.name}</strong>
                  {place.province && <small>{place.province}</small>}
                  <p>{place.description}</p>
                </div>
              </article>
            )}
            <button type="button" className="tour-btn tour-btn--primary" onClick={onClose}>
              <ArrowLeft size={14} aria-hidden="true" /> {t('tour.backToMap')}
            </button>
          </div>
        </div>
      )}

      {status === 'ready' && (
        <>
          <div className="tour-panel tour-map" aria-hidden="true">
            <canvas ref={mapRef} />
          </div>

          {showHelp && (
            <div className="tour-panel tour-help" role="note">
              <p>{mode === 'orbit' ? t('tour.helpOrbit') : (coarse ? t('tour.helpWalkTouch') : t('tour.helpWalk'))}</p>
              <button type="button" className="tour-link" onClick={() => setShowHelp(false)}>{t('tour.gotIt')}</button>
            </div>
          )}

          {info && (
            <div className="tour-panel tour-info" role="status">
              <button type="button" className="tour-icon-btn tour-info-close" onClick={() => setInfo(null)} aria-label={t('tour.close')}>
                <X size={14} />
              </button>
              <strong>{info.title}</strong>
              {info.description && <p>{info.description}</p>}
            </div>
          )}

          {hover && !coarse && (
            <div className="tour-tip" style={{ left: hover.x + 12, top: hover.y + 12 }}>{hover.title}</div>
          )}

          {mode === 'walk' && coarse && <Joystick viewerRef={viewerRef} label={t('tour.joystick')} />}

          <div className="tour-panel tour-toolbar" role="toolbar" aria-label={t('tour.controls')}>
            <button type="button" className="tour-btn tour-btn--primary" onClick={toggleMode} aria-pressed={mode === 'walk'}>
              {mode === 'orbit' ? <Footprints size={14} aria-hidden="true" /> : <Rotate3d size={14} aria-hidden="true" />}
              {mode === 'orbit' ? t('tour.walk') : t('tour.orbit')}
            </button>
            <button type="button" className="tour-btn" onClick={() => viewerRef.current?.reset()}>
              <RotateCcw size={14} aria-hidden="true" /> {t('tour.reset')}
            </button>
            <button type="button" className="tour-btn" onClick={() => viewerRef.current?.toggleRoof()} aria-pressed={!roofVisible}>
              {roofVisible ? t('tour.hideRoof') : t('tour.showRoof')}
            </button>
            <label className="tour-goto">
              <MapIcon size={14} aria-hidden="true" />
              <span className="sr-only">{t('tour.goTo')}</span>
              <select value="" onChange={(e) => goTo(e.target.value)} aria-label={t('tour.goTo')}>
                <option value="">{t('tour.goTo')}</option>
                <optgroup label={t('tour.rooms')}>
                  {roomSpots.map((h) => <option key={h.id} value={h.id}>{h.title}</option>)}
                </optgroup>
                <optgroup label={t('tour.outside')}>
                  {outdoorSpots.map((h) => <option key={h.id} value={h.id}>{h.title}</option>)}
                </optgroup>
              </select>
            </label>
            {mode === 'orbit' && (
              <span className="tour-views" role="group" aria-label={t('tour.views')}>
                {Object.keys(VIEWS).map((v) => (
                  <button key={v} type="button" className="tour-btn tour-btn--ghost" onClick={() => viewerRef.current?.setView(v)}>
                    {t(`tour.view.${v}`)}
                  </button>
                ))}
              </span>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function Joystick({ viewerRef, label }) {
  const padRef = useRef(null);
  const [knob, setKnob] = useState([0, 0]);
  const idRef = useRef(null);
  const move = useCallback((e) => {
    const r = padRef.current.getBoundingClientRect(), R = r.width / 2;
    let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R;
    const l = Math.hypot(x, y);
    if (l > 1) { x /= l; y /= l; }
    viewerRef.current?.setJoystick(x, y, true);
    setKnob([x * R * 0.6, y * R * 0.6]);
  }, [viewerRef]);
  const end = (e) => {
    if (e.pointerId !== idRef.current) return;
    idRef.current = null;
    viewerRef.current?.setJoystick(0, 0, false);
    setKnob([0, 0]);
  };
  return (
    <div
      ref={padRef}
      className="tour-joystick"
      role="application"
      aria-label={label}
      onPointerDown={(e) => {
        idRef.current = e.pointerId;
        e.preventDefault();
        move(e);
        // keep receiving moves when the finger slides off the pad (can throw for inactive pointers)
        try { padRef.current.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      }}
      onPointerMove={(e) => { if (e.pointerId === idRef.current) move(e); }}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <span style={{ transform: `translate(${knob[0]}px, ${knob[1]}px)` }} />
    </div>
  );
}

// Mini floor plan: rooms, doors, and the visitor's position and heading.
function drawMap(canvas, s) {
  if (!canvas || !s) return;
  const dpr = Math.min(window.devicePixelRatio, 2), W = canvas.clientWidth, H = canvas.clientHeight;
  if (!W || !H) return;
  if (canvas.width !== Math.round(W * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
  const ctx = canvas.getContext('2d');
  const x0 = s.house.min.x - 2, x1 = s.house.max.x + 2, z0 = s.house.min.z - 2, z1 = s.verandah.max.z + 3;
  const k = Math.min(W / (x1 - x0), H / (z1 - z0));
  const ox = (W - (x1 - x0) * k) / 2, oz = (H - (z1 - z0) * k) / 2;
  const P = (x, z) => [ox + (x - x0) * k, oz + (z - z0) * k];
  const rect = (b, fill, stroke) => {
    const [a, c] = [P(b[0], b[1]), P(b[2], b[3])];
    ctx.fillStyle = fill; ctx.fillRect(a[0], a[1], c[0] - a[0], c[1] - a[1]);
    if (stroke) { ctx.strokeStyle = stroke; ctx.strokeRect(a[0], a[1], c[0] - a[0], c[1] - a[1]); }
  };
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(70,95,55,0.55)'; ctx.fillRect(0, 0, W, H);
  rect([s.verandah.min.x, s.verandah.min.z, s.verandah.max.x, s.verandah.max.z], 'rgba(160,150,135,0.9)');
  rect([s.house.min.x, s.house.min.z, s.house.max.x, s.house.max.z], 'rgba(240,236,226,0.95)');
  ctx.font = `600 ${Math.max(9, k * 0.9)}px system-ui, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const r of s.rooms) {
    rect(r.b, r.id === s.here ? 'rgba(255,195,90,0.9)' : 'rgba(205,175,135,0.9)', 'rgba(80,60,40,0.6)');
    const [cx, cy] = P((r.b[0] + r.b[2]) / 2, (r.b[1] + r.b[3]) / 2);
    ctx.fillStyle = '#3b2a1c'; ctx.fillText(String(parseInt(r.id.split('_')[1], 10)), cx, cy);
  }
  ctx.fillStyle = '#4aa8d8';
  for (const d of s.doors) { const [x, y] = P(d.c.x, d.c.z); ctx.fillRect(x - 2, y - 2, 4, 4); }
  const inside = s.px > x0 && s.px < x1 && s.pz > z0 && s.pz < z1;
  const [mx, my] = P(Math.min(Math.max(s.px, x0 + 0.5), x1 - 0.5), Math.min(Math.max(s.pz, z0 + 0.5), z1 - 0.5));
  ctx.save(); ctx.translate(mx, my); ctx.rotate(-s.yaw);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, k * 3, -Math.PI / 2 - 0.5, -Math.PI / 2 + 0.5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = inside ? '#e0412b' : '#ffffff'; ctx.strokeStyle = '#e0412b'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(5, 5); ctx.lineTo(0, 2); ctx.lineTo(-5, 5); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}
