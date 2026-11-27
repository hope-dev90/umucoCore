import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useAccess } from '../contexts/AccessContext';
import EcosystemShell from '../components/ecosystem/EcosystemShell';
import { StrataArt, ImigongoBand } from '../components/ecosystem/EcosystemArt';
import intoreImg from '../assets/home/intore.jpg';
import './EcosystemOverview.css';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const EXPERIENCES = [
  { key: 'education', path: '/education', number: '01' },
  { key: 'mining', path: '/mining', number: '02' },
  { key: 'tourism', path: '/tourism', number: '03' },
];

function ExperienceVisual({ kind }) {
  if (kind === 'education') return <img src={intoreImg} alt="Intore dancers performing in traditional dress" loading="eager" />;
  if (kind === 'mining') return <StrataArt className="eco-ov-art" />;
  return (
    <picture>
      <source srcSet="/images/tourism/kandt-house.webp" type="image/webp" />
      <img src="/images/tourism/kandt-house.jpg" alt="3D reconstruction of the Kandt House in Kigali" loading="eager" />
    </picture>
  );
}

export default function EcosystemOverview() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const access = useAccess();
  const navigate = useNavigate();
  const [leaving, setLeaving] = useState(null);

  const enter = (xp) => {
    access.setLastExperience(xp.key);
    if (prefersReducedMotion()) { navigate(xp.path); return; }
    setLeaving(xp.key);
    window.setTimeout(() => navigate(xp.path), 260);
  };

  const firstName = (user?.name || '').split(' ')[0];
  const showOnboarding = access.loaded && !access.onboardedAt;
  const last = EXPERIENCES.find((x) => x.key === access.lastExperience);
  const p = access.progress;
  const planLabel = { free: t('eco.overview.planFree'), premium: t('eco.overview.planPremium'), staff: t('eco.overview.planStaff') }[access.tier];

  return (
    <EcosystemShell>
      <div className="eco-ov">
        <section className="eco-ov-hero" aria-labelledby="eco-ov-title">
          <p className="eco-ov-eyebrow">{t('eco.overview.eyebrow')}</p>
          <h1 id="eco-ov-title">{firstName ? t('eco.overview.greeting', { name: firstName }) : t('eco.overview.greetingAnon')}</h1>
          <p className="eco-ov-lede">{t('eco.overview.intro')}</p>
          {last && (
            <button type="button" className="eco-ov-continue" onClick={() => enter(last)}>
              {t('eco.overview.continue', { experience: t(`eco.switcher.${last.key}`) })}
              <span aria-hidden="true">→</span>
            </button>
          )}
        </section>

        {showOnboarding && (
          <section className="eco-ov-onboard" aria-labelledby="eco-ov-onboard-title">
            <h2 id="eco-ov-onboard-title">{t('eco.onboard.title')}</h2>
            <ol>
              <li><span>1</span>{t('eco.onboard.one')}</li>
              <li><span>2</span>{t('eco.onboard.two')}</li>
              <li><span>3</span>{t('eco.onboard.three')}</li>
            </ol>
            <button type="button" onClick={access.markOnboarded}>{t('eco.onboard.dismiss')}</button>
          </section>
        )}

        <ImigongoBand className="eco-ov-band" />

        <h2 className="eco-ov-choose">{t('eco.overview.choose')}</h2>
        <div className="eco-ov-grid">
          {EXPERIENCES.map((xp) => (
            <article
              key={xp.key}
              className={`eco-ov-card eco-ov-card--${xp.key} ${leaving === xp.key ? 'is-leaving' : ''} ${leaving && leaving !== xp.key ? 'is-dimmed' : ''}`}
              aria-labelledby={`eco-ov-${xp.key}`}
            >
              <div className="eco-ov-visual">
                <ExperienceVisual kind={xp.key} />
                {xp.key === 'tourism' && <span className="eco-ov-badge">{t('eco.xp.tourism.badge')}</span>}
              </div>
              <div className="eco-ov-body">
                <p className="eco-ov-tag"><span>{xp.number}</span>{t(`eco.xp.${xp.key}.tag`)}</p>
                <h3 id={`eco-ov-${xp.key}`}>{t(`eco.xp.${xp.key}.title`)}</h3>
                <p className="eco-ov-desc">{t(`eco.xp.${xp.key}.desc`)}</p>
                <p className="eco-ov-list-label">{t('eco.overview.explore')}</p>
                <ul>
                  {[1, 2, 3].map((n) => <li key={n}>{t(`eco.xp.${xp.key}.p${n}`)}</li>)}
                </ul>
                <button type="button" className="eco-ov-cta" onClick={() => enter(xp)}>
                  {t(`eco.xp.${xp.key}.cta`)} <span aria-hidden="true">→</span>
                </button>
              </div>
            </article>
          ))}
        </div>

        {p && (
          <section className="eco-ov-journey" aria-labelledby="eco-ov-journey-title">
            <h2 id="eco-ov-journey-title">{t('eco.overview.journey')}</h2>
            <dl>
              <div><dt>{t('eco.overview.saved')}</dt><dd><Link to="/saved">{p.savedItems}</Link></dd></div>
              <div><dt>{t('eco.overview.challenges')}</dt><dd>{p.challengesCompleted}</dd></div>
              <div><dt>{t('eco.overview.level')}</dt><dd>{p.level}</dd></div>
              <div><dt>{t('eco.overview.plan')}</dt><dd>{planLabel} <Link to="/pricing" className="eco-ov-plans">{t('eco.overview.seePlans')}</Link></dd></div>
            </dl>
          </section>
        )}
      </div>
    </EcosystemShell>
  );
}
