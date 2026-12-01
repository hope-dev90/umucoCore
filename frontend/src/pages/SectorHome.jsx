import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { useAccess } from '../contexts/AccessContext';
import EcosystemShell from '../components/ecosystem/EcosystemShell';
import Photo from '../components/ecosystem/Photo';
import { SECTORS } from '../components/ecosystem/SectorMenu';
import { SPECIMENS, CARD_PHOTO_CREDITS } from '../data/sectorImages';
import './SectorHome.css';

const card = (name) => CARD_PHOTO_CREDITS.find((p) => p.src.includes(name));

// Bright, welcoming photos for the three sector cards (credits on /credits).
const SECTOR_IMAGES = {
  tourism: { ...card('sunrisenyungwe'), alt: 'Sunrise over the forested hills of Nyungwe' },
  mining: { ...SPECIMENS.beryl, alt: 'A green and blue beryl crystal' },
  education: { ...card('guhamiriza'), alt: 'Intore dancers in traditional dress performing with spears' },
};

/**
 * First screen after sign-in (/explore): the three sectors, nothing else.
 */
export default function SectorHome() {
  const { t } = useLanguage();
  const access = useAccess();

  const choose = (key) => {
    access.setLastExperience(key);
    // The first choice counts as finishing onboarding (it also lets the riddle popup appear).
    if (access.loaded && !access.onboardedAt) access.markOnboarded();
  };

  return (
    <EcosystemShell className="sector-home-shell">
      <div className="sector-home">
        <header className="sector-home-head">
          <h1>{t('eco.sectors.title')}</h1>
          <p>{t('eco.sectors.sub')}</p>
        </header>

        <ul className="sector-grid">
          {SECTORS.map((s, i) => {
            const name = t(`eco.switcher.${s.key}`);
            const last = access.lastExperience === s.key;
            return (
              <li key={s.key}>
                <Link to={s.path} className={`sector-card sector-card--${s.key}`} onClick={() => choose(s.key)}>
                  <Photo
                    image={SECTOR_IMAGES[s.key]}
                    className="sector-card-photo"
                    eager={i === 0}
                    credit={Boolean(SECTOR_IMAGES[s.key].credit)}
                    creditLink={false}
                    fallbackLabel={name}
                  />
                  <div className="sector-card-body">
                    <div className="sector-card-top">
                      <h2>{name}</h2>
                      {last && <span className="sector-card-last">{t('eco.sectors.last')}</span>}
                    </div>
                    <p>{t(`eco.xp.${s.key}.desc`)}</p>
                    <span className="sector-card-cta">
                      {t('eco.sectors.open', { sector: name })}
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                        strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </EcosystemShell>
  );
}
