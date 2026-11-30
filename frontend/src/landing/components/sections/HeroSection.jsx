import { Fragment, useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import ImigongoPattern from '../ui/ImigongoPattern';
import QuestSteps from './QuestSteps';
import { useLanguage } from '../../context/LanguageContext';
import { HERO_CARDS, HERO_STATS } from '../../data/landing';
import { LINKS } from '../../config/links';
import { scrollToSection } from '../../lib/scroll';

const POSITIONS = [
  'z-10 -rotate-6 -translate-x-14 translate-y-4 scale-90 opacity-80 shadow-[0_10px_25px_-12px_rgba(44,26,20,0.35)]',
  'z-20 rotate-6 translate-x-14 translate-y-2 scale-95 opacity-95 shadow-[0_18px_35px_-14px_rgba(44,26,20,0.4)]',
  'z-30 rotate-0 translate-x-0 translate-y-0 scale-100 opacity-100 shadow-[0_30px_60px_-20px_rgba(44,26,20,0.55)]',
];
const FRONT = POSITIONS.length - 1;
const ROTATE_MS = 4000;

function CardStack() {
  const { t } = useLanguage();
  const [order, setOrder] = useState([0, 1, 2]);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return undefined;
    const id = setInterval(() => setOrder((prev) => prev.map((p) => (p + 2) % 3)), ROTATE_MS);
    return () => clearInterval(id);
  }, [paused]);

  const bringToFront = (i) =>
    setOrder((prev) => {
      const shift = FRONT - prev[i];
      return prev.map((p) => (p + shift + 3) % 3);
    });

  return (
    <div
      className="relative mt-2 flex h-[400px] items-center justify-center sm:h-[460px] lg:mt-0 lg:h-[520px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="scale-[0.85] sm:scale-100 lg:scale-110">
        <div className="relative h-96 w-72 animate-float-slow">
          {HERO_CARDS.map(({ key, img, icon: Icon }, index) => {
            const isFront = order[index] === FRONT;
            const title = t(`${key}.title`);
            return (
              <button
                key={key}
                type="button"
                aria-label={title}
                onClick={() => bringToFront(index)}
                className={`group absolute inset-0 overflow-hidden rounded-3xl border-[6px] border-brand-cream bg-brand-deep text-left transition-all duration-700 ease-in-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                  POSITIONS[order[index]]
                } ${isFront ? 'cursor-default' : 'cursor-pointer'}`}
              >
                <img
                  src={img}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-brand-ink/95 via-brand-ink/35 to-transparent" />
                <span className="absolute inset-x-5 bottom-5 z-10 block text-white">
                  <span className="mb-1.5 flex items-center gap-2">
                    <span className="rounded-lg bg-brand/85 p-1.5 text-brand-blush">
                      <Icon className="h-4 w-4 shrink-0" />
                    </span>
                    <span className="text-base font-bold leading-tight tracking-wide">{title}</span>
                  </span>
                  <span className="line-clamp-2 block pl-1 text-[11px] leading-relaxed tracking-wide text-gray-200/90">
                    {t(`${key}.desc`)}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function HeroSection() {
  const { t } = useLanguage();
  const descriptionLines = t('hero.description').split('\n');

  return (
    <section className="relative w-full overflow-hidden">
      <ImigongoPattern id="imigongo-hero" className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.05]" />
      <div className="relative flex min-h-[100svh] items-center px-4 pb-16 pt-28 sm:px-6 md:pt-32">
        <div className="pointer-events-none absolute left-1/4 top-10 h-96 w-96 animate-pulse-glow rounded-full bg-brand-blush/40 blur-3xl" />
        <div className="pointer-events-none absolute bottom-20 right-10 h-80 w-80 animate-pulse-glow rounded-full bg-brand-sand/30 blur-3xl" />

        <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-6 lg:grid-cols-2 lg:gap-12">
          <div className="flex flex-col items-start px-2 text-left sm:px-6">
            <h1
              className="hero-rise mb-5 text-[2.1rem] font-bold leading-[1.12] tracking-tight text-brand-ink sm:mb-7 sm:text-5xl lg:text-[3.6rem]"
              style={{ '--i': 1 }}
            >
              {t('hero.title1')} <br className="hidden sm:inline" />
              <span className="text-brand">{t('hero.title2')}</span>
            </h1>

            <p
              className="hero-rise mb-6 max-w-2xl text-sm font-semibold leading-relaxed text-brand-muted sm:mb-8 md:text-base"
              style={{ '--i': 2 }}
            >
              {descriptionLines.map((line, i) => (
                <Fragment key={i}>
                  {i > 0 && (
                    <>
                      <br className="hidden sm:inline" />
                      <span className="sm:hidden"> </span>
                    </>
                  )}
                  {line}
                </Fragment>
              ))}
            </p>

            <div className="hero-rise flex flex-wrap items-center gap-3 sm:gap-4" style={{ '--i': 3 }}>
              <a
                href={LINKS.signup}
                className="group inline-flex h-[52px] items-center gap-3 whitespace-nowrap rounded-full bg-brand pl-6 pr-2 text-sm font-bold tracking-wide text-brand-cream shadow-[0_12px_24px_-10px_rgba(141,73,58,0.75)] transition-colors duration-300 hover:bg-brand-deep"
              >
                <span>{t('hero.getInvolved')}</span>
                <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-cream text-brand transition-transform duration-300 group-hover:translate-x-0.5">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </a>
              <button
                type="button"
                onClick={() => scrollToSection('about')}
                className="h-[52px] whitespace-nowrap rounded-full border-2 border-brand/30 px-6 text-sm font-bold tracking-wide text-brand transition-colors duration-300 hover:border-brand hover:bg-brand/5"
              >
                {t('hero.exploreMore')}
              </button>
            </div>

            <dl
              className="hero-rise mt-10 grid w-full max-w-lg grid-cols-3 divide-x divide-brand-sand border-t border-brand-sand pt-6 sm:mt-12"
              style={{ '--i': 4 }}
            >
              {HERO_STATS.map(({ value, labelKey }, index) => (
                <div key={labelKey} className={`flex flex-col-reverse justify-end ${index === 0 ? 'pr-3 sm:pr-6' : 'px-3 sm:px-6'}`}>
                  <dt className="mt-2 text-[11px] font-semibold leading-snug text-brand-muted sm:text-xs">{t(labelKey)}</dt>
                  <dd className="text-2xl font-black leading-none text-brand sm:text-3xl">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <CardStack />
        </div>
      </div>

      <QuestSteps />
    </section>
  );
}