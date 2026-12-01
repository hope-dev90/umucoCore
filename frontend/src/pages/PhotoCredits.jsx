import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { IMAGES, TOURISM_IMAGES, SPECIMENS, CARD_PHOTO_CREDITS, QUEST_IMAGES } from '../data/sectorImages';
import './PhotoCredits.css';

// One place for every photographer credit, so the photos themselves carry no
// text. Required by the CC BY / CC BY-SA licences of the Wikimedia Commons photos.
export default function PhotoCredits() {
  const photos = useMemo(() => {
    const seen = new Set();
    return [...Object.values(IMAGES), ...Object.values(TOURISM_IMAGES), ...Object.values(SPECIMENS), ...Object.values(QUEST_IMAGES), ...CARD_PHOTO_CREDITS]
      .filter((p) => p && p.src && p.credit && !seen.has(p.src) && seen.add(p.src))
      .sort((a, b) => a.credit.localeCompare(b.credit));
  }, []);

  return (
    <main className="credits">
      <Link to="/" className="credits-back">← UmucoCore</Link>
      <h1>Photo credits</h1>
      <p className="credits-lede">
        The photos on UmucoCore come from Wikimedia Commons and are used under the licence shown.
        Thank you to every photographer below. Each link opens the original photo and its licence.
      </p>
      <ul className="credits-list">
        {photos.map((p) => (
          <li key={p.src}>
            <img src={p.src} alt="" loading="lazy" />
            <div>
              <a href={p.page} target="_blank" rel="noopener noreferrer">{p.alt}</a>
              <span>{p.credit} · {p.license}</span>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
