import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { apiJson, apiFetch } from '../../config/api';
import { SCENES } from './scenes';
import HillsLandscape from './components/HillsLandscape';

const CATEGORY_ORDER = ['historical', 'heritage', 'nature'];

function SceneCard({ scene, status, t, onOpen }) {
  const locked = status && !status.unlocked;
  const pct = status?.challenges ? Math.round((status.completed / status.challenges) * 100) : 0;
  return (
    <article className={`tdash-scene ${locked ? 'is-locked' : ''}`} aria-labelledby={`scene-${scene.slug}`}>
      <div className="tdash-scene-media">
        <img src={scene.image} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} />
        <span className={`tdash-pill ${locked ? 'tdash-pill--premium' : 'tdash-pill--free'}`}>
          {locked ? t('tour.dash.locked') : t('tour.dash.free')}
        </span>
      </div>
      <div className="tdash-scene-body">
        <h3 id={`scene-${scene.slug}`}>{t(`tour.scene.${scene.slug}.title`)}</h3>
        <p>{t(`tour.scene.${scene.slug}.summary`)}</p>
        <p className="tdash-objective">{t(`tour.scene.${scene.slug}.objective`)}</p>
        {status && status.challenges > 0 && (
          <div className="tdash-progress" aria-label={t('tour.dash.challengesDone', { done: status.completed, total: status.challenges })}>
            <div className="tdash-progress-bar"><span style={{ width: `${pct}%` }} /></div>
            <small>{t('tour.dash.challengesDone', { done: status.completed, total: status.challenges })}</small>
          </div>
        )}
        <button type="button" className="tdash-btn" onClick={() => onOpen(scene.slug)}>
          {locked ? t('tour.dash.preview') : t('tour.dash.enter')} <span aria-hidden="true">→</span>
        </button>
      </div>
    </article>
  );
}

