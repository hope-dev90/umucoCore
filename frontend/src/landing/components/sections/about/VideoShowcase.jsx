import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, VolumeX } from 'lucide-react';
import YouTubeSlide from './YouTubeSlide';
import LocalVideoSlide from './LocalVideoSlide';
import VirtualMuseum from './VirtualMuseum';
import { useLanguage } from '../../../context/LanguageContext';
import { SHOWCASE_SLIDES, slideDuration } from '../../../data/showcase';
import { SHOWCASE_ID } from '../../../config/sections';
import { scrollToSection } from '../../../lib/scroll';
import { createFileTrack, createMuseumSoundtrack } from '../../../lib/museumSoundtrack';

const START_FALLBACK_MS = 6000;
const COVER_MS = 2800;

const withPeriod = (text) => (/[.!?…]$/.test(text.trim()) ? text : `${text.trim()}.`);

function useInView(ref, threshold = 0.35) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, threshold]);
  return inView;
}

function useMuseumAudio(slide, playing) {
  const trackRef = useRef(null);
  const sourceRef = useRef(undefined);

  useEffect(() => {
    if (!playing) return undefined;
    if (!trackRef.current || sourceRef.current !== slide.audioSrc) {
      trackRef.current?.stop();
      trackRef.current = slide.audioSrc ? createFileTrack(slide.audioSrc) : createMuseumSoundtrack();
      sourceRef.current = slide.audioSrc;
    }
    const track = trackRef.current;
    track.start();
    return () => track.stop();
  }, [playing, slide.audioSrc]);
}

function EqualizerIcon() {
  return (
    <span className="flex h-4 items-end gap-[3px]" aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <span key={i} className="eq-bar w-[3px] rounded-full bg-current" style={{ animationDelay: `${i * 0.15}s` }} />
      ))}
    </span>
  );
}

function MuseumSlide({ slide, active, inView, runKey }) {
  const [showCover, setShowCover] = useState(true);

  useEffect(() => {
    if (!active) {
      setShowCover(true);
      return undefined;
    }
    const timer = setTimeout(() => setShowCover(false), COVER_MS);
    return () => clearTimeout(timer);
  }, [active, runKey]);

  return (
    <div className="absolute inset-0">
      <VirtualMuseum key={active ? runKey : 'idle'} running={active && inView} />
      {slide.poster && (
        <img
          src={slide.poster}
          alt=""
          className={`absolute inset-0 h-full w-full object-cover transition-all duration-[1600ms] ease-out ${
            active ? 'animate-ken-burns' : ''
          } ${showCover ? 'opacity-100' : 'pointer-events-none scale-110 opacity-0 blur-sm'}`}
        />
      )}
    </div>
  );
}

const glassButton =
  'grid h-11 w-11 place-items-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-md transition-all duration-300 hover:scale-105 hover:border-brand-gold hover:bg-brand-gold hover:text-brand-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold';

