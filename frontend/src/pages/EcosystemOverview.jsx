import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  motion, useScroll, useTransform, useSpring, useReducedMotion, useInView, animate, AnimatePresence,
} from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useAccess } from '../contexts/AccessContext';
import EcosystemShell from '../components/ecosystem/EcosystemShell';
import { StrataArt, ImigongoBand } from '../components/ecosystem/EcosystemArt';
import intoreImg from '../assets/home/intore.jpg';
import './EcosystemOverview.css';

// The overview after sign-in: a scroll-driven story through the three experiences.
// Motion is decorative only. With "reduce motion" on, everything is shown at rest.

const EXPERIENCES = [
  { key: 'education', path: '/education', number: '01', tone: '#8D493A' },
  { key: 'mining', path: '/mining', number: '02', tone: '#2A211D' },
  { key: 'tourism', path: '/tourism', number: '03', tone: '#1F3A3D' },
];

const EASE = [0.22, 1, 0.36, 1];
const INTRO_SEEN = 'umuco.overview.introSeen';

function ExperienceVisual({ kind }) {
  if (kind === 'education') return <img src={intoreImg} alt="Intore dancers performing in traditional dress" />;
  if (kind === 'mining') return <StrataArt className="eco-st-art" />;
  return (
    <picture>
      <source srcSet="/images/tourism/kandt-house.webp" type="image/webp" />
      <img src="/images/tourism/kandt-house.jpg" alt="3D reconstruction of the Kandt House in Kigali" />
    </picture>
  );
}

/* Words slide up out of a mask, one after another. Screen readers get the plain sentence. */
function RevealWords({ text, className = '', delay = 0, inView = true, stagger = 0.07 }) {
  const reduce = useReducedMotion();
  const words = String(text).split(' ');
  return (
    <span className={`eco-st-words ${className}`}>
      <span className="eco-sr">{text}</span>
      {words.map((w, i) => (
        <span className="eco-st-mask" key={`${w}-${i}`} aria-hidden="true">
          <motion.span
            className="eco-st-word"
            initial={reduce ? false : { y: '110%', rotate: 4 }}
            animate={inView ? { y: '0%', rotate: 0 } : undefined}
            transition={{ duration: 0.9, ease: EASE, delay: delay + i * stagger }}
          >
            {w}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/* A word that brightens as the reader scrolls past it. */
function ScrollWord({ children, progress, range, accent }) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  const y = useTransform(progress, range, [8, 0]);
  return <motion.span className={accent ? 'is-accent' : ''} style={{ opacity, y }}>{children}</motion.span>;
}

function Manifesto({ text, accents }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.55'] });
  const words = text.split(' ');
  const clean = (w) => w.toLowerCase().replace(/[.,;:!?]/g, '');
  const isAccent = (w) => accents.some((a) => clean(w) === a.trim().toLowerCase());
  return (
    <section ref={ref} className="eco-st-manifesto">
      <p>
        <span className="eco-sr">{text}</span>
        <span aria-hidden="true">
          {words.map((w, i) => (reduce
            ? <span key={i} className={isAccent(w) ? 'is-accent' : ''}>{w}</span>
            : <ScrollWord key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} accent={isAccent(w)}>{w}</ScrollWord>))}
        </span>
      </p>
    </section>
  );
}

/* Counts up from 0 the first time it is seen. */
function CountUp({ value }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-10% 0px' });
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? value : 0);
  useEffect(() => {
    if (!inView || reduce || typeof value !== 'number') { setShown(value); return undefined; }
    const c = animate(0, value, { duration: 1.4, ease: EASE, onUpdate: (v) => setShown(Math.round(v)) });
    return () => c.stop();
  }, [inView, value, reduce]);
  return <span ref={ref}>{shown}</span>;
}

/* One chapter per experience: the big number and the text move at different speeds,
   the picture opens up as it scrolls into view, and the panel grows to full width. */
function Chapter({ xp, t, onEnter, leaving }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const inView = useInView(ref, { once: true, margin: '-25% 0px' });
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const still = (v) => [v, v];
  const numberY = useTransform(scrollYProgress, [0, 1], reduce ? still(0) : [160, -160]);
  const imgScale = useTransform(scrollYProgress, [0, 0.5, 1], reduce ? [1, 1, 1] : [1.3, 1.04, 1.12]);
  const imgY = useTransform(scrollYProgress, [0, 1], reduce ? still('0%') : ['-8%', '8%']);
  const clip = useTransform(
    scrollYProgress, [0.08, 0.42],
    reduce ? still('inset(0% 0% 0% 0% round 28px)') : ['inset(16% 18% 16% 18% round 120px)', 'inset(0% 0% 0% 0% round 28px)'],
  );
  const panelScale = useTransform(scrollYProgress, [0, 0.32], reduce ? still(1) : [0.92, 1]);
  const panelRadius = useTransform(scrollYProgress, [0, 0.32], reduce ? still(32) : [64, 32]);

  return (
    <motion.section
      ref={ref}
      id={`chapter-${xp.key}`}
      className={`eco-st-chapter eco-st-chapter--${xp.key}`}
      style={{ scale: panelScale, borderRadius: panelRadius }}
      aria-labelledby={`eco-st-${xp.key}`}
    >
      <motion.span className="eco-st-number" style={{ y: numberY }} aria-hidden="true">{xp.number}</motion.span>

      <div className="eco-st-chapter-text">
        <motion.p className="eco-st-tag" initial={reduce ? false : { opacity: 0, x: -20 }} animate={inView ? { opacity: 1, x: 0 } : undefined} transition={{ duration: 0.7, ease: EASE }}>
          <span>{xp.number}</span> {t(`eco.xp.${xp.key}.tag`)}
        </motion.p>
        <h2 id={`eco-st-${xp.key}`} className="eco-st-chapter-title">
          <RevealWords text={t(`eco.xp.${xp.key}.title`)} inView={inView} delay={0.1} />
        </h2>
        <motion.p className="eco-st-desc" initial={reduce ? false : { opacity: 0, y: 24 }} animate={inView ? { opacity: 1, y: 0 } : undefined} transition={{ duration: 0.8, ease: EASE, delay: 0.45 }}>
          {t(`eco.xp.${xp.key}.desc`)}
        </motion.p>
        <ul className="eco-st-points">
          {[1, 2, 3].map((n, i) => (
            <motion.li key={n} initial={reduce ? false : { opacity: 0, x: -24 }} animate={inView ? { opacity: 1, x: 0 } : undefined} transition={{ duration: 0.6, ease: EASE, delay: 0.6 + i * 0.1 }}>
              <span aria-hidden="true">{`0${n}`}</span>{t(`eco.xp.${xp.key}.p${n}`)}
            </motion.li>
          ))}
        </ul>
        <motion.button
          type="button"
          className="eco-st-cta"
          onClick={() => onEnter(xp)}
          disabled={!!leaving}
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.6, ease: EASE, delay: 0.95 }}
          whileHover={reduce ? undefined : { scale: 1.04 }}
          whileTap={reduce ? undefined : { scale: 0.97 }}
        >
          {t(`eco.xp.${xp.key}.cta`)} <span aria-hidden="true">→</span>
        </motion.button>
      </div>

      <motion.div className="eco-st-frame" style={{ clipPath: clip }}>
        <motion.div className="eco-st-frame-inner" style={{ scale: imgScale, y: imgY }}>
          <ExperienceVisual kind={xp.key} />
        </motion.div>
        {xp.key === 'tourism' && <span className="eco-st-badge">{t('eco.xp.tourism.badge')}</span>}
      </motion.div>
    </motion.section>
  );
}

