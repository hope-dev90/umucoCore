import { useState } from 'react';
import { ArrowRight, BookOpen, ChevronLeft, ChevronRight, Clock, Lock } from 'lucide-react';
import SectionHeading from '../ui/SectionHeading';
import { useLanguage } from '../../context/LanguageContext';
import { FEATURED_STORIES, localizeStory } from '../../data/stories';
import { signupForStory } from '../../config/links';

const WORDS_PER_MINUTE = 200;
const PREVIEW_PARAGRAPHS = 2;

function NavArrow({ direction, onClick, label }) {
  const Icon = direction === 'prev' ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`group/btn absolute top-1/2 z-20 -translate-y-1/2 rounded-full border border-white/20 bg-black/40 p-2.5 text-white shadow-lg backdrop-blur-md transition-all duration-200 hover:border-brand hover:bg-brand sm:p-3 ${
        direction === 'prev' ? 'left-3 sm:left-5' : 'right-3 sm:right-5'
      }`}
    >
      <Icon
        className={`h-5 w-5 transition-transform sm:h-6 sm:w-6 ${
          direction === 'prev' ? 'group-hover/btn:-translate-x-0.5' : 'group-hover/btn:translate-x-0.5'
        }`}
      />
    </button>
  );
}

/** Featured story carousel at the top of the Community section: opening paragraphs, then a signup gate. */
export default function StoryTeaser() {
  const { t, language } = useLanguage();
  const [activeIndex, setActiveIndex] = useState(0);
  const total = FEATURED_STORIES.length;

  const story = localizeStory(FEATURED_STORIES[activeIndex], language);
  const text = typeof story.content === 'string' ? story.content : '';
  const paragraphs = text.split('\n\n').filter(Boolean);
  const visibleParagraphs = paragraphs.slice(0, Math.min(PREVIEW_PARAGRAPHS, paragraphs.length - 1));
  const lockedParagraph = paragraphs[visibleParagraphs.length];
  const readMinutes = Math.max(2, Math.round(text.split(/\s+/).length / WORDS_PER_MINUTE));

  const go = (step) => setActiveIndex((i) => (i + step + total) % total);

  const kicker = (
    <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand-sand bg-brand-blush/40 px-3.5 py-1">
      <BookOpen className="h-4 w-4 text-brand" />
      <span className="text-[10px] font-bold uppercase tracking-widest text-brand sm:text-xs">{t('discover.kicker')}</span>
    </div>
  );

  return (
    <section className="w-full bg-brand-paper px-4 py-12 sm:px-6 sm:py-16 md:py-24 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          align="center"
          kicker={kicker}
          title={t('discover.title')}
          subtitle={t('discover.subtitle')}
          className="mb-8 px-2 sm:px-0 md:mb-12"
        />

        <article
          aria-roledescription="carousel"
          className="mx-auto max-w-2xl overflow-hidden rounded-lg border border-brand-sand/60 bg-white shadow-md md:max-w-4xl"
        >
          <div className="group relative h-64 w-full overflow-hidden bg-neutral-900 sm:h-80 md:h-96">
            <img
              key={story.id}
              src={story.image}
              alt={story.title}
              className="absolute inset-0 h-full w-full animate-fadeIn object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/10" />
            <NavArrow direction="prev" onClick={() => go(-1)} label={t('discover.prevStory')} />
            <NavArrow direction="next" onClick={() => go(1)} label={t('discover.nextStory')} />

            <div className="absolute inset-x-6 bottom-6 z-10 text-left text-white sm:inset-x-12 sm:bottom-8">
              <span
                aria-live="polite"
                className="mb-1.5 inline-block rounded-md bg-brand/80 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest text-brand-blush sm:text-xs"
              >
                {t('discover.featuredStory')} • {t('discover.storyOf', { current: activeIndex + 1, total })}
              </span>
              <h3 className="font-serif text-2xl font-bold tracking-tight drop-shadow-sm sm:text-3xl md:text-4xl">{story.title}</h3>
            </div>
          </div>

          <div className="flex items-center gap-3 px-5 pt-6 text-[10px] font-bold uppercase tracking-wider text-brand sm:px-8 sm:text-xs md:px-12">
            <span className="rounded-full border border-brand-sand bg-brand-blush/40 px-3.5 py-1">{story.category}</span>
            <span className="inline-flex items-center gap-1.5 font-semibold normal-case text-brand-muted">
              <Clock className="h-3.5 w-3.5 text-brand" />
              {t('discover.minRead', { minutes: readMinutes })}
            </span>
          </div>

          <div className="relative px-5 pb-2 pt-5 sm:px-8 md:px-12">
            <div
              key={`${story.id}-${language}`}
              className="mx-auto max-w-[68ch] animate-fadeIn space-y-5 text-left font-serif text-[15px] leading-[1.85] text-brand-ink sm:space-y-6 sm:text-lg sm:leading-[1.9] md:text-xl"
            >
              {visibleParagraphs.map((para, i) => (
                <p
                  key={i}
                  className={
                    i === 0
                      ? 'first-letter:float-left first-letter:mr-2.5 first-letter:text-5xl first-letter:font-bold first-letter:leading-[0.8] first-letter:text-brand sm:first-letter:text-6xl'
                      : undefined
                  }
                >
                  {para}
                </p>
              ))}
              {lockedParagraph && (
                <p aria-hidden="true" className="select-none blur-[3px]">
                  {lockedParagraph}
                </p>
              )}
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-white via-white/95 to-transparent" />
          </div>

          <div className="relative z-10 flex flex-col items-center pb-8 pt-2 sm:pb-10">
            <a
              href={signupForStory(story.id)}
              className="group inline-flex items-center gap-2 rounded-2xl bg-brand px-6 py-3.5 text-sm font-bold tracking-wide text-white shadow-sm transition-all duration-200 hover:bg-brand-dark hover:shadow-md sm:px-8"
            >
              <Lock className="h-4 w-4" />
              <span>{t('discover.continue')}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>
            <p className="mt-3 text-xs font-medium text-brand-muted">{t('discover.joinToEarn')}</p>
          </div>
        </article>
      </div>
    </section>
  );
}
