import React, { useMemo } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import Photo from '../../components/ecosystem/Photo';
import LogoLoader from '../../components/LogoLoader';
import { TOURISM_IMAGES } from '../../data/sectorImages';
import { useTourismData, CATEGORIES } from './useTourismData';
import { DestinationCard } from './TourismHome';
import '../mining/dashboard/MiningDashboard.css';
import './TourismHome.css';

/** All destinations, filterable by category and text (/tourism/destinations). */
export function DestinationList() {
  const { t } = useLanguage();
  const [params, setParams] = useSearchParams();
  const { destinations, loading, isSaved, toggleSave } = useTourismData();
  const category = CATEGORIES.includes(params.get('category')) ? params.get('category') : 'all';
  const q = params.get('q') || '';

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (destinations || []).filter((d) => (category === 'all' || d.category === category)
      && (!needle || [d.name, d.region, d.summary].join(' ').toLowerCase().includes(needle)));
  }, [destinations, category, q]);

  const set = (next) => {
    const p = {};
    const c = next.category ?? category; const text = next.q ?? q;
    if (c !== 'all') p.category = c;
    if (text) p.q = text;
    setParams(p, { replace: true });
  };

  return (
    <div className="md td">
      <section className="md-section td-page-head" aria-labelledby="td-list-title">
        <div className="md-section-head">
          <div>
            <h1 id="td-list-title">{category === 'all' ? t('tour.nav.allDestinations') : t(`tour.dash.${category}`)}</h1>
            <p>{t('tour.home.listSub')}</p>
          </div>
        </div>
        <div className="md-filters">
          <div className="td-tabs" role="group" aria-label={t('tour.home.category')}>
            {['all', ...CATEGORIES].map((c) => (
              <button key={c} type="button" aria-pressed={category === c} className={category === c ? 'is-on' : ''} onClick={() => set({ category: c })}>
                {c === 'all' ? t('tour.home.all') : t(`tour.dash.${c}`)}
              </button>
            ))}
          </div>
          <label className="md-search">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M11 17a6 6 0 1 0 0-12 6 6 0 0 0 0 12z M21 21l-4.35-4.35" /></svg>
            <input type="search" value={q} onChange={(e) => set({ q: e.target.value })} placeholder={t('tour.nav.search')} aria-label={t('tour.nav.search')} />
          </label>
          <span className="md-filter-count" aria-live="polite">{t('tour.home.shown', { n: list.length, total: (destinations || []).length })}</span>
        </div>
      </section>

      <div className="td-dests td-dests--page">
        {list.map((d) => <DestinationCard key={d.id} d={d} t={t} saved={isSaved(d)} onToggleSave={toggleSave} />)}
      </div>
      {!loading && list.length === 0 && <div className="md-empty"><p>{t('tour.home.none')}</p></div>}
      {loading && <LogoLoader size={56} />}
    </div>
  );
}

/** One destination with its full text and sources (/tourism/destinations/:slug). */
export function DestinationDetail() {
  const { t } = useLanguage();
  const { slug } = useParams();
  const { destinations, loading, isSaved, toggleSave } = useTourismData();
  const d = (destinations || []).find((x) => x.slug === slug);

  if (loading) return <LogoLoader size={56} />;
  if (!d) {
    return (
      <div className="md td"><div className="md-empty"><p>{t('tour.home.notFound')} <Link to="/tourism/destinations">{t('tour.nav.allDestinations')}</Link></p></div></div>
    );
  }
  const image = TOURISM_IMAGES[d.slug] || (d.image_url ? { src: d.image_url, alt: d.name } : null);
  const sources = Array.isArray(d.sources) ? d.sources : [];
  const related = (destinations || []).filter((x) => x.category === d.category && x.slug !== d.slug);

  return (
    <div className="md td">
      <nav className="td-crumbs" aria-label={t('tour.home.breadcrumb')}>
        <Link to="/tourism">{t('tour.nav.home')}</Link> / <Link to={`/tourism/destinations?category=${d.category}`}>{t(`tour.dash.${d.category}`)}</Link> / <span aria-current="page">{d.name}</span>
      </nav>
      <article className="md-section td-detail">
        <Photo image={image} ratio="21 / 9" eager fallbackLabel={d.name} className="td-detail-photo" />
        <div className="td-detail-body">
          <span className="md-article-section">{t(`tour.dash.${d.category}`)} · {d.region}</span>
          <h1>{d.name}</h1>
          <p className="td-detail-lede">{d.summary}</p>
          {d.body && d.body.split(/\n{2,}/).map((para, i) => <p key={i}>{para}</p>)}
          {d.verification_status !== 'verified' && <p className="td-review">{t('tour.dash.underReview')}</p>}
          <div className="td-dest-actions">
            {d.scene_slug && <Link to={`/tourism/${d.scene_slug}`} className="td-btn td-btn--solid">{t('tour.dash.related3d')}: {t(`tour.scene.${d.scene_slug}.title`)}</Link>}
            <button type="button" className={`td-chip ${isSaved(d) ? 'is-on' : ''}`} aria-pressed={isSaved(d)} onClick={() => toggleSave(d)}>
              {isSaved(d) ? t('tour.dash.saved') : t('tour.dash.save')}
            </button>
          </div>
          <h2 className="md-sub">{t('tour.dash.sources')}</h2>
          {sources.length ? (
            <ol className="md-refs">
              {sources.map((s) => (
                <li key={s.url || s.title}>
                  {s.url ? <a href={s.url} target="_blank" rel="noopener noreferrer">{s.title || s.url}</a> : s.title}
                  {s.note && <span> — {s.note}</span>}
                </li>
              ))}
            </ol>
          ) : <p className="md-muted">{t('tour.home.noSources')}</p>}
        </div>
      </article>

      {related.length > 0 && (
        <section className="md-section" aria-labelledby="td-related">
          <div className="md-section-head"><div><h2 id="td-related">{t('tour.home.related')}</h2></div></div>
          <div className="td-dests">
            {related.map((x) => <DestinationCard key={x.id} d={x} t={t} saved={isSaved(x)} onToggleSave={toggleSave} />)}
          </div>
        </section>
      )}
    </div>
  );
}
