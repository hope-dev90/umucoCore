import React, { useMemo } from 'react';
import { AlertCircle, Box, Compass, MapPin, Navigation, SearchX, X } from 'lucide-react';
import RwandaMap from './RwandaMap';
import './HeritageMap.css';
import commonsImageCache from '../../data/commonsImageCache.json';
import { useLanguage } from '../../contexts/LanguageContext';

// Explore → Archive map: heritage items on the Rwanda map, with a details
// panel. Clicking the map away from a marker asks the backend for the nearest
// recorded site (onMapPick); the parent stores the result in clickPopup.

function resolveImage(item) {
  if (!item) return '';
  return commonsImageCache[item.title] || (typeof item.image === 'string' ? item.image : '') || '';
}

// Calm marker colours from the palette, by category.
const TONE = {
  architecture: 'earth', history: 'earth', crafts: 'earth', art: 'earth', artifacts: 'earth', culture: 'earth',
  performance: 'ochre',
  wildlife: 'green', lakes: 'green',
};

function getStoryId(item) {
  return String((item && item.id) || (item && item.title) || (item && item.location) || '');
}

function toCoordinate(value) {
  if (value === null || value === undefined || value === '') return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

export function hasValidCoordinates(item) {
  return toCoordinate(item && item.lat) !== null && toCoordinate(item && item.lng) !== null;
}

function directionsUrl(lat, lng) {
  return `https://www.openstreetmap.org/directions?to=${lat},${lng}`;
}

function CloseButton({ onClose }) {
  const { t } = useLanguage();
  return (
    <button type="button" className="hm-panel-close" onClick={onClose} aria-label={t('map.close')}>
      <X size={16} aria-hidden="true" />
    </button>
  );
}

function PanelPlaceholder() {
  const { t } = useLanguage();
  return (
    <div className="hm-panel-placeholder">
      <Compass size={22} className="hm-panel-placeholder-icon" aria-hidden="true" />
      <p className="hm-panel-placeholder-title">{t('map.placeholderTitle')}</p>
      <p className="hm-panel-placeholder-text">{t('map.placeholderText')}</p>
    </div>
  );
}

// Heritage items that have a 3D tour (components/tour). Matched by title so it
// works for API items, which carry no tour field.
export function tourFor(item) {
  const title = `${item?.originalTitle || ''} ${item?.title || ''}`;
  return /kandt/i.test(title) ? 'kandt-house' : null;
}

function PanelItemCard({ item, onClose, onViewVirtually }) {
  const { t } = useLanguage();
  const imageUrl = resolveImage(item);
  return (
    <div className="hm-panel-card">
      <CloseButton onClose={onClose} />
      {imageUrl
        ? <img src={imageUrl} alt={item.title} className="hm-panel-card-image" loading="lazy" />
        : <div className="hm-panel-card-image hm-panel-card-image--placeholder" />}
      <div className="hm-panel-card-body">
        {item.category ? <span className="hm-panel-card-category">{item.category}</span> : null}
        <h3 className="hm-panel-card-title">{item.title}</h3>
        {item.location ? <p className="hm-panel-card-location"><MapPin size={12} aria-hidden="true" />{item.location}</p> : null}
        {item.desc ? <p className="hm-panel-card-desc">{item.desc}</p> : null}
        {onViewVirtually && tourFor(item) ? (
          <button type="button" className="hm-panel-directions-btn" onClick={() => onViewVirtually(item)}>
            <Box size={14} aria-hidden="true" /> {t('tour.viewVirtually')}
          </button>
        ) : null}
        <a href={directionsUrl(item.lat, item.lng)} target="_blank" rel="noopener noreferrer" className="hm-panel-directions-btn">
          <Navigation size={14} aria-hidden="true" /> {t('map.directions')}
        </a>
      </div>
    </div>
  );
}

function PanelClickResult({ popup, onClose }) {
  const { t } = useLanguage();
  if (popup.status === 'loading') {
    return (
      <div className="hm-panel-card hm-panel-card--status" role="status">
        <CloseButton onClose={onClose} />
        <div className="hm-panel-spinner" aria-hidden="true" />
        <p className="hm-panel-status-text">{t('map.looking')}</p>
      </div>
    );
  }
  if (popup.status === 'notfound' || popup.status === 'error') {
    const nf = popup.status === 'notfound';
    const Icon = nf ? SearchX : AlertCircle;
    return (
      <div className="hm-panel-card hm-panel-card--status" role="status">
        <CloseButton onClose={onClose} />
        <Icon size={22} className="hm-panel-status-icon" aria-hidden="true" />
        <p className="hm-panel-status-title">{t(nf ? 'map.notFoundTitle' : 'map.errorTitle')}</p>
        <p className="hm-panel-status-text">{t(nf ? 'map.notFoundText' : 'map.errorText')}</p>
      </div>
    );
  }
  const loc = popup.location;
  return (
    <div className="hm-panel-card" role="status">
      <CloseButton onClose={onClose} />
      <div className="hm-panel-card-body hm-panel-card-body--no-image">
        <h3 className="hm-panel-card-title">{loc.title}</h3>
        {loc.location ? <p className="hm-panel-card-location"><MapPin size={12} aria-hidden="true" />{loc.location}</p> : null}
        {loc.description ? <p className="hm-panel-card-desc">{loc.description}</p> : null}
        <a href={directionsUrl(parseFloat(loc.lat), parseFloat(loc.lng))} target="_blank" rel="noopener noreferrer" className="hm-panel-directions-btn">
          <Navigation size={14} aria-hidden="true" /> {t('map.directions')}
        </a>
      </div>
    </div>
  );
}

export default function HeritageMap({
  items = [],
  selectedMarker = null,
  onMarkerClick,
  clickPopup = null,
  onMapPick,
  onClosePanel,
  onViewVirtually,
  showPanel = true,
}) {
  const { t } = useLanguage();
  const byId = useMemo(() => new Map(items.filter(hasValidCoordinates).map((it, i) => [getStoryId(it) || String(i), it])), [items]);
  const markers = useMemo(
    () => [...byId].map(([id, it]) => ({
      id,
      lat: Number(it.lat),
      lng: Number(it.lng),
      label: it.title,
      tone: TONE[it.catKey] || 'earth',
      description: it.location || '',
    })),
    [byId],
  );

  let panelContent = <PanelPlaceholder />;
  if (selectedMarker) panelContent = <PanelItemCard item={selectedMarker} onClose={onClosePanel} onViewVirtually={onViewVirtually} />;
  else if (clickPopup) panelContent = <PanelClickResult popup={clickPopup} onClose={onClosePanel} />;

  return (
    <div className={`hm-layout ${showPanel ? '' : 'hm-layout--map-only'}`}>
      <div className="hm-map-box">
        <RwandaMap
          markers={markers}
          selectedId={selectedMarker ? getStoryId(selectedMarker) : null}
          onSelect={(m) => onMarkerClick?.(byId.get(m.id))}
          onPick={onMapPick}
          label={t('map.heritageLabel')}
        />
      </div>
      {showPanel ? <aside className="hm-side-panel" aria-live="polite">{panelContent}</aside> : null}
    </div>
  );
}
