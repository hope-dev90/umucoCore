import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import Photo from '../../components/ecosystem/Photo';
import LogoLoader from '../../components/LogoLoader';
import { TOURISM_IMAGES } from '../../data/sectorImages';
import { SCENES } from './scenes';
import { useTourismData, CATEGORIES } from './useTourismData';
// Shares the section, table and card styles of the Mining dashboard.
import '../mining/dashboard/MiningDashboard.css';
import './TourismHome.css';

const Arrow = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);

export function DestinationCard({ d, t, saved, onToggleSave }) {
  const image = TOURISM_IMAGES[d.slug] || (d.image_url ? { src: d.image_url, alt: d.name } : null);
  return (
    <article id={`dest-${d.slug}`} className="td-dest">
      <Link to={`/tourism/destinations/${d.slug}`} className="td-dest-media" tabIndex={-1} aria-hidden="true">
        <Photo image={image} ratio="16 / 10" creditLink={false} fallbackLabel={d.name} />
      </Link>
      <div className="td-dest-body">
        <span className="md-article-section">{t(`tour.dash.${d.category}`)} · {d.region}</span>
        <h3><Link to={`/tourism/destinations/${d.slug}`}>{d.name}</Link></h3>
        <p>{d.summary}</p>
        {d.verification_status !== 'verified' && <p className="td-review">{t('tour.dash.underReview')}</p>}
        <div className="td-dest-actions">
          {d.scene_slug && <Link to={`/tourism/${d.scene_slug}`} className="td-chip td-chip--3d">{t('tour.dash.related3d')}</Link>}
          <button type="button" className={`td-chip ${saved ? 'is-on' : ''}`} aria-pressed={saved} onClick={() => onToggleSave(d)}>
            {saved ? t('tour.dash.saved') : t('tour.dash.save')}
          </button>
        </div>
      </div>
    </article>
  );
}

