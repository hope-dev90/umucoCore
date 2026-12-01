import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search, Inbox, ExternalLink } from 'lucide-react';
import { useLanguage } from '../shared/contexts/LanguageContext';
import { useApi } from '../hooks/useApi';
import { loc, CATEGORY_TONE, ROCK_TONE, KIND_TONE } from '../lib/localize';
import { appPath } from '../lib/shell';
import { StatusBadge, VerificationBadge, ErrorState } from '../components/ui';
import MiningMap from '../components/MiningMap';
import Photo from '../../../components/ecosystem/Photo';
import { IMAGES, MINERAL_PHOTOS, REGION_PHOTOS } from '../../../data/sectorImages';
import { RMB_NEWS, RMB_NEWS_SOURCE } from '../data/rmbNews';
import './MiningDashboard.css';

const SECTIONS = ['news', 'geology', 'minerals', 'places', 'industry', 'sustainability', 'research', 'opportunities'];
const NEWS_TOPICS = ['all', 'production', 'investment', 'policy', 'petroleum', 'partnership', 'people', 'community'];
const ROCK_CLASSES = ['igneous', 'sedimentary', 'metamorphic'];

const hardness = (m) => {
  if (m.hardness_min == null) return '—';
  const a = Number(m.hardness_min); const b = Number(m.hardness_max);
  return b && b !== a ? `${a}–${b}` : `${a}`;
};

// Unique references (by URL) from records that carry a `sources` array.
const collectSources = (...lists) => {
  const seen = new Map();
  lists.flat().forEach((r) => (r?.sources || []).forEach((s) => {
    const key = s.url || s.title;
    if (key && !seen.has(key)) seen.set(key, s);
  }));
  return [...seen.values()];
};

function SectionHead({ id, title, sub, action }) {
  return (
    <div className="md-section-head">
      <div>
        <h2 id={`${id}-title`}>{title}</h2>
        {sub && <p>{sub}</p>}
      </div>
      {action}
    </div>
  );
}

function Empty({ children }) {
  return (
    <div className="md-empty" role="note">
      <Inbox size={18} aria-hidden="true" />
      <p>{children}</p>
    </div>
  );
}

