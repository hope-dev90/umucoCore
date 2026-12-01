import React, { useState } from 'react';
import Layout from '../components/Layout';
import { useNavigate } from 'react-router-dom';
import {
  Mic,
  Camera,
  FileText,
  BookOpen,
  CheckCircle2,
  Users,
  Award,
  Music,
  HeartHandshake,
  X,
  ArrowRight,
} from 'lucide-react';
import './Contribute.css';
import insightWeaving from '../assets/explore/weaving_agaseke.jpg';
import insightInanga from '../assets/home/inanga.jpg';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { getLocalizedText } from '../utils/i18n';
import { apiUrl } from '../config/api';

const IMG = {
  insight1: insightWeaving,
  insight2: insightInanga,
};

// Icon components replace the old emoji strings — same lucide set used
// across the rest of the app, so this page reads as one product.
const stats = [
  { Icon: BookOpen, value: '42', labelKey: 'contribute.statsStoriesRecorded' },
  { Icon: CheckCircle2, value: '156', labelKey: 'contribute.statsItemsVerified' },
  { Icon: Users, value: '1.2k', labelKey: 'contribute.statsCommunityReach' },
  { Icon: Award, value: 'Gold', labelKey: 'contribute.statsChampionStatus' },
];

const actions = [
  { cls: 'upload', Icon: Mic, titleKey: 'contribute.uploadAudioTitle', descKey: 'contribute.uploadAudioDesc' },
  { cls: 'capture', Icon: Camera, titleKey: 'contribute.capturePhotoTitle', descKey: 'contribute.capturePhotoDesc' },
  { cls: 'submit', Icon: FileText, titleKey: 'contribute.submitOralHistoryTitle', descKey: 'contribute.submitOralHistoryDesc' },
];

const pipelineItems = [
  {
    title: { en: 'The Song of Nyiranseti (audio)', fr: 'Le chant de Nyiranseti (audio)', rw: 'Indirimbo ya Nyiranseti (amajwi)' },
    sub: { en: 'Being reviewed by an elder.', fr: 'En cours de relecture par un aîné.', rw: 'Irimo gusuzumwa n’umusaza.' },
    pct: 85,
    cls: 'fill-primary',
  },
  {
    title: { en: 'Nyanza Palace digital restoration (photos)', fr: 'Restauration numérique du palais de Nyanza (photos)', rw: 'Gusana amafoto y’Ingoro ya Nyanza' },
    sub: { en: 'Waiting for descriptions on 12 items.', fr: 'En attente de descriptions pour 12 éléments.', rw: 'Ibintu 12 bitegereje ibisobanuro.' },
    pct: 42,
    cls: 'fill-warn',
  },
];

const insights = [
  {
    img: IMG.insight1,
    title: { en: 'The logic of the zigzag', fr: 'La logique du zigzag', rw: 'Ubwenge buri mu migongo' },
    desc: { en: 'A seminar on the research behind the geometric patterns of imigongo.', fr: 'Un séminaire sur la recherche autour des motifs géométriques de l’imigongo.', rw: 'Inama ku bushakashatsi ku mashusho y’imigongo.' },
  },
  {
    img: IMG.insight2,
    title: { en: 'Preserving inanga melodies', fr: 'Préserver les mélodies de l’inanga', rw: 'Kubika injyana z’inanga' },
    desc: { en: 'A guide to recording the fine strings of the inanga.', fr: 'Un guide pour enregistrer les cordes délicates de l’inanga.', rw: 'Inyobora yo gufata amajwi y’imirya y’inanga.' },
  },
];

