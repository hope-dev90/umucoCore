import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Award, BookOpen, Clock, ExternalLink, Globe2, Info, Languages } from 'lucide-react';
import Layout from '../components/Layout';
import { useLanguage } from '../contexts/LanguageContext';
import { StoryReadModal } from '../components/Gamification/StoryReadModal';
import { ALL_STORIES } from '../data/stories';
import { CATALOG, LANGUAGE_NAMES, catalogLink } from '../data/libraryCatalog';
import { localizeStory } from '../utils/storyLocalization';
import { trackView } from '../utils/trackView';
import proverbsData from '../data/proverbs.json';
import bookImg from '../assets/book.png';
import './Library.css';

// Which library shelf each story's explorer category belongs to.
const SHELF_FOR_CATEGORY = {
  royal: 'royal',
  warrior: 'royal',
  folklore: 'folklore',
  nature: 'folklore',
  music: 'music',
};

const toText = (content, language) => {
  let text = content;
  if (text && typeof text === 'object' && !Array.isArray(text)) {
    text = text[language] || text.en || Object.values(text)[0];
  }
  if (Array.isArray(text)) text = text.join('\n\n');
  return String(text || '');
};

const minutesFor = (text) => Math.max(2, Math.round(text.split(/\s+/).length / 200));

// Search ignores accents and case, so "recit", "récit" and "RÉCIT" all match.
const fold = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export default function Library() {
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const [topbarSearch, setTopbarSearch] = useState('');
  const [shelf, setShelf] = useState('all');
  const [selectedId, setSelectedId] = useState(null);
  const [readingStory, setReadingStory] = useState(null);

  const books = useMemo(() => {
    const storyBooks = ALL_STORIES.map((raw) => {
      const story = localizeStory(raw, language) || raw;
      const body = toText(story.content, language);
      return {
        id: raw.id,
        kind: 'story',
        title: story.title,
        subtitle: story.category || raw.category,
        location: story.location || raw.location,
        image: raw.image,
        shelf: SHELF_FOR_CATEGORY[raw.explorerCategory] || 'folklore',
        excerpt: body.split(/\n\s*\n/)[0] || story.desc,
        desc: story.desc,
        searchText: `${story.title} ${story.category} ${story.desc} ${raw.title}`,
        minutes: minutesFor(body),
        xp: raw.xpReward ?? 50,
        story: raw,
      };
    });

    const proverbs = Array.isArray(proverbsData?.proverbs) ? proverbsData.proverbs : [];
    const proverbBook = {
      id: 'proverbs-of-rwanda',
      kind: 'proverbs',
      title: t('library.proverbsTitle'),
      subtitle: t('library.proverbsSubtitle', { count: proverbs.length }),
      image: bookImg,
      shelf: 'folklore',
      excerpt: proverbs.slice(0, 4).map((p) => `${p.rw}: ${language === 'fr' && p.fr ? p.fr : p.en}`).join('\n'),
      desc: t('library.proverbsDesc'),
      searchText: `${t('library.proverbsTitle')} imigani proverbs proverbes`,
      minutes: Math.max(5, Math.round(proverbs.length / 6)),
      xp: null,
    };

    // Researched books, articles and free online collections (data/libraryCatalog.js).
    const catalogBooks = CATALOG.map((item) => {
      const desc = item.desc[language] || item.desc.en;
      return {
        id: item.id,
        kind: 'catalog',
        type: item.type,
        title: item.title,
        subtitle: [item.author, item.year].filter(Boolean).join(' · '),
        shelf: item.shelf,
        excerpt: desc,
        desc,
        item,
        // Every language's description is searchable, so a French or Kinyarwanda
        // search finds English-only entries too.
        searchText: [item.title, item.author, item.publisher, item.year, item.translations, item.awards,
          ...(item.topics || []), ...Object.values(item.desc)].join(' '),
      };
    });

    return [proverbBook, ...storyBooks, ...catalogBooks];
  }, [language, t]);

  const shelves = [
    { id: 'all', label: t('library.allBooks') },
    { id: 'free', label: t('library.shelfFree') },
    { id: 'books', label: t('library.shelfBooks') },
    { id: 'articles', label: t('library.shelfArticles') },
    { id: 'royal', label: t('library.royalChronicles') },
    { id: 'folklore', label: t('library.folkloreProverbs') },
    { id: 'music', label: t('library.musicArts') },
  ];

  const query = fold(topbarSearch.trim());
  const terms = query.split(/\s+/).filter(Boolean);
  const visibleBooks = books.filter((b) => (shelf === 'all' || b.shelf === shelf)
    && (!terms.length || terms.every((term) => fold(b.searchText).includes(term))));

  const selected = books.find((b) => b.id === selectedId) || visibleBooks[0] || books[0];
  const featured = books.filter((b) => b.kind === 'story')[Math.floor(Date.now() / 86400000) % ALL_STORIES.length];

  const actionLabel = (book) => {
    if (book.kind !== 'catalog') return t('library.read');
    if (book.type === 'article') return t('library.openArticle');
    if (book.item.url) return t('library.readFree');
    if (book.type === 'publisher') return t('library.findBooks');
    return t('library.findBook');
  };

  const openBook = (book) => {
    if (book.kind === 'catalog') return; // handled by the link itself
    if (book.kind === 'proverbs') {
      navigate('/education/listen');
      return;
    }
    setReadingStory(book.story);
    trackView({ type: 'Article', itemId: book.id, title: book.title, image: book.image || '', category: book.subtitle || 'Library' });
  };

  const typeLabel = (type) => t(`library.type.${type}`);

  const Cover = ({ book }) => (book.kind === 'catalog' ? (
    <div className={`lib-cover lib-cover--${book.type}`}>
      <span className="lib-cover-type">{typeLabel(book.type)}</span>
      <span className="lib-cover-title">{book.title}</span>
      {book.item.author && <span className="lib-cover-author">{book.item.author}</span>}
    </div>
  ) : (
    <img src={book.image} alt="" />
  ));

  const PrimaryAction = ({ book, className }) => (book.kind === 'catalog' ? (
    <a
      className={className}
      href={catalogLink(book.item)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => e.stopPropagation()}
    >
      {actionLabel(book)} <ExternalLink size={12} aria-hidden="true" />
      <span className="lib-sr">{t('library.opensNewTab')}</span>
    </a>
  ) : (
    <button type="button" className={className} onClick={(e) => { e.stopPropagation(); openBook(book); }}>
      {actionLabel(book)} {className?.includes('lib-read') && <ArrowRight size={12} aria-hidden="true" />}
    </button>
  ));

  const langList = (codes = []) => codes.map((c) => LANGUAGE_NAMES[c]?.[language] || c).join(', ');

  return (
    <Layout searchPlaceholder={t('library.searchPlaceholder')} searchQuery={topbarSearch} onSearchChange={setTopbarSearch}>
      <div className="ds-page lib">
        <div className="ds-hero-row">
          <section className="ds-hero">
            <span className="ds-pill">{t('library.kicker')}</span>
            <h1>{t('library.title')}</h1>
            <p>{t('library.subtitle')}</p>
            <div className="ds-diamonds" aria-hidden="true" />
          </section>
          {featured && (
            <button type="button" className="ds-promo" onClick={() => setSelectedId(featured.id)}>
              <img className="ds-promo-bg" src={featured.image} alt="" />
              <span className="ds-pill">{t('library.featured')}</span>
              <small>{featured.subtitle}</small>
              <strong>{featured.title}</strong>
              <span className="ds-promo-link">{t('library.preview')} <ArrowRight size={12} aria-hidden="true" /></span>
            </button>
          )}
        </div>

        <div className="lib-body">
          <div className="lib-main">
            <div className="ds-section">
              <span className="ds-section-label">{t('library.categories')}</span>
              <div className="ds-chips">
                {shelves.map((s) => (
                  <button key={s.id} type="button" className={`ds-chip ${shelf === s.id ? 'active' : ''}`} onClick={() => setShelf(s.id)} aria-pressed={shelf === s.id}>
                    {s.label}
                  </button>
                ))}
              </div>
              <p className="lib-count" aria-live="polite">{visibleBooks.length === 1 ? t('library.countOne') : t('library.count', { n: visibleBooks.length })}</p>
            </div>

            {visibleBooks.length === 0 ? (
              <p className="ds-card ds-empty">{t('library.empty')}</p>
            ) : (
              <div className="lib-grid">
                {visibleBooks.map((book) => (
                  <article
                    key={book.id}
                    className={`lib-book ${selected?.id === book.id ? 'is-selected' : ''}`}
                    onClick={() => setSelectedId(book.id)}
                  >
                    <div className="lib-book-cover"><Cover book={book} /></div>
                    <h3>{book.title}</h3>
                    <p>{book.subtitle}</p>
                    <div className="lib-book-actions">
                      <PrimaryAction book={book} />
                      <button type="button" onClick={(e) => { e.stopPropagation(); setSelectedId(book.id); }}>{t('library.details')}</button>
                    </div>
                  </article>
                ))}
              </div>
            )}
            <p className="lib-sources"><Info size={13} aria-hidden="true" /> {t('library.sourcesNote')}</p>
          </div>

          {selected && (
            <aside className="lib-preview">
              <span className="ds-section-label">{t('library.previewLabel')}</span>
              <div className="lib-preview-card">
                {selected.kind === 'catalog' && <span className="lib-type-tag">{typeLabel(selected.type)}</span>}
                <h2>{selected.title}</h2>
                {selected.kind === 'catalog' ? (
                  <small>{[selected.item.author, selected.item.year, selected.item.publisher].filter(Boolean).join(' · ')}</small>
                ) : (
                  <small>{t('library.knowMore')}</small>
                )}

                {selected.kind === 'catalog' && selected.item.sensitive && (
                  <p className="lib-note">{t('library.sensitiveNote')}</p>
                )}

                <div className={`lib-excerpt ${selected.kind === 'catalog' ? 'lib-excerpt--plain' : ''}`}>
                  {selected.excerpt.split('\n').filter(Boolean).map((line, i) => <p key={i}>{line}</p>)}
                </div>

                <div className="lib-meta">
                  {selected.kind === 'catalog' ? (
                    <>
                      <span><Languages size={13} aria-hidden="true" /> {t('library.availableIn')} {langList(selected.item.languages)}</span>
                      {selected.item.translations && <span><Globe2 size={13} aria-hidden="true" /> {t('library.englishEdition')} {selected.item.translations}</span>}
                      {selected.item.awards && <span><Award size={13} aria-hidden="true" /> {selected.item.awards}</span>}
                    </>
                  ) : (
                    <>
                      <span><Clock size={13} aria-hidden="true" /> {t('library.minRead', { minutes: selected.minutes })}</span>
                      {selected.xp ? <span><Award size={13} aria-hidden="true" /> +{selected.xp} XP</span> : <span><BookOpen size={13} aria-hidden="true" /> {t('library.collection')}</span>}
                    </>
                  )}
                </div>
                <PrimaryAction book={selected} className="ds-btn ds-btn--soft lib-read" />
                {selected.kind === 'catalog' && !selected.item.url && (
                  <p className="lib-hint">{t('library.findHint')}</p>
                )}
              </div>
            </aside>
          )}
        </div>
      </div>

      {readingStory && (
        <StoryReadModal story={readingStory} onClose={() => setReadingStory(null)} onComplete={() => {}} />
      )}
    </Layout>
  );
}
