import React, { Suspense, lazy, useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import './KandtTour.css';

// three.js, the viewer and the 12 MB model live in this lazily loaded chunk,
// so they are only downloaded when a visitor opens the tour.
const KandtTour = lazy(() => import('./KandtTour'));

/** Shown if the tour chunk itself cannot be downloaded (offline, deploy mismatch…). */
class TourErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(err) {
    console.error('Kandt tour failed to start', err);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function TourMessage({ place, onClose, title, text }) {
  const { t } = useLanguage();
  return (
    <div className="tour" role="dialog" aria-modal="true" aria-labelledby="tour-msg-title">
      <div className="tour-overlay tour-overlay--solid" style={{ inset: 0 }}>
        <div className="tour-fallback" role={text ? 'alert' : 'status'}>
          <h3 id="tour-msg-title">{title}</h3>
          {text && <p>{text}</p>}
          {text && place && (
            <article className="tour-fallback-place">
              {place.image && <img src={place.image} alt="" />}
              <div>
                <strong>{place.name}</strong>
                {place.province && <small>{place.province}</small>}
                <p>{place.description}</p>
              </div>
            </article>
          )}
          <button type="button" className="tour-btn tour-btn--primary" onClick={onClose} autoFocus>
            <ArrowLeft size={14} aria-hidden="true" /> {t('tour.backToMap')}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Opens the Kandt House 3D tour over the current page. */
export default function KandtTourLauncher({ place, onClose }) {
  const { t } = useLanguage();
  // Return focus to whatever opened the tour (button or map marker) when it closes.
  // Captured during the first render, before the placeholder's autoFocus moves it.
  const [opener] = useState(() => document.activeElement);
  useEffect(() => () => { if (opener && document.contains(opener)) opener.focus?.(); }, [opener]);
  return (
    <TourErrorBoundary fallback={<TourMessage place={place} onClose={onClose} title={t('tour.errorTitle')} text={t('tour.errorText')} />}>
      <Suspense fallback={<TourMessage place={place} onClose={onClose} title={t('tour.starting')} />}>
        <KandtTour place={place} onClose={onClose} />
      </Suspense>
    </TourErrorBoundary>
  );
}
