import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, Navigate } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAccess } from '../../contexts/AccessContext';
import { apiJson, apiFetch } from '../../config/api';
import { sceneBySlug } from './scenes';
import { getQuality, saveQuality, supportsWebGL, QUALITY_LEVELS } from './three/quality';
import ChallengePanel from './components/ChallengePanel';
import Joystick from './components/Joystick';

const coarsePointer = () => window.matchMedia?.('(pointer: coarse)').matches;
const LOWER = { high: 'medium', medium: 'low' };

function InfoPanel({ info, t }) {
  if (!info) return <p className="tinfo-empty">{t('tour.view.selectPlace')}</p>;
  if (info.specimen) {
    const s = info.specimen;
    const hardness = s.hardness_min ? (s.hardness_max && s.hardness_max !== s.hardness_min ? `${Number(s.hardness_min)}–${Number(s.hardness_max)}` : `${Number(s.hardness_min)}`) : null;
    return (
      <div className="tinfo">
        <p className="tinfo-kind">{s.kind === 'rock' ? 'Rock' : 'Mineral'}</p>
        <h2>{s.name}</h2>
        <p>{s.summary}</p>
        <dl className="tinfo-props">
          {s.formula && <div><dt>{t('tour.view.formula')}</dt><dd>{s.formula}</dd></div>}
          {s.commodity && <div><dt>{t('tour.view.commodity')}</dt><dd>{s.commodity}</dd></div>}
          {hardness && <div><dt>{t('tour.view.hardness')}</dt><dd>{hardness}</dd></div>}
          {s.luster && <div><dt>{t('tour.view.luster')}</dt><dd>{s.luster}</dd></div>}
        </dl>
        <Link className="tinfo-link" to={`/mining/${s.kind === 'rock' ? 'rocks' : 'minerals'}/${s.slug}`}>{t('tour.view.openCatalogue')} →</Link>
      </div>
    );
  }
  if (info.isSpecimen) return <p className="tinfo-empty">{t('tour.view.selectPlace')}</p>;
  return (
    <div className="tinfo">
      <p className="tinfo-kind">{info.is_illustrative ? t('tour.view.illustrative') : t('tour.view.documented')}</p>
      <h2>{info.title}</h2>
      {info.locked ? <p className="tinfo-locked">{t('access.lockedTitle')}</p> : <p>{info.body}</p>}
      {info.verification_status && info.verification_status !== 'verified' && <p className="tinfo-review">{t('tour.view.underReview')}</p>}
    </div>
  );
}

function LockedScene({ slug, image, t, backTo }) {
  return (
    <div className="tlocked">
      <div className="tlocked-media"><img src={image} alt="" onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} /></div>
      <div className="tlocked-copy">
        <span className="tdash-pill tdash-pill--premium">{t('tour.dash.locked')}</span>
        <h1>{t('tour.locked.title', { scene: t(`tour.scene.${slug}.title`) })}</h1>
        <p>{t(`tour.scene.${slug}.summary`)}</p>
        <p>{t('tour.locked.body')}</p>
        <div className="tlocked-actions">
          <Link to="/pricing" className="tdash-btn">{t('tour.locked.plans')}</Link>
          <Link to={backTo} className="tdash-link">{t('tour.locked.back')}</Link>
        </div>
      </div>
    </div>
  );
}