/* First visit only: the welcome is written out, then imigongo panels part to reveal the page.
   Click, tap or press any key to skip. */
function WelcomeCurtain({ name, t, onDone }) {
  useEffect(() => {
    const timer = window.setTimeout(onDone, 3300);
    window.addEventListener('keydown', onDone);
    return () => { window.clearTimeout(timer); window.removeEventListener('keydown', onDone); };
  }, [onDone]);
  const part = { duration: 1.1, ease: [0.76, 0, 0.24, 1], delay: 2.1 };
  return (
    <motion.div className="eco-st-curtain" onClick={onDone} exit={{ opacity: 0, transition: { duration: 0.4 } }}>
      <motion.div className="eco-st-curtain-half is-top" animate={{ y: '-100%' }} transition={part} />
      <motion.div className="eco-st-curtain-half is-bottom" animate={{ y: '100%' }} transition={part} />
      <motion.div className="eco-st-curtain-text" animate={{ opacity: 0, scale: 1.08 }} transition={{ duration: 0.45, delay: 1.85 }}>
        <RevealWords text={t('eco.story.welcome')} className="eco-st-curtain-big" stagger={0.14} />
        <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.75, duration: 0.6 }}>
          {name ? t('eco.story.welcomeName', { name }) : t('eco.story.welcomeAnon')}
        </motion.p>
      </motion.div>
      <button type="button" className="eco-st-skip" onClick={onDone}>{t('eco.story.skip')}</button>
    </motion.div>
  );
}