function NewsList({ items, t, language }) {
  const fmt = (d) => new Date(d + 'T12:00:00').toLocaleDateString(language === 'rw' ? 'en-GB' : language, { day: 'numeric', month: 'short', year: 'numeric' });
  return (
    <ul className="md-news">
      {items.map((n) => (
        <li key={n.url} className="md-news-item">
          <div className="md-news-meta">
            <time dateTime={n.date}>{fmt(n.date)}</time>
            <span className="md-news-topic">{t(`md.news.topic.${n.topic}`)}</span>
            <VerificationBadge status={n.verification_status} />
          </div>
          <h3>{n.title}</h3>
          <p>{n.summary}</p>
          <a href={n.url} target="_blank" rel="noopener noreferrer" className="md-link">
            {t('md.news.original')} <ExternalLink size={12} aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}

function NewsSection({ t, language }) {
  const [topic, setTopic] = useState('all');
  const [showAll, setShowAll] = useState(false);
  const list = topic === 'all' ? RMB_NEWS : RMB_NEWS.filter((n) => n.topic === topic);
  const shown = showAll ? list : list.slice(0, 6);
  return (
    <section id="md-news" className="md-section" aria-labelledby="md-news-title">
      <SectionHead id="md-news" title={t('md.news.title')} sub={t('md.news.sub')}
        action={<a href={RMB_NEWS_SOURCE.url} target="_blank" rel="noopener noreferrer" className="md-link">rmb.gov.rw <ExternalLink size={12} aria-hidden="true" /></a>} />
      <p className="md-note">{t('md.news.note', { n: RMB_NEWS.length })}</p>
      <div className="md-tabs" role="group" aria-label={t('md.news.filter')}>
        {NEWS_TOPICS.map((k) => (
          <button key={k} type="button" className={`md-tab ${topic === k ? 'is-active' : ''}`} aria-pressed={topic === k}
            onClick={() => { setTopic(k); setShowAll(false); }}>
            {t(`md.news.topic.${k}`)}
          </button>
        ))}
      </div>
      <NewsList items={shown} t={t} language={language} />
      {list.length > 6 && (
        <button type="button" className="md-more-btn" onClick={() => setShowAll((v) => !v)} aria-expanded={showAll}>
          {showAll ? t('md.news.less') : t('md.news.all', { n: list.length })}
        </button>
      )}
    </section>
  );
}

function ArticleList({ articles, language, t }) {
  if (!articles.length) return <Empty>{t('md.emptyArticles')}</Empty>;
  return (
    <ul className="md-articles">
      {articles.map((a) => (
        <li key={a.id}>
          <Link to={appPath(`/articles/${a.slug}`)} className="md-article">
            <span className="md-article-section">{t(`section.${a.section}`)}</span>
            <strong>{loc(a, 'title', language)}</strong>
            <span className="md-article-summary">{loc(a, 'summary', language)}</span>
            <span className="md-link">{t('md.read')} <ArrowRight size={13} /></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function BarChart({ title, note, rows }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <figure className="md-chart">
      <figcaption>
        <strong>{title}</strong>
        <span>{note}</span>
      </figcaption>
      <ul>
        {rows.map((r) => (
          <li key={r.key}>
            <span className="md-chart-label">{r.label}</span>
            <span className="md-chart-track" aria-hidden="true">
              <span style={{ width: `${(r.value / max) * 100}%`, background: r.tone }} />
            </span>
            <span className="md-chart-value">{r.value}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

/**
 * Mining dashboard home (/mining). Everything shown comes from the mining
 * catalogue API; where the catalogue has no data yet, the section says so.
 */
/** /mining/news: mining news from RMB (kept off the home page). */
export function MiningNewsPage() {
  const { t, language } = useLanguage();
  return <div className="md"><NewsSection t={t} language={language} /></div>;
}

// The previous all-in-one dashboard home (no longer routed; kept for reference).
export default function MiningDashboard() {
  const { t, language } = useLanguage();
  const overview = useApi('/api/mining/overview');
  const mineralsQ = useApi('/api/mining/minerals');
  const rocksQ = useApi('/api/mining/rocks');
  const placesQ = useApi('/api/mining/locations');
  const regionsQ = useApi('/api/mining/regions');
  const articlesQ = useApi('/api/mining/articles');

  const minerals = mineralsQ.data || [];
  const rocks = rocksQ.data || [];
  const places = placesQ.data || [];
  const regions = regionsQ.data || [];
  const articles = articlesQ.data || [];
  const counts = overview.data?.counts;
  const loading = [overview, mineralsQ, rocksQ, placesQ, regionsQ, articlesQ].some((q) => q.loading);
  const failed = [mineralsQ, rocksQ, placesQ, regionsQ, articlesQ].some((q) => q.error);
  const reloadAll = () => [overview, mineralsQ, rocksQ, placesQ, regionsQ, articlesQ].forEach((q) => q.reload());

  const [mineralQuery, setMineralQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [kind, setKind] = useState('all');
  const [selectedPlace, setSelectedPlace] = useState(null);

  const categories = useMemo(() => [...new Set(minerals.map((m) => m.category).filter(Boolean))], [minerals]);
  const kinds = useMemo(() => [...new Set(places.map((p) => p.kind).filter(Boolean))], [places]);

  const filteredMinerals = useMemo(() => {
    const q = mineralQuery.trim().toLowerCase();
    return minerals.filter((m) => (category === 'all' || m.category === category)
      && (!q || [loc(m, 'name', language), m.formula, m.commodity, m.mineral_class].join(' ').toLowerCase().includes(q)));
  }, [minerals, mineralQuery, category, language]);
  const filteredPlaces = useMemo(() => places.filter((p) => kind === 'all' || p.kind === kind), [places, kind]);

  const records = [...minerals, ...rocks, ...places, ...regions, ...articles];
  const underReview = records.filter((r) => r.verification_status !== 'verified').length;
  const specimens = minerals.filter((m) => MINERAL_PHOTOS[m.slug]);
  const heritageSites = places.filter((p) => p.kind === 'geological_site');
  const pegmatite = rocks.find((r) => r.slug === 'pegmatite');
  const bySection = (...s) => articles.filter((a) => s.includes(a.section));
  const references = collectSources(regions, places);

  const categoryRows = categories.map((c) => ({
    key: c, label: t(`category.${c}`), tone: CATEGORY_TONE[c] || '#8D493A',
    value: minerals.filter((m) => m.category === c).length,
  })).sort((a, b) => b.value - a.value);
  const statusRows = ['active_production', 'commercial', 'documented', 'historical'].map((s) => ({
    key: s, label: t(`status.${s}`), tone: s === 'active_production' ? '#8D493A' : '#C88542',
    value: minerals.filter((m) => m.rwanda_status === s).length,
  })).filter((r) => r.value > 0);

  const countItems = [
    { key: 'minerals', label: t('home.stats.minerals'), value: counts?.minerals, to: '/minerals' },
    { key: 'rocks', label: t('home.stats.rocks'), value: counts?.rocks, to: '/rocks' },
    { key: 'locations', label: t('home.stats.locations'), value: counts?.locations, to: '/map' },
    { key: 'regions', label: t('home.stats.regions'), value: counts?.regions, to: '/geology' },
    { key: 'articles', label: t('md.articles'), value: counts?.articles, to: '/learn' },
  ];

  return (
    <div className="md">
      {/* Hero */}
      <section className="md-hero" aria-labelledby="md-hero-title">
        <Photo image={IMAGES.hillsAerial} className="md-hero-photo" eager fallbackLabel="" />
        <div className="md-hero-text">
          <span className="md-kicker">{t('md.kicker')}</span>
          <h1 id="md-hero-title">{t('md.title')}</h1>
          <p>{t('md.sub')}</p>
        </div>
      </section>

      <dl className="md-counts" aria-label={t('md.countsLabel')}>
        {countItems.map((c) => (
          <Link key={c.key} to={appPath(c.to)} className="md-count">
            <dt>{c.label}</dt>
            <dd>{c.value ?? '—'}</dd>
          </Link>
        ))}
      </dl>
      <p className="md-counts-note">
        {t('md.countsNote')}
        {!loading && records.length > 0 && <> {t('md.reviewNote', { n: underReview, total: records.length })}</>}
      </p>

      <nav className="md-jump" aria-label={t('md.jump')}>
        {SECTIONS.map((s) => <a key={s} href={`#md-${s}`}>{t(`md.${s}.title`)}</a>)}
      </nav>

      {failed && <ErrorState onRetry={reloadAll} />}

      {/* News from RMB */}
      <NewsSection t={t} language={language} />

      {/* Geological information */}
      <section id="md-geology" className="md-section" aria-labelledby="md-geology-title">
        <SectionHead id="md-geology" title={t('md.geology.title')} sub={t('md.geology.sub')}
          action={<Link to={appPath('/geology')} className="md-link">{t('md.more')} <ArrowRight size={13} /></Link>} />

        <h3 className="md-sub">{t('md.geology.regions')}</h3>
        <div className="md-regions">
          {regions.map((r) => (
            <article key={r.id} className="md-region">
              <Photo image={REGION_PHOTOS[r.slug]} ratio="16 / 10" fallbackLabel={loc(r, 'name', language)} />
              <div className="md-region-body">
                <h4>{loc(r, 'name', language)}</h4>
                <p className="md-meta"><span>{t('md.geology.era')}</span> {r.era}</p>
                <p>{loc(r, 'summary', language)}</p>
                <VerificationBadge status={r.verification_status} />
              </div>
            </article>
          ))}
          {!loading && regions.length === 0 && <Empty>{t('md.emptyRecords')}</Empty>}
        </div>

        <div className="md-two">
          <div>
            <h3 className="md-sub">{t('md.geology.rocks')}</h3>
            <div className="md-rock-groups">
              {ROCK_CLASSES.map((c) => {
                const list = rocks.filter((r) => r.rock_class === c);
                return (
                  <div key={c} className="md-rock-group">
                    <span className="md-rock-class" style={{ color: ROCK_TONE[c] }}>{t(`class.${c}`)} <small>{list.length}</small></span>
                    <ul>
                      {list.map((r) => (
                        <li key={r.id}>
                          <Link to={appPath(`/rocks/${r.slug}`)} title={loc(r, 'summary', language)}>
                            <strong>{loc(r, 'name', language)}</strong>
                            <span>{r.rock_type}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
          <div>
            <h3 className="md-sub">{t('md.geology.sites')}</h3>
            <ul className="md-sites">
              {heritageSites.map((p) => (
                <li key={p.id}>
                  <strong>{loc(p, 'name', language)}</strong>
                  <span className="md-meta">{t('common.district', { d: p.district })} · {p.province}</span>
                  <p>{loc(p, 'summary', language)}</p>
                </li>
              ))}
              {!loading && heritageSites.length === 0 && <Empty>{t('md.emptyRecords')}</Empty>}
            </ul>
          </div>
        </div>
      </section>

      {/* Minerals and resources */}
      <section id="md-minerals" className="md-section" aria-labelledby="md-minerals-title">
        <SectionHead id="md-minerals" title={t('md.minerals.title')} sub={t('md.minerals.sub')}
          action={<Link to={appPath('/minerals')} className="md-link">{t('md.more')} <ArrowRight size={13} /></Link>} />

        {specimens.length > 0 && (
          <>
            <h3 className="md-sub">{t('md.minerals.specimens')}</h3>
            <div className="md-specimens">
              {specimens.map((m) => (
                <Link key={m.id} to={appPath(`/minerals/${m.slug}`)} className="md-specimen">
                  <Photo image={MINERAL_PHOTOS[m.slug]} fit="contain" ratio="4 / 3" creditLink={false} fallbackLabel={loc(m, 'name', language)} />
                  <div>
                    <strong>{loc(m, 'name', language)}</strong>
                    <span>{m.formula} · {m.commodity}</span>
                  </div>
                </Link>
              ))}
            </div>
            <p className="md-note">{t('md.minerals.specimenNote')}</p>
          </>
        )}

        <div className="md-charts">
          <BarChart title={t('md.minerals.byCategory')} note={t('md.minerals.chartNote')} rows={categoryRows} />
          <BarChart title={t('md.minerals.byStatus')} note={t('md.minerals.chartNote')} rows={statusRows} />
        </div>

        <div className="md-filters">
          <label className="md-search">
            <Search size={15} aria-hidden="true" />
            <input type="search" value={mineralQuery} onChange={(e) => setMineralQuery(e.target.value)}
              placeholder={t('md.minerals.filter')} aria-label={t('md.minerals.filter')} />
          </label>
          <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label={t('md.minerals.category')}>
            <option value="all">{t('md.minerals.allCategories')}</option>
            {categories.map((c) => <option key={c} value={c}>{t(`category.${c}`)}</option>)}
          </select>
          <span className="md-filter-count" aria-live="polite">{t('md.shown', { n: filteredMinerals.length, total: minerals.length })}</span>
        </div>

        <div className="md-table-wrap">
          <table className="md-table">
            <thead>
              <tr>
                <th scope="col">{t('md.minerals.name')}</th>
                <th scope="col">{t('mineral.formula')}</th>
                <th scope="col">{t('md.minerals.category')}</th>
                <th scope="col">{t('mineral.commodity')}</th>
                <th scope="col">{t('mineral.hardness')}</th>
                <th scope="col">{t('mineral.crystal')}</th>
                <th scope="col">{t('status.label')}</th>
              </tr>
            </thead>
            <tbody>
              {filteredMinerals.map((m) => (
                <tr key={m.id}>
                  <th scope="row"><Link to={appPath(`/minerals/${m.slug}`)}>{loc(m, 'name', language)}</Link></th>
                  <td className="md-mono">{m.formula}</td>
                  <td><span className="md-dot" style={{ background: CATEGORY_TONE[m.category] }} />{t(`category.${m.category}`)}</td>
                  <td>{m.commodity}</td>
                  <td>{hardness(m)}</td>
                  <td>{m.crystal_system || '—'}</td>
                  <td><StatusBadge status={m.rwanda_status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && filteredMinerals.length === 0 && <Empty>{t('md.minerals.none')}</Empty>}
        </div>
      </section>

      {/* Known occurrences and locations */}
      <section id="md-places" className="md-section" aria-labelledby="md-places-title">
        <SectionHead id="md-places" title={t('md.places.title')} sub={t('md.places.sub')}
          action={<Link to={appPath('/map')} className="md-link">{t('md.places.openMap')} <ArrowRight size={13} /></Link>} />

        <div className="md-filters">
          <select value={kind} onChange={(e) => { setKind(e.target.value); setSelectedPlace(null); }} aria-label={t('md.places.type')}>
            <option value="all">{t('md.places.allTypes')}</option>
            {kinds.map((k) => <option key={k} value={k}>{t(`kind.${k}`)}</option>)}
          </select>
          <span className="md-filter-count" aria-live="polite">{t('md.shown', { n: filteredPlaces.length, total: places.length })}</span>
        </div>

        <div className="md-map-row">
          <div className="md-map">
            <MiningMap locations={filteredPlaces} selected={selectedPlace} onSelect={setSelectedPlace} />
          </div>
          <div className="md-map-detail" aria-live="polite">
            {selectedPlace ? (
              <>
                <span className="md-article-section" style={{ color: KIND_TONE[selectedPlace.kind] }}>{t(`kind.${selectedPlace.kind}`)}</span>
                <h3>{loc(selectedPlace, 'name', language)}</h3>
                <p className="md-meta">{t('common.district', { d: selectedPlace.district })} · {selectedPlace.province}</p>
                <p>{loc(selectedPlace, 'summary', language)}</p>
                <StatusBadge status={selectedPlace.activity_status} />
              </>
            ) : <p className="md-muted">{t('md.places.pick')}</p>}
          </div>
        </div>

        <div className="md-table-wrap">
          <table className="md-table">
            <thead>
              <tr>
                <th scope="col">{t('md.places.place')}</th>
                <th scope="col">{t('md.places.type')}</th>
                <th scope="col">{t('md.places.district')}</th>
                <th scope="col">{t('md.places.contents')}</th>
                <th scope="col">{t('status.label')}</th>
              </tr>
            </thead>
            <tbody>
              {filteredPlaces.map((p) => (
                <tr key={p.id} className={selectedPlace?.id === p.id ? 'is-selected' : ''}>
                  <th scope="row">
                    <button type="button" className="md-row-btn" onClick={() => setSelectedPlace(p)}>{loc(p, 'name', language)}</button>
                  </th>
                  <td><span className="md-dot" style={{ background: KIND_TONE[p.kind] }} />{t(`kind.${p.kind}`)}</td>
                  <td>{p.district} · {p.province}</td>
                  <td>{[...(p.minerals || []), ...(p.rocks || [])].map((x) => x.name).join(', ') || '—'}</td>
                  <td><StatusBadge status={p.activity_status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Mining industry */}
      <section id="md-industry" className="md-section" aria-labelledby="md-industry-title">
        <SectionHead id="md-industry" title={t('md.industry.title')} sub={t('md.industry.sub')}
          action={<Link to={appPath('/industry')} className="md-link">{t('md.more')} <ArrowRight size={13} /></Link>} />

        <div className="md-photo-row">
          <figure className="md-figure">
            <Photo image={IMAGES.pegmatiteOutcrop} ratio="4 / 3" fallbackLabel={t('md.industry.exploration')} />
            <figcaption><strong>{t('md.industry.exploration')}</strong>{pegmatite ? loc(pegmatite, 'summary', language) : IMAGES.pegmatiteOutcrop.alt}</figcaption>
          </figure>
          <figure className="md-figure">
            <Photo image={IMAGES.bugaramaMine} ratio="4 / 3" fallbackLabel={t('md.industry.operations')} />
            <figcaption><strong>{t('md.industry.operations')}</strong>{IMAGES.bugaramaMine.alt}</figcaption>
          </figure>
          <figure className="md-figure">
            <Photo image={IMAGES.taggedOre} ratio="4 / 3" fallbackLabel={t('md.industry.processing')} />
            <figcaption><strong>{t('md.industry.processing')}</strong>{IMAGES.taggedOre.alt}</figcaption>
          </figure>
        </div>

        <ArticleList articles={bySection('mining', 'processing', 'history')} language={language} t={t} />

        <h3 className="md-sub">{t('md.industry.production')}</h3>
        <div className="md-table-wrap">
          <table className="md-table md-table--empty">
            <thead>
              <tr>
                <th scope="col">{t('md.minerals.name')}</th>
                <th scope="col">{t('md.industry.year')}</th>
                <th scope="col">{t('md.industry.quantity')}</th>
                <th scope="col">{t('md.industry.value')}</th>
                <th scope="col">{t('common.sources')}</th>
              </tr>
            </thead>
          </table>
          <Empty>{t('md.industry.productionEmpty')}</Empty>
        </div>
      </section>

      {/* Sustainability and environment */}
      <section id="md-sustainability" className="md-section" aria-labelledby="md-sustainability-title">
        <SectionHead id="md-sustainability" title={t('md.sustainability.title')} sub={t('md.sustainability.sub')} />
        <div className="md-split">
          <div className="md-split-photos">
            <figure className="md-figure">
              <Photo image={IMAGES.treePlanting} ratio="3 / 2" fallbackLabel={t('md.sustainability.rehab')} />
              <figcaption><strong>{t('md.sustainability.rehab')}</strong>{IMAGES.treePlanting.alt}</figcaption>
            </figure>
            <figure className="md-figure">
              <Photo image={IMAGES.wetlands} ratio="3 / 2" fallbackLabel={t('md.sustainability.water')} />
              <figcaption><strong>{t('md.sustainability.water')}</strong>{IMAGES.wetlands.alt}</figcaption>
            </figure>
          </div>
          <ArticleList articles={bySection('sustainability')} language={language} t={t} />
        </div>
      </section>

      {/* Education and research */}
      <section id="md-research" className="md-section" aria-labelledby="md-research-title">
        <SectionHead id="md-research" title={t('md.research.title')} sub={t('md.research.sub')}
          action={<Link to={appPath('/learn')} className="md-link">{t('md.research.learn')} <ArrowRight size={13} /></Link>} />
        <div className="md-split">
          <div className="md-split-photos">
            <figure className="md-figure">
              <Photo image={IMAGES.drillCore} ratio="3 / 2" fallbackLabel={t('md.research.cores')} />
              <figcaption><strong>{t('md.research.cores')}</strong>{IMAGES.drillCore.alt}</figcaption>
            </figure>
            <figure className="md-figure">
              <Photo image={IMAGES.thinSections} ratio="3 / 2" fallbackLabel={t('md.research.lab')} />
              <figcaption><strong>{t('md.research.lab')}</strong>{IMAGES.thinSections.alt}</figcaption>
            </figure>
          </div>
          <div>
            <h3 className="md-sub">{t('md.research.lessons')}</h3>
            <ArticleList articles={bySection('education', 'geology')} language={language} t={t} />
          </div>
        </div>

        <h3 className="md-sub">{t('md.research.refs')}</h3>
        {references.length ? (
          <ol className="md-refs">
            {references.map((s) => (
              <li key={s.url || s.title}>
                {s.url ? <a href={s.url} target="_blank" rel="noopener noreferrer">{s.title || s.url}</a> : s.title}
                {s.publisher && <span> — {s.publisher}</span>}
                {s.year && <span> ({s.year})</span>}
              </li>
            ))}
          </ol>
        ) : !loading && <Empty>{t('md.emptyRecords')}</Empty>}
      </section>

      {/* Opportunities */}
      <section id="md-opportunities" className="md-section" aria-labelledby="md-opportunities-title">
        <SectionHead id="md-opportunities" title={t('md.opportunities.title')} sub={t('md.opportunities.sub')} />
        <p className="md-note">{t('md.opportunities.fromRmb')}</p>
        <NewsList items={RMB_NEWS.filter((n) => n.topic === 'investment')} t={t} language={language} />
      </section>
    </div>
  );
}
