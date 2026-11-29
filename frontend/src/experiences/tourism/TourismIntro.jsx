import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { INTRO_IMAGE } from '../../data/sectorImages';

const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Cinematic opening for Tourism. Skippable at any time (button, Esc or Enter),
 * and shown as a static card when the user prefers reduced motion.
 */
export default function TourismIntro({ onDone }) {
  const { t } = useLanguage();
  const lines = [t('tour.intro.l1'), t('tour.intro.l2'), t('tour.intro.l3')];
  const [step, setStep] = useState(reduceMotion() ? lines.length : 0);
  const skipRef = useRef(null);
  const still = reduceMotion();

  const finish = useCallback(() => onDone?.(), [onDone]);

  useEffect(() => {
    skipRef.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape') finish(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [finish]);

  useEffect(() => {
    if (still || step >= lines.length) return undefined;
    // time per line grows with its length so long sentences can be read
    const ms = 1400 + lines[step].length * 38;
    const id = window.setTimeout(() => setStep((s) => s + 1), ms);
    return () => window.clearTimeout(id);
  }, [step, still, lines]);

  return (
    <div className={`tintro ${still ? 'tintro--still' : ''}`} role="dialog" aria-modal="true" aria-label={lines[0]}>
      <img className="tintro-bg tintro-photo" src={INTRO_IMAGE.src} alt="" decoding="async" fetchpriority="high" />
      <div className="tintro-shade" />
      <div className="tintro-copy" aria-live="polite">
        {lines.map((line, i) => (
          <p key={i} className={`tintro-line tintro-line--${i} ${still || i <= step ? 'is-on' : ''}`}>
            {line.split(' ').map((w, k) => (
              <span key={k} style={{ animationDelay: `${k * 70}ms` }}>{w}&nbsp;</span>
            ))}
          </p>
        ))}
        <button
          type="button"
          className={`tintro-begin ${step >= lines.length ? 'is-on' : ''}`}
          onClick={finish}
          tabIndex={step >= lines.length ? 0 : -1}
        >
          {t('tour.intro.begin')} <span aria-hidden="true">→</span>
        </button>
      </div>
      <p className="tintro-credit">Photo: {INTRO_IMAGE.credit}, {INTRO_IMAGE.license}, Wikimedia Commons</p>
      <button ref={skipRef} type="button" className="tintro-skip" onClick={finish}>{t('tour.intro.skip')}</button>
    </div>
  );
}