// `slug` and `backTo` let other experiences (Mining) open a scene inside their own pages.
export default function SceneView({ slug: slugProp, backTo = '/tourism' } = {}) {
  const params = useParams();
  const slug = slugProp || params.slug;
  const meta = sceneBySlug(slug);
  const { t } = useLanguage();
  const access = useAccess();

  const [content, setContent] = useState(null); // { hotspots: [] } | { locked: true }
  const [challenges, setChallenges] = useState([]);
  const [selected, setSelected] = useState(null);
  const [active, setActive] = useState(null);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState('info');
  const [quality, setQualityState] = useState(() => getQuality());
  const [view, setView] = useState(() => (supportsWebGL() ? '3d' : '2d'));
  const [notice, setNotice] = useState(supportsWebGL() ? '' : 'noWebgl');
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState('orbit');
  const [roofOn, setRoofOn] = useState(true);
  const [exploded, setExploded] = useState(false);
  const [lowFps, setLowFps] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const selectRef = useRef(null);

  // Content and challenges (the server decides what is unlocked).
  useEffect(() => {
    if (!meta) return;
    setContent(null);
    apiFetch(`/api/tourism/scenes/${slug}`)
      .then(async (res) => {
        const body = await res.json().catch(() => ({}));
        if (res.ok) setContent(body);
        else setContent(body.code === 'PREMIUM_REQUIRED' ? { locked: true } : { hotspots: [], error: true });
      })
      .catch(() => setContent({ hotspots: [], error: true }));
    apiJson(`/api/challenges?scene=${slug}`).then((d) => setChallenges(d.challenges || [])).catch(() => setChallenges([]));
  }, [slug, meta]);

  const hotspotByKey = useMemo(() => Object.fromEntries((content?.hotspots || []).map((h) => [h.hotspot_key, h])), [content]);

  const submit = useCallback(async (challenge, answer) => {
    setBusy(true);
    try {
      const r = await apiJson(`/api/challenges/${challenge.slug}/submit`, { method: 'POST', body: JSON.stringify({ answer }) });
      setResult(r);
      if (r.correct) {
        setChallenges((list) => list.map((c) => (c.slug === challenge.slug ? { ...c, completed: true } : c)));
        if (r.xpAwarded) access.refresh();
      }
    } catch (e) {
      setResult({ correct: false, explanation: e.message });
    } finally {
      setBusy(false);
    }
  }, [access]);

  // Selection from the 3D scene or the 2D view.
  selectRef.current = ({ key, specimen, isSpecimen, auto }) => {
    const h = hotspotByKey[key];
    setSelected(specimen ? { specimen, isSpecimen } : h ? { ...h } : isSpecimen ? { isSpecimen } : null);
    if (!active) setTab('info');
    // `auto` marks the scene's own initial selection, which is never an answer.
    if (!auto && active && active.type === 'find' && !result?.correct && !busy) submit(active, { node: key });
  };

  // Create / destroy the 3D scene.
  useEffect(() => {
    if (!meta || view !== '3d' || !content || content.locked || !containerRef.current) return undefined;
    let cancelled = false;
    let stage = null;
    setLoading(true);
    setProgress(0);
    setLowFps(false);
    (async () => {
      try {
        const [{ createStage }, create] = await Promise.all([import('./three/core'), meta.load()]);
        if (cancelled) return;
        stage = createStage(containerRef.current, quality.level);
        stage.fps.onLow = () => setLowFps(true);
        const api = await create({
          stage,
          apiJson,
          onSelect: (sel) => selectRef.current?.(sel),
          onProgress: (p) => !cancelled && setProgress(p),
          onModeChange: (m) => !cancelled && setMode(m),
        });
        if (cancelled) { api.dispose?.(); return; }
        sceneRef.current = api;
        if (import.meta.env.DEV) { window.__umucoScene = api; window.__umucoStage = stage; } // manual testing only
        setMode(api.mode);
        setRoofOn(true);
        setExploded(false);
        setLoading(false);
      } catch (err) {
        console.error('3D scene failed', err);
        if (!cancelled) { setLoading(false); setView('2d'); setNotice('loadError'); }
      }
    })();
    return () => {
      cancelled = true;
      sceneRef.current?.dispose?.();
      sceneRef.current = null;
      stage?.dispose();
    };
  }, [meta, view, content, quality.level]);

  if (!meta) return <Navigate to={backTo} replace />;

  const setQuality = (level) => {
    saveQuality(level);
    setQualityState(level === 'auto' ? getQuality() : { level, auto: false });
  };
  const s = sceneRef.current;
  const places = content?.hotspots || [];
  const tourOrder = s?.tour;
  const nextStop = () => {
    if (!tourOrder) return;
    const i = tourOrder.indexOf(selected?.hotspot_key);
    s.goTo(tourOrder[(i + 1) % tourOrder.length]);
  };
  const goToPlace = (key) => {
    if (view === '3d' && s) s.goTo(key);
    else selectRef.current?.({ key });
    setSheetOpen(true);
    setTab('info');
  };

  if (content?.locked) {
    return <div className="tscene tscene--locked"><LockedScene slug={slug} image={meta.image} t={t} backTo={backTo} /></div>;
  }

  return (
    <div className="tscene">
      <header className="tscene-bar">
        <Link to={backTo} className="tscene-back">← {t('tour.view.back')}</Link>
        <h1>{t(`tour.scene.${slug}.title`)}</h1>
        <div className="tscene-tools">
          {view === '3d' && s?.modes?.length > 1 && (
            <button type="button" className="ttool" aria-pressed={mode === 'walk'} onClick={() => s.setMode(mode === 'walk' ? 'orbit' : 'walk')}>
              {mode === 'walk' ? t('tour.view.orbit') : t('tour.view.walk')}
            </button>
          )}
          {view === '3d' && s?.toggleRoof && (
            <button type="button" className="ttool" aria-pressed={!roofOn} onClick={() => setRoofOn(s.toggleRoof())}>
              {roofOn ? t('tour.view.roofHide') : t('tour.view.roofShow')}
            </button>
          )}
          {view === '3d' && s?.toggleExplode && (
            <button type="button" className="ttool" aria-pressed={exploded} onClick={() => setExploded(s.toggleExplode())}>
              {exploded ? t('tour.view.collapse') : t('tour.view.explode')}
            </button>
          )}
          {view === '3d' && s && <button type="button" className="ttool" onClick={() => s.reset()}>{t('tour.view.reset')}</button>}
          {view === '3d' && (
            <label className="ttool ttool--select">
              <span className="sr-only">{t('tour.view.quality')}</span>
              <select value={quality.auto ? 'auto' : quality.level} onChange={(e) => setQuality(e.target.value)} aria-label={t('tour.view.quality')}>
                <option value="auto">{t('tour.view.quality')}: {t('tour.view.qualityAuto')}</option>
                {QUALITY_LEVELS.map((l) => <option key={l} value={l}>{t('tour.view.quality')}: {t(`tour.view.${l}`)}</option>)}
              </select>
            </label>
          )}
          {supportsWebGL() && (
            <button type="button" className="ttool" onClick={() => { setNotice(''); setView(view === '3d' ? '2d' : '3d'); }}>
              {view === '3d' ? t('tour.view.mode2d') : t('tour.view.mode3d')}
            </button>
          )}
        </div>
      </header>

      <div className="tscene-body">
        <div className="tscene-stage">
          {view === '3d' ? (
            <>
              <div ref={containerRef} className="tscene-canvas" />
              {loading && (
                <div className="tscene-loading" role="status">
                  <p>{t('tour.view.loading')}</p>
                  <div className="tscene-loadbar"><span style={{ width: `${Math.round(progress * 100)}%` }} /></div>
                </div>
              )}
              {!loading && (
                <p className="tscene-help">{mode === 'walk' ? t('tour.view.help.walk') : t('tour.view.help.orbit')}</p>
              )}
              {!loading && mode === 'walk' && coarsePointer() && <Joystick onChange={(x, y) => s?.setJoystick(x, y)} label={t('tour.view.walk')} />}
              {lowFps && (
                <div className="tscene-toast" role="alert">
                  <span>{t('tour.view.lowFps')}</span>
                  {LOWER[quality.level]
                    ? <button type="button" onClick={() => { setLowFps(false); setQuality(LOWER[quality.level]); }}>{t('tour.view.lowerQuality')}</button>
                    : <button type="button" onClick={() => { setLowFps(false); setView('2d'); }}>{t('tour.view.use2d')}</button>}
                  <button type="button" aria-label={t('tour.view.close')} onClick={() => setLowFps(false)}>×</button>
                </div>
              )}
              {tourOrder && !loading && <button type="button" className="tscene-next" onClick={nextStop}>{t('tour.view.next')} →</button>}
            </>
          ) : (
            <div className="tscene-2d">
              {notice && <p className="tscene-notice">{t(`tour.view.${notice}`)}</p>}
              <img className="tscene-2d-img" src={meta.image} alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
              <ul className="tscene-2d-grid">
                {places.map((h) => (
                  <li key={h.hotspot_key}>
                    <button type="button" className={selected?.hotspot_key === h.hotspot_key ? 'is-on' : ''} onClick={() => goToPlace(h.hotspot_key)}>
                      <strong>{h.title}</strong>
                      <small>{h.is_illustrative ? t('tour.view.illustrative') : t('tour.view.documented')}</small>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <aside className={`tscene-side ${sheetOpen ? 'is-open' : ''}`}>
          <button type="button" className="tscene-grip" aria-expanded={sheetOpen} onClick={() => setSheetOpen((o) => !o)}>
            <span aria-hidden="true" />
            <span className="sr-only">{sheetOpen ? t('tour.view.close') : t('tour.view.places')}</span>
          </button>
          <div className="tscene-tabs" role="tablist">
            {['info', 'places', 'challenges'].map((k) => (
              <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'is-on' : ''}
                onClick={() => { setTab(k); setSheetOpen(true); }}>
                {k === 'info' ? (selected?.title || selected?.specimen?.name || t('tour.view.places')).slice(0, 18) : k === 'places' ? t('tour.view.places') : `${t('tour.ch.title')} ${challenges.filter((c) => c.completed).length}/${challenges.length}`}
              </button>
            ))}
          </div>
          <div className="tscene-panel">
            {tab === 'info' && <InfoPanel info={selected} t={t} />}
            {tab === 'places' && (
              <ul className="tplaces">
                {places.map((h) => (
                  <li key={h.hotspot_key}><button type="button" onClick={() => goToPlace(h.hotspot_key)}>{h.title}</button></li>
                ))}
                {s?.specimens?.map((sp) => (
                  <li key={sp.key}><button type="button" onClick={() => goToPlace(sp.key)}>{s.catalogue?.[sp.key]?.name || sp.slug}</button></li>
                ))}
              </ul>
            )}
            {tab === 'challenges' && (
              <ChallengePanel
                challenges={challenges}
                active={active}
                result={result}
                busy={busy}
                onStart={(c) => { setActive(c); setResult(null); }}
                onExit={() => { setActive(null); setResult(null); }}
                onSubmit={submit}
              />
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