/* Final chooser: big words; with a mouse, a picture follows the pointer. */
function Finale({ t, onEnter, leaving }) {
  const reduce = useReducedMotion();
  const [hover, setHover] = useState(null);
  const x = useSpring(0, { stiffness: 220, damping: 26 });
  const y = useSpring(0, { stiffness: 220, damping: 26 });
  const ref = useRef(null);
  const move = (e) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    x.set(e.clientX - r.left);
    y.set(e.clientY - r.top);
  };
  return (
    <section className="eco-st-finale" ref={ref} onPointerMove={move} aria-labelledby="eco-st-finale-title">
      <h2 id="eco-st-finale-title" className="eco-st-kicker">{t('eco.overview.choose')}</h2>
      <ul>
        {EXPERIENCES.map((xp) => (
          <li key={xp.key}>
            <button
              type="button"
              className={`eco-st-big ${hover && hover !== xp.key ? 'is-faded' : ''}`}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(xp.key)}
              onPointerLeave={() => setHover(null)}
              onClick={() => onEnter(xp)}
              disabled={!!leaving}
            >
              <span className="eco-st-big-num" aria-hidden="true">{xp.number}</span>
              <span className="eco-st-big-word">{t(`eco.switcher.${xp.key}`)}</span>
              <span className="eco-st-big-arrow" aria-hidden="true">→</span>
            </button>
          </li>
        ))}
      </ul>
      {!reduce && (
        <AnimatePresence>
          {hover && (
            <motion.div
              key={hover}
              className="eco-st-follow"
              style={{ x, y }}
              initial={{ opacity: 0, scale: 0.6, rotate: -8 }}
              animate={{ opacity: 1, scale: 1, rotate: -3 }}
              exit={{ opacity: 0, scale: 0.7 }}
              transition={{ duration: 0.35, ease: EASE }}
              aria-hidden="true"
            >
              <ExperienceVisual kind={hover} />
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </section>
  );
}

export default function EcosystemOverview() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const access = useAccess();
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const [leaving, setLeaving] = useState(null);
  const heroRef = useRef(null);

  const firstName = (user?.name || '').split(' ')[0];
  const firstVisit = access.loaded && !access.onboardedAt;
  const [curtain, setCurtain] = useState(false);
  useEffect(() => {
    if (!firstVisit || reduce) return;
    try { if (sessionStorage.getItem(INTRO_SEEN)) return; } catch { /* ignore */ }
    setCurtain(true);
  }, [firstVisit, reduce]);
  const closeCurtain = useCallback(() => {
    setCurtain(false);
    try { sessionStorage.setItem(INTRO_SEEN, '1'); } catch { /* ignore */ }
  }, []);

  // Hero: the giant words drift sideways in opposite directions and the greeting lifts away.
  const { scrollYProgress: heroP } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const giantX = useTransform(heroP, [0, 1], reduce ? ['0%', '0%'] : ['0%', '-30%']);
  const giantX2 = useTransform(heroP, [0, 1], reduce ? ['-20%', '-20%'] : ['-24%', '4%']);
  const heroY = useTransform(heroP, [0, 1], reduce ? [0, 0] : [0, 180]);
  const heroFade = useTransform(heroP, [0, 0.75], reduce ? [1, 1] : [1, 0]);
  const heroBlur = useTransform(heroP, [0, 0.75], reduce ? ['blur(0px)', 'blur(0px)'] : ['blur(0px)', 'blur(6px)']);
  const { scrollYProgress: pageP } = useScroll();
  const bar = useSpring(pageP, { stiffness: 120, damping: 24, restDelta: 0.001 });

  const enter = (xp) => {
    access.setLastExperience(xp.key);
    if (reduce) { navigate(xp.path); return; }
    setLeaving(xp);
    window.setTimeout(() => navigate(xp.path), 700);
  };

  const last = EXPERIENCES.find((x) => x.key === access.lastExperience);
  const p = access.progress;
  const planLabel = { free: t('eco.overview.planFree'), premium: t('eco.overview.planPremium'), staff: t('eco.overview.planStaff') }[access.tier];
  const greeting = firstName ? t('eco.overview.greeting', { name: firstName }) : t('eco.overview.greetingAnon');
  const ready = !curtain;

  return (
    <EcosystemShell className="eco-shell--story">
      <motion.div className="eco-st-progress" style={{ scaleX: bar }} aria-hidden="true" />

      <AnimatePresence>{curtain && <WelcomeCurtain name={firstName} t={t} onDone={closeCurtain} />}</AnimatePresence>

      <div className="eco-st">
        <section ref={heroRef} className="eco-st-hero" aria-labelledby="eco-st-title">
          <div className="eco-st-giant" aria-hidden="true">
            <motion.span style={{ x: giantX }}>Rwanda · Umuco · Rwanda · Umuco ·</motion.span>
            <motion.span style={{ x: giantX2 }} className="is-outline">Amateka · Ubutaka · Ahantu · Amateka ·</motion.span>
          </div>

          <motion.div className="eco-st-hero-inner" style={{ y: heroY, opacity: heroFade, filter: heroBlur }}>
            <motion.p className="eco-st-eyebrow" initial={reduce ? false : { opacity: 0, letterSpacing: '0.5em' }} animate={ready ? { opacity: 1, letterSpacing: '0.18em' } : undefined} transition={{ duration: 1.2, ease: EASE }}>
              {t('eco.overview.eyebrow')}
            </motion.p>
            <h1 id="eco-st-title" className="eco-st-title">
              <RevealWords text={greeting} inView={ready} delay={0.15} stagger={0.12} />
            </h1>
            <motion.p className="eco-st-lede" initial={reduce ? false : { opacity: 0, y: 20 }} animate={ready ? { opacity: 1, y: 0 } : undefined} transition={{ duration: 0.9, ease: EASE, delay: 0.6 }}>
              {t('eco.overview.intro')}
            </motion.p>
            <motion.div className="eco-st-hero-actions" initial={reduce ? false : { opacity: 0 }} animate={ready ? { opacity: 1 } : undefined} transition={{ delay: 0.9, duration: 0.6 }}>
              {last && (
                <button type="button" className="eco-st-continue" onClick={() => enter(last)} disabled={!!leaving}>
                  {t('eco.overview.continue', { experience: t(`eco.switcher.${last.key}`) })} <span aria-hidden="true">→</span>
                </button>
              )}
              <a href="#eco-st-story" className="eco-st-scroll">
                <span>{t('eco.story.scroll')}</span>
                <i aria-hidden="true" />
              </a>
            </motion.div>
          </motion.div>
        </section>

        <div id="eco-st-story">
          <Manifesto text={t('eco.story.manifesto')} accents={t('eco.story.accents').split(',')} />
        </div>

        {firstVisit && (
          <section className="eco-st-onboard" aria-labelledby="eco-st-onboard-title">
            <motion.h2 id="eco-st-onboard-title" initial={reduce ? false : { opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-15%' }} transition={{ duration: 0.7, ease: EASE }}>
              {t('eco.onboard.title')}
            </motion.h2>
            <ol>
              {['one', 'two', 'three'].map((k, i) => (
                <motion.li key={k} initial={reduce ? false : { opacity: 0, y: 40, rotate: i % 2 ? 2 : -2 }} whileInView={{ opacity: 1, y: 0, rotate: 0 }} viewport={{ once: true, margin: '-10%' }} transition={{ duration: 0.7, ease: EASE, delay: i * 0.12 }}>
                  <span aria-hidden="true">{i + 1}</span>
                  <p>{t(`eco.onboard.${k}`)}</p>
                </motion.li>
              ))}
            </ol>
            <button type="button" onClick={access.markOnboarded}>{t('eco.onboard.dismiss')}</button>
          </section>
        )}

        <ImigongoBand className="eco-st-band" />

        <div className="eco-st-chapters">
          {EXPERIENCES.map((xp) => <Chapter key={xp.key} xp={xp} t={t} onEnter={enter} leaving={leaving} />)}
        </div>

        {p && (
          <section className="eco-st-journey" aria-labelledby="eco-st-journey-title">
            <h2 id="eco-st-journey-title" className="eco-st-kicker">{t('eco.overview.journey')}</h2>
            <dl>
              <div><dt>{t('eco.overview.saved')}</dt><dd><Link to="/saved"><CountUp value={p.savedItems} /></Link></dd></div>
              <div><dt>{t('eco.overview.challenges')}</dt><dd><CountUp value={p.challengesCompleted} /></dd></div>
              <div><dt>{t('eco.overview.level')}</dt><dd><CountUp value={p.level} /></dd></div>
              <div><dt>{t('eco.overview.plan')}</dt><dd className="is-text">{planLabel} <Link to="/pricing" className="eco-st-plans">{t('eco.overview.seePlans')}</Link></dd></div>
            </dl>
          </section>
        )}

        <Finale t={t} onEnter={enter} leaving={leaving} />
      </div>

      {/* Leaving: a circle in the experience's colour grows from the bottom before the route changes. */}
      <AnimatePresence>
        {leaving && (
          <motion.div
            className="eco-st-wipe"
            style={{ background: leaving.tone }}
            initial={{ clipPath: 'circle(0% at 50% 100%)' }}
            animate={{ clipPath: 'circle(150% at 50% 100%)' }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
            aria-hidden="true"
          >
            <motion.span initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.4 }}>
              {t(`eco.switcher.${leaving.key}`)}
            </motion.span>
          </motion.div>
        )}
      </AnimatePresence>
    </EcosystemShell>
  );
}