export default function TourismDashboard({ onReplayIntro }) {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [scenes, setScenes] = useState(null);
  const [destinations, setDestinations] = useState([]);
  const [saved, setSaved] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      apiJson('/api/tourism/scenes'),
      apiJson('/api/tourism/destinations'),
      apiJson('/api/saved').catch(() => ({ items: [] })),
    ]).then(([s, d, sv]) => {
      setScenes(s.scenes || []);
      setDestinations(d.destinations || []);
      setSaved((sv.items || []).filter((i) => i.item_type === 'destination'));
    }).catch((e) => setError(e.message));
  }, []);

  // Deep link from the Saved page: /tourism?destination=<slug>
  useEffect(() => {
    const slug = params.get('destination');
    if (!slug || !destinations.length) return;
    document.getElementById(`dest-${slug}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [params, destinations]);

  const statusBySlug = useMemo(() => Object.fromEntries((scenes || []).map((s) => [s.slug, s])), [scenes]);
  const totals = useMemo(() => (scenes || []).reduce((a, s) => ({ done: a.done + s.completed, total: a.total + s.challenges }), { done: 0, total: 0 }), [scenes]);
  const savedIds = new Set(saved.map((s) => String(s.item_id)));
  const continueSlug = SCENES.find((s) => statusBySlug[s.slug]?.unlocked && statusBySlug[s.slug]?.completed > 0 && statusBySlug[s.slug]?.completed < statusBySlug[s.slug]?.challenges)?.slug;

  const toggleSave = async (d) => {
    const isSaved = savedIds.has(String(d.id));
    try {
      if (isSaved) {
        await apiFetch(`/api/saved/${d.id}?type=destination`, { method: 'DELETE' });
        setSaved((s) => s.filter((x) => String(x.item_id) !== String(d.id)));
      } else {
        const item = await apiJson('/api/saved', {
          method: 'POST',
          body: JSON.stringify({ itemType: 'destination', itemId: d.id, itemTitle: d.name, itemSubtitle: d.region, itemImage: d.image_url, itemMeta: { slug: d.slug, experience: 'tourism' } }),
        });
        setSaved((s) => [...s, item]);
      }
    } catch { /* keep the current state */ }
  };

  const grouped = CATEGORY_ORDER.map((cat) => ({ cat, items: destinations.filter((d) => d.category === cat) })).filter((g) => g.items.length);

  return (
    <div className="tdash">
      <section className="tdash-hero">
        <HillsLandscape animate={false} className="tdash-hero-bg" />
        <div className="tdash-hero-copy">
          <p className="tdash-eyebrow">{t('tour.dash.eyebrow')}</p>
          <h1>{t('tour.dash.title')}</h1>
          <p className="tdash-lede">{t('tour.dash.lede')}</p>
          <div className="tdash-hero-actions">
            {continueSlug && (
              <button type="button" className="tdash-btn tdash-btn--light" onClick={() => navigate(`/tourism/${continueSlug}`)}>
                {t('tour.dash.continue')}: {t(`tour.scene.${continueSlug}.title`)} <span aria-hidden="true">→</span>
              </button>
            )}
            <button type="button" className="tdash-link" onClick={onReplayIntro}>{t('tour.dash.replay')}</button>
          </div>
        </div>
        {scenes && totals.total > 0 && (
          <div className="tdash-hero-stat" aria-label={t('tour.dash.progress')}>
            <span>{t('tour.dash.progress')}</span>
            <strong>{t('tour.dash.challengesDone', { done: totals.done, total: totals.total })}</strong>
          </div>
        )}
      </section>

      {error && <p className="tdash-error" role="alert">{error}</p>}

      <section className="tdash-section" aria-labelledby="tdash-3d">
        <h2 id="tdash-3d">{t('tour.dash.experiences')}</h2>
        <div className="tdash-scenes">
          {SCENES.map((s) => (
            <SceneCard key={s.slug} scene={s} status={statusBySlug[s.slug]} t={t} onOpen={(slug) => navigate(`/tourism/${slug}`)} />
          ))}
        </div>
      </section>

      {grouped.map(({ cat, items }) => (
        <section key={cat} className="tdash-section" aria-labelledby={`tdash-${cat}`}>
          <h2 id={`tdash-${cat}`}>{t(`tour.dash.${cat}`)}</h2>
          <div className="tdash-dests">
            {items.map((d) => (
              <article key={d.slug} id={`dest-${d.slug}`} className={`tdash-dest ${params.get('destination') === d.slug ? 'is-target' : ''}`}>
                <div className={`tdash-dest-media tdash-dest-media--${d.category}`}>
                  {d.image_url ? <img src={d.image_url} alt="" loading="lazy" /> : <span aria-hidden="true">{d.name.charAt(0)}</span>}
                </div>
                <div className="tdash-dest-body">
                  <p className="tdash-dest-region">{d.region}</p>
                  <h3>{d.name}</h3>
                  <p>{d.summary}</p>
                  {d.verification_status !== 'verified' && <p className="tdash-review">{t('tour.dash.underReview')}</p>}
                  <div className="tdash-dest-actions">
                    {d.scene_slug && (
                      <Link to={`/tourism/${d.scene_slug}`} className="tdash-chip">{t('tour.dash.related3d')}</Link>
                    )}
                    <button type="button" className={`tdash-chip ${savedIds.has(String(d.id)) ? 'is-on' : ''}`} aria-pressed={savedIds.has(String(d.id))} onClick={() => toggleSave(d)}>
                      {savedIds.has(String(d.id)) ? t('tour.dash.saved') : t('tour.dash.save')}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}

      <section className="tdash-section" aria-labelledby="tdash-saved">
        <h2 id="tdash-saved">{t('tour.dash.savedDestinations')}</h2>
        {saved.length === 0 ? <p className="tdash-empty">{t('tour.dash.noSaved')}</p> : (
          <ul className="tdash-saved">
            {saved.map((s) => (
              <li key={s.id}><a href={`#dest-${s.item_meta?.slug}`}>{s.item_title}</a><span>{s.item_subtitle}</span></li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