export default function Contribute() {
  const { t, language } = useLanguage();
  const { getToken, user } = useAuth();
  const firstName = user?.name?.split(' ')[0] || t('contribute.champion');
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [topbarSearch, setTopbarSearch] = useState("");

  const filteredPipelineItems = pipelineItems.filter(item => {
    const query = topbarSearch.toLowerCase();
    return getLocalizedText(item.title, language).toLowerCase().includes(query) || 
           getLocalizedText(item.sub, language).toLowerCase().includes(query);
  });

  const filteredInsights = insights.filter(ins => {
    const query = topbarSearch.toLowerCase();
    return getLocalizedText(ins.title, language).toLowerCase().includes(query) || 
           getLocalizedText(ins.desc, language).toLowerCase().includes(query);
  });
  const [showForm, setShowForm] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    type: 'audio',
    description: '',
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileName, setFileName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleAction = (type) => {
    if (type === 'upload') {
      setShowForm(true);
      setFormData(prev => ({ ...prev, type: 'audio' }));
    } else if (type === 'capture') {
      setShowForm(true);
      setFormData(prev => ({ ...prev, type: 'photo' }));
    } else if (type === 'submit') {
      setShowForm(true);
      setFormData(prev => ({ ...prev, type: 'oral_history' }));
    }
  };

  const handleActionKeyDown = (e, type) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleAction(type);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if ((formData.type === 'audio' || formData.type === 'photo' || formData.type === 'video') && !selectedFile) {
      setMessage(t('contribute.form.chooseFile'));
      setTimeout(() => setMessage(""), 3000);
      return;
    }
    try {
      const token = getToken();
      const endpoint = formData.type === 'audio' ? '/api/contributions/upload-audio'
        : formData.type === 'photo' ? '/api/contributions/capture-photo'
        : formData.type === 'video' ? '/api/contributions/upload-video'
        : '/api/contributions/oral-history';
      const formPayload = new FormData();
      formPayload.append('contributor_name', formData.name);
      formPayload.append('contributor_email', formData.email);
      formPayload.append('description', formData.description);
      formPayload.append('status', 'pending');
      if (selectedFile) {
        formPayload.append('file', selectedFile);
      }
      const headers = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      // TODO(backend): POST /api/contributions/* should create pending review-queue rows, not live content.
      const res = await fetch(apiUrl(endpoint), {
        method: 'POST',
        headers,
        body: formPayload,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Upload failed (${res.status})`);
      setSubmitted(true);
      setShowForm(false);
      setSelectedFile(null);
      setFileName('');
      setFormData({ name: '', email: '', type: 'audio', description: '' });
      setTimeout(() => setSubmitted(false), 5000);
    } catch (err) {
      console.error("Contribution submit failed:", err);
      setMessage(err.message || t('contribute.form.failed'));
      setTimeout(() => setMessage(""), 3000);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setFileName(file.name);
    }
  };

  const handleViewResourceHub = () => {
    navigate("/education/explore");
  };

  return (
    <Layout searchPlaceholder={t('contribute.searchPlaceholder')} searchQuery={topbarSearch} onSearchChange={setTopbarSearch}>
      <div className="ds-page contribute-page contribute-ds">
        <section className="ds-hero">
          <div className="ds-hero-glow" aria-hidden="true" />
          <span className="ds-pill">{t('contribute.activePreserver')}</span>
          <h1>{t('contribute.greeting', { name: firstName })}</h1>
          <p>{t('contribute.heroSub')}</p>
        </section>

        {/* Stats */}
        <div className="ds-stats">
          {stats.map(({ value, labelKey }, i) => (
            <div key={labelKey} className={`ds-stat ${i === 0 ? 'ds-stat--brand' : ''}`}>
              <span>{t(labelKey)}</span>
              <strong>{value}</strong>
            </div>
          ))}
        </div>

        {/* Action cards */}
        <span className="ds-section-label contribute-actions-label">{t('home.actions')}</span>
        <div className="ds-actions">
          {actions.map(({ cls, Icon, titleKey, descKey }) => (
            <button key={cls} type="button" className="ds-action" onClick={() => handleAction(cls)}>
              <span className="ds-action-icon"><Icon size={15} strokeWidth={2} /></span>
              <span>
                <strong>{t(titleKey)} <ArrowRight size={12} /></strong>
                <small>{t(descKey)}</small>
              </span>
            </button>
          ))}
        </div>

        {/* Contribution Form Modal */}
        {showForm && (
          <div className="form-backdrop" onClick={() => setShowForm(false)}>
            <div className="form-modal" onClick={(e) => e.stopPropagation()}>
              <button type="button" className="form-close" onClick={() => setShowForm(false)} aria-label={t('contribute.form.close')}>
                <X size={18} />
              </button>
              <h2>{t('contribute.form.title')}</h2>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>{t('contribute.form.name')}</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder={t('contribute.form.namePh')}
                  />
                </div>
                <div className="form-group">
                  <label>{t('contribute.form.email')}</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder={t('contribute.form.emailPh')}
                  />
                </div>
                <div className="form-group">
                  <label>{t('contribute.form.type')}</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  >
                    <option value="audio">{t('contribute.form.audio')}</option>
                    <option value="photo">{t('contribute.form.photo')}</option>
                    <option value="video">{t('contribute.form.video')}</option>
                    <option value="oral_history">{t('contribute.form.oral')}</option>
                  </select>
                </div>
                {(formData.type === 'audio' || formData.type === 'photo' || formData.type === 'video') && (
                  <div className="form-group">
                    <label>{formData.type === 'audio'
                      ? t('contribute.form.audioFile')
                      : formData.type === 'video'
                        ? t('contribute.form.videoFile')
                        : t('contribute.form.photoFile')
                    }</label>
                    <input
                      type="file"
                      accept={formData.type === 'audio' ? 'audio/*' : formData.type === 'video' ? 'video/*' : 'image/*'}
                      onChange={handleFileChange}
                      className="form-file-input"
                    />
                    {fileName && (
                      <div className="file-name-display">
                        {fileName}
                      </div>
                    )}
                  </div>
                )}
                <div className="form-group">
                  <label>{t('contribute.form.description')}</label>
                  <textarea
                    required
                    rows="4"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder={t('contribute.form.descriptionPh')}
                  />
                </div>
                <button type="submit" className="form-submit">
                  {t('contribute.form.submit')}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Thank You Card */}
        {submitted && (
          <div className="thankyou-card">
            <div className="thankyou-icon-badge">
              <HeartHandshake size={30} strokeWidth={2} />
            </div>
            <h3>{t('contribute.thanks.title')}</h3>
            <p>{t('contribute.thanks.text')}</p>
            <button onClick={() => setSubmitted(false)} className="thankyou-btn">
              {t('contribute.thanks.close')}
            </button>
          </div>
        )}

        {message && <div className="contribute-toast">{message}</div>}

      </div>
    </Layout>
  );
}
