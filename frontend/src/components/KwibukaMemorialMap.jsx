import React, { useCallback, useMemo, useState } from 'react';
import { Flame, MapPin, Navigation, X } from 'lucide-react';
import RwandaMap from './Map/RwandaMap';
import memorialData from '../data/genocideMemorialSites.json';
import siteImages from '../data/memorialSiteImages.json';
import { useLanguage } from '../contexts/LanguageContext';
import './KwibukaMemorialMap.css';

// ── constants ─────────────────────────────────────────────────────────────────

const TYPE_COLORS = {
  national: '#8D493A',
  church: '#5C4033',
  resistance: '#3E2723',
  other: '#6F5B55',
};

// Multilingual UI strings — matches the MAP_STRINGS pattern in HeritageMap.jsx
const KMM_STRINGS = {
  en: {
    placeholder_title: 'Memorial Sites',
    placeholder_text: 'Tap a flame marker or select a site from the list to view details.',
    get_directions: 'Get Directions',
    type: {
      national: 'National Memorial',
      church: 'Church Memorial',
      resistance: 'Resistance Memorial',
      other: 'Memorial Site',
    },
    established: 'Est.',
    close: 'Close',
  },
  fr: {
    placeholder_title: 'Sites mémoriaux',
    placeholder_text: 'Touchez un marqueur ou sélectionnez un site dans la liste pour voir les détails.',
    get_directions: 'Itinéraire',
    type: {
      national: 'Mémorial national',
      church: "Mémorial d'église",
      resistance: 'Mémorial de résistance',
      other: 'Site mémoriel',
    },
    established: 'Fondé en',
    close: 'Fermer',
  },
  rw: {
    placeholder_title: "Inzu z'Urwibutso",
    placeholder_text: "Kanda ifoto  uhitemo ahantu ku rutonde kugira ngo urebe amakuru arambuye.",
    get_directions: 'Inzira',
    type: {
      national: "Urwibutso rw'Igihugu",
      church: "Urwibutso rw'Itorero",
      resistance: 'Urwibutso bw\'Ubutwari',
      other: "Ahantu h'Urwibutso",
    },
    established: 'Hashyizweho',
    close: 'Funga',
  },
};

// ── helpers ───────────────────────────────────────────────────────────────────

function localized(field, lang) {
  if (!field || typeof field === 'string') return field || '';
  return field[lang] || field.en || '';
}

function getSiteImage(siteId) {
  return siteImages.sites?.[siteId]?.image || '';
}

function getSiteAlt(siteId, lang) {
  return siteImages.sites?.[siteId]?.alt?.[lang] || siteImages.sites?.[siteId]?.alt?.en || '';
}

function getMarkerColor(type) {
  return TYPE_COLORS[type] || TYPE_COLORS.other;
}

// ── panel components (mirror HeritageMap PanelPlaceholder / PanelItemCard) ───

function PanelPlaceholder(props) {
  const strings = props.strings;
  return (
    <div className="kmm-panel-placeholder">
      <Flame size={22} className="kmm-panel-placeholder-icon" aria-hidden="true" />
      <p className="kmm-panel-placeholder-title">{strings.placeholder_title}</p>
      <p className="kmm-panel-placeholder-text">{strings.placeholder_text}</p>
    </div>
  );
}

function SiteCard(props) {
  const site = props.site;
  const language = props.language;
  const strings = props.strings;
  const onClose = props.onClose;

  const imageUrl = getSiteImage(site.id);
  const altText = getSiteAlt(site.id, language);
  const name = localized(site.name, language);
  const district = localized(site.district, language);
  const desc = localized(site.description, language);
  const typeLabel = strings.type[site.type] || site.type;
  const color = getMarkerColor(site.type);
  const directionsUrl = 'https://www.openstreetmap.org/directions?to=' + site.lat + ',' + site.lng;

  return (
    <div className="kmm-panel-card">
      <button className="kmm-panel-close" onClick={onClose} aria-label={strings.close}><X size={16} aria-hidden="true" /></button>

      {imageUrl ? (
        <img src={imageUrl} alt={altText} className="kmm-panel-card-image" />
      ) : null}

      <div className="kmm-panel-card-body">
        <span className="kmm-panel-card-category" style={{ background: color }}>
          {typeLabel}
        </span>

        <h3 className="kmm-panel-card-title">{name}</h3>

        <p className="kmm-panel-card-location">
          <MapPin size={12} aria-hidden="true" /> {district}
          {site.established ? ' \u00b7 ' + strings.established + ' ' + site.established : ''}
        </p>

        {desc ? <p className="kmm-panel-card-desc">{desc}</p> : null}

        <a href={directionsUrl} target="_blank" rel="noopener noreferrer" className="kmm-panel-directions-btn">
          <Navigation size={14} aria-hidden="true" /> {strings.get_directions}
        </a>
      </div>
    </div>
  );
}

// ── main component ─────────────────────────────────────────────────────────────

export default function KwibukaMemorialMap() {
  const { t, language } = useLanguage();
  const sites = memorialData.sites;
  const strings = KMM_STRINGS[language] || KMM_STRINGS.en;

  const [selectedId, setSelectedId] = useState(null);

  const selected = useMemo(
    function () { return sites.find(function (s) { return s.id === selectedId; }) || null; },
    [sites, selectedId]
  );

  const handleSelect = useCallback(function (id) { setSelectedId(id); }, []);
  const markers = useMemo(
    function () {
      return sites.map(function (site) {
        return { id: site.id, lat: site.lat, lng: site.lng, label: localized(site.name, language), tone: 'ash', description: localized(site.district, language) };
      });
    },
    [sites, language]
  );
  const handleClose = useCallback(function () { setSelectedId(null); }, []);

  return (
    <section className="kmm-section" aria-labelledby="kmm-title">
      <div className="kmm-header">
        <div>
          <h2 id="kmm-title" className="kmm-title">{t('kwibuka.mapTitle')}</h2>
          <p className="kmm-sub">{t('kwibuka.mapSub')}</p>
        </div>
        <div className="kmm-count">{t('kwibuka.mapCount', { count: sites.length })}</div>
      </div>

      <div className="kmm-layout">
        <div className="kmm-map-box">
          <RwandaMap
            markers={markers}
            selectedId={selectedId}
            onSelect={function (m) { handleSelect(m.id); }}
            label={t('map.memorialLabel')}
          />
        </div>

        <aside className="kmm-side-panel">
          <ul className="kmm-list">
            {sites.map(function (site) {
              const active = site.id === selectedId;
              return (
                <li key={site.id}>
                  <button
                    type="button"
                    className={'kmm-list-item' + (active ? ' is-active' : '')}
                    onClick={function () { handleSelect(site.id); }}
                    style={{ '--kmm-type': getMarkerColor(site.type) }}
                  >
                    <span className="kmm-list-name">{localized(site.name, language)}</span>
                    <span className="kmm-list-meta">
                      {localized(site.district, language)} {'\u00b7 '}
                      {strings.type[site.type] || site.type}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="kmm-panel-area">
            {selected ? (
              <SiteCard site={selected} language={language} strings={strings} onClose={handleClose} />
            ) : (
              <PanelPlaceholder strings={strings} />
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}