/** Tourism dashboard home (/tourism). */
export default function TourismHome({ onReplayIntro }) {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { scenes, destinations, saved, error, loading, isSaved, toggleSave, reload } = useTourismData();

  const status = useMemo(() => Object.fromEntries((scenes || []).map((s) => [s.slug, s])), [scenes]);
  const totals = useMemo(() => (scenes || []).reduce((a, s) => ({ done: a.done + s.completed, total: a.total + s.challenges }), { done: 0, total: 0 }), [scenes]);
  const continueSlug = SCENES.find((s) => status[s.slug]?.unlocked && status[s.slug]?.completed > 0 && status[s.slug]?.completed < status[s.slug]?.challenges)?.slug;
  const dests = destinations || [];
  // Four featured places: the first of each category, then the next ones in order.
  const featured = useMemo(() => {
    const firsts = CATEGORIES.map((c) => dests.find((d) => d.category === c)).filter(Boolean);
    return [...firsts, ...dests.filter((d) => !firsts.includes(d))].slice(0, 4);
  }, [dests]);

  const counts = [
    { key: 'dest', label: t('tour.home.countDestinations'), value: destinations ? dests.length : '—', to: '/tourism/destinations' },
    { key: '3d', label: t('tour.home.count3d'), value: SCENES.length, to: '#td-3d' },
    { key: 'ch', label: t('tour.home.countChallenges'), value: scenes ? `${totals.done} / ${totals.total}` : '—', to: '#td-3d' },
    { key: 'saved', label: t('tour.dash.savedDestinations'), value: destinations ? saved.length : '—', to: '#td-saved' },
  ];

  return (
    <div className="md td">
      <section className="md-hero" aria-labelledby="td-hero-title">
        <Photo image={TOURISM_IMAGES.hero} className="md-hero-photo" eager fallbackLabel="" />
        <div className="md-hero-text">
          <span className="md-kicker">{t('tour.dash.eyebrow')}</span>
          <h1 id="td-hero-title">{t('tour.home.title')}</h1>
          <p>{t('tour.home.lede')}</p>
          <div className="td-hero-actions">
            {continueSlug && (
              <button type="button" className="td-btn" onClick={() => navigate(`/tourism/${continueSlug}`)}>
                {t('tour.dash.continue')}: {t(`tour.scene.${continueSlug}.title`)} <Arrow />
              </button>
            )}
            <button type="button" className="td-btn td-btn--ghost" onClick={onReplayIntro}>{t('tour.dash.replay')}</button>
          </div>
        </div>
      </section>

      <dl className="md-counts td-counts">
        {counts.map((c) => (
          c.to.startsWith('#')
            ? <a key={c.key} href={c.to} className="md-count"><dt>{c.label}</dt><dd>{c.value}</dd></a>
            : <Link key={c.key} to={c.to} className="md-count"><dt>{c.label}</dt><dd>{c.value}</dd></Link>
        ))}
      </dl>

      {error && (
        <div className="md-empty" role="alert">
          <p>{t('tour.home.error')} <button type="button" className="md-row-btn" onClick={reload}>{t('tour.home.retry')}</button></p>
        </div>
      )}

      <section id="td-3d" className="md-section" aria-labelledby="td-3d-title">
        <div className="md-section-head">
          <div>
            <h2 id="td-3d-title">{t('tour.dash.experiences')}</h2>
            <p>{t('tour.home.3dSub')}</p>
          </div>
        </div>
        <div className="td-scenes">
          {SCENES.map((s) => {
            const st = status[s.slug];
            const locked = st && !st.unlocked;
            const pct = st?.challenges ? Math.round((st.completed / st.challenges) * 100) : 0;
            return (
              <article key={s.slug} className={`td-scene ${locked ? 'is-locked' : ''}`}>
                <div className="td-scene-media">
                  <img src={s.image} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} />
                  {locked && <span className="td-pill td-pill--premium">{t('tour.dash.locked')}</span>}
                </div>
                <div className="td-scene-body">
                  <h3>{t(`tour.scene.${s.slug}.title`)}</h3>
                  <p>{t(`tour.scene.${s.slug}.summary`)}</p>
                  {st && st.challenges > 0 && (
                    <div className="td-progress">
                      <div className="td-progress-bar" aria-hidden="true"><span style={{ width: `${pct}%` }} /></div>
                      <small>{t('tour.dash.challengesDone', { done: st.completed, total: st.challenges })}</small>
                    </div>
                  )}
                  <button type="button" className="td-btn td-btn--solid" onClick={() => navigate(`/tourism/${s.slug}`)}>
                    {locked ? t('tour.dash.preview') : t('tour.dash.enter')} <Arrow />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {featured.length > 0 && (
        <section id="td-featured" className="md-section" aria-labelledby="td-featured-title">
          <div className="md-section-head">
            <div>
              <h2 id="td-featured-title">{t('tour.home.featured')}</h2>
              <p>{t('tour.home.featuredSub')}</p>
            </div>
            <Link to="/tourism/destinations" className="md-link">{t('tour.home.seeAll')} <Arrow /></Link>
          </div>
          <div className="td-dests">
            {featured.map((d) => <DestinationCard key={d.id} d={d} t={t} saved={isSaved(d)} onToggleSave={toggleSave} />)}
          </div>
        </section>
      )}
      {loading && !error && <LogoLoader size={56} />}

      <section id="td-saved" className="md-section" aria-labelledby="td-saved-title">
        <div className="md-section-head"><div><h2 id="td-saved-title">{t('tour.dash.savedDestinations')}</h2></div></div>
        {saved.length === 0 ? (
          <div className="md-empty"><p>{t('tour.dash.noSaved')}</p></div>
        ) : (
          <ul className="td-saved">
            {saved.map((s) => (
              <li key={s.id}>
                <Link to={`/tourism/destinations/${s.item_meta?.slug}`}>{s.item_title}</Link>
                <span>{s.item_subtitle}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