export default function VideoShowcase() {
  const { t } = useLanguage();
  const sectionRef = useRef(null);
  const inView = useInView(sectionRef);
  const [index, setIndex] = useState(0);
  const [started, setStarted] = useState(false);
  const [muted, setMuted] = useState(true);

  const total = SHOWCASE_SLIDES.length;
  const slide = SHOWCASE_SLIDES[index];

  const goTo = useCallback(
    (next) => {
      setStarted(false);
      setIndex((next + total) % total);
    },
    [total],
  );
  const next = useCallback(() => goTo(index + 1), [goTo, index]);
  const prev = useCallback(() => goTo(index - 1), [goTo, index]);

  useMuseumAudio(slide, slide.type === 'museum' && inView && !muted);

  useEffect(() => {
    if (!inView || started) return undefined;
    if (slide.type !== 'youtube') {
      setStarted(true);
      return undefined;
    }
    const fallback = setTimeout(() => setStarted(true), START_FALLBACK_MS);
    return () => clearTimeout(fallback);
  }, [inView, started, slide.type, index]);

  useEffect(() => {
    if (!inView || !started) return undefined;
    const timer = setTimeout(next, slideDuration(slide) * 1000);
    return () => clearTimeout(timer);
  }, [inView, started, slide, next]);

  const handleKey = (e) => {
    if (e.key === 'ArrowRight') next();
    if (e.key === 'ArrowLeft') prev();
  };

  return (
    <section
      id={SHOWCASE_ID}
      ref={sectionRef}
      aria-roledescription="carousel"
      aria-label={t('showcase.label')}
      onKeyDown={handleKey}
      className="relative h-[100svh] min-h-[560px] w-full overflow-hidden bg-black font-sans text-white"
    >
      {SHOWCASE_SLIDES.map((s, i) => {
        const active = i === index;
        return (
          <div
            key={s.id}
            aria-hidden={!active}
            className={`absolute inset-0 transition-opacity duration-[1200ms] ease-out ${active ? 'z-10 opacity-100' : 'z-0 opacity-0'}`}
          >
            {s.type === 'youtube' && s.videoSrc ? (
              <LocalVideoSlide
                slide={s}
                active={active && inView}
                muted={muted}
                onPlaying={() => setStarted(true)}
                onEnded={next}
              />
            ) : s.type === 'youtube' ? (
              <YouTubeSlide
                slide={s}
                active={active && inView}
                muted={muted}
                onPlaying={() => setStarted(true)}
                onEnded={next}
              />
            ) : (
              <MuseumSlide slide={s} active={active} inView={inView} runKey={`run-${index}`} />
            )}
          </div>
        );
      })}

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-2/5 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 left-0 z-20 w-1/2 bg-gradient-to-r from-black/30 to-transparent" />

      <div className="absolute inset-x-0 bottom-0 z-30 px-6 pb-32 sm:px-10 md:px-16 lg:px-24">
        <div key={`${slide.id}-${index}`} className="max-w-2xl" aria-live="polite">
          <div className="mb-4 flex animate-caption-in items-center gap-3">
            <span className="text-xs font-medium tracking-[0.2em] text-brand-gold">
              {String(index + 1).padStart(2, '0')}
            </span>
            <span className="h-px w-12 bg-gradient-to-r from-brand-gold to-transparent" />
          </div>
          <h2
            className="animate-caption-in text-3xl font-bold leading-[1.15] tracking-tight text-[#F6EEE3] drop-shadow-[0_2px_20px_rgba(0,0,0,0.5)] sm:text-4xl lg:text-5xl"
            style={{ animationDelay: '120ms' }}
          >
            {withPeriod(t(`${slide.textKey}.kicker`))}
          </h2>
          <p
            className="mt-3 animate-caption-in text-sm font-light italic tracking-wide text-white/75 drop-shadow-[0_1px_8px_rgba(0,0,0,0.6)] sm:text-base"
            style={{ animationDelay: '280ms' }}
          >
            {t(`${slide.textKey}.title`)}
          </p>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 px-6 pb-14 pt-4 sm:px-10 md:px-16 lg:px-24">
        <ol className="flex items-center gap-2.5" aria-label={t('showcase.label')}>
          {SHOWCASE_SLIDES.map((s, i) => (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => goTo(i)}
                aria-label={t(`${s.textKey}.kicker`)}
                aria-current={i === index ? 'true' : undefined}
                className="group grid h-6 place-items-center"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all duration-500 ${
                    i === index ? 'w-8 bg-brand-gold shadow-[0_0_12px_rgba(217,184,143,0.8)]' : 'w-1.5 bg-white/40 group-hover:bg-white/80'
                  }`}
                />
              </button>
            </li>
          ))}
        </ol>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={t(muted ? 'showcase.unmute' : 'showcase.mute')}
            aria-pressed={!muted}
            className={`${glassButton} h-10 w-10 ${muted ? '' : 'border-brand-gold/60 text-brand-gold'}`}
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <EqualizerIcon />}
          </button>
          <span className="mx-1 h-6 w-px bg-white/20" />
          <button type="button" onClick={prev} aria-label={t('showcase.prev')} className={glassButton}>
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button type="button" onClick={next} aria-label={t('showcase.next')} className={glassButton}>
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={() => scrollToSection('archvive-collections')}
        className="absolute bottom-3 left-1/2 z-40 flex -translate-x-1/2 flex-col items-center gap-0.5 text-[10px] font-medium uppercase tracking-[0.3em] text-white/60 transition-colors hover:text-white"
      >
        <span>{t('showcase.scroll')}</span>
        <ChevronDown className="h-4 w-4 animate-bounce" />
      </button>
    </section>
  );
}