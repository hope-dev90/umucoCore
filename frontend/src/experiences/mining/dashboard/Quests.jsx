import React, { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Check, RotateCcw, Amphora, Hammer, MountainSnow, Gem, Sprout, Box } from 'lucide-react';
import { useAuth } from '../shared/contexts/AuthContext';
import { useLanguage } from '../shared/contexts/LanguageContext';
import Photo from '../../../components/ecosystem/Photo';
import LogoLoader from '../../../components/LogoLoader';
import { useQuests } from '../lib/useQuests';
import { QUESTS, stoneOfTheDay, pick } from '../data/quests';
import './MiningDashboard.css';
import './Quests.css';

const ICONS = { amphora: Amphora, hammer: Hammer, mountain: MountainSnow, gem: Gem, sprout: Sprout };
// Quest icon as an SVG (no emoji).
const QuestIcon = ({ name, size = 18, className = '' }) => {
  const I = ICONS[name] || Box;
  return <I size={size} strokeWidth={1.8} className={className} aria-hidden="true" />;
};

const Dots = ({ done, total }) => (
  <span className="qx-dots" aria-hidden="true">
    {Array.from({ length: total }, (_, i) => <i key={i} className={i < done ? 'on' : ''} />)}
  </span>
);

function QuestCard({ q, index, t, language }) {
  const label = q.complete ? t('q.review') : q.done > 0 ? t('q.resume') : t('q.start');
  return (
    <Link to={`/mining/quests/${q.id}`} className={`qx-card ${q.complete ? 'is-done' : ''}`}>
      <Photo image={q.image} ratio="16 / 10" fallbackLabel={pick(q.title, language)} />
      <div className="qx-card-body">
        <span className="qx-step">{q.complete ? <Check size={13} /> : index + 1}</span>
        <h3><QuestIcon name={q.icon} className="qx-h3-icon" /> {pick(q.title, language)}</h3>
        <p>{pick(q.teaser, language)}</p>
        <div className="qx-card-foot">
          <Dots done={q.done} total={q.total} />
          <span className="sr-only">{t('q.progress', { done: q.done, total: q.total })}</span>
          <span className="qx-go">{label} <ArrowRight size={14} /></span>
        </div>
      </div>
    </Link>
  );
}

function QuestGrid({ quests, t, language }) {
  return (
    <div className="qx-grid">
      {quests.map((q, i) => <QuestCard key={q.id} q={q} index={i} t={t} language={language} />)}
    </div>
  );
}

/** Mining home: your journey, the quests, the stone of the day and the 3D explorer. */
export function MiningHome() {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const { quests, totals, loading, error, reload, gamification } = useQuests();
  const stone = useMemo(() => stoneOfTheDay(), []);
  const next = gamification.getNextLevelData?.();
  const xp = gamification.xp || 0;
  const toNext = next?.requiredXP ? Math.max(0, next.requiredXP - xp) : null;
  const pct = totals.total ? Math.round((totals.done / totals.total) * 100) : 0;
  const firstName = (user?.name || '').split(' ')[0] || 'Explorer';

  return (
    <div className="md qx">
      <section className="qx-journey">
        <div className="qx-journey-text">
          <h1>{t('q.hello', { name: firstName })}</h1>
          <p>{t('q.lede')}</p>
          {totals.next ? (
            <Link to={`/mining/quests/${totals.next.id}`} className="qx-btn">
              {t('q.continue', { title: pick(totals.next.title, language) })} <ArrowRight size={15} />
            </Link>
          ) : !loading && <p className="qx-alldone">{t('q.allDone')}</p>}
        </div>
        <div className="qx-stats" aria-label={t('q.level', { n: gamification.level || 1 })}>
          <div className="qx-ring" style={{ '--p': pct }}>
            <strong>{pct}%</strong>
            <span>{t('q.quizDone', { done: totals.done, total: totals.total })}</span>
          </div>
          <ul>
            <li><b>{t('q.level', { n: gamification.level || 1 })}</b>{toNext != null && <span>{t('q.xpToNext', { xp: toNext })}</span>}</li>
            <li><b>{xp} XP</b></li>
            <li><b>{t('q.badges', { n: totals.badges })}</b>
              <span className="qx-badges">{quests.map((q) => <i key={q.id} className={q.complete ? 'on' : ''} title={q.badge}><QuestIcon name={q.icon} size={15} /></i>)}</span>
            </li>
          </ul>
        </div>
      </section>

      <section className="md-section">
        <div className="md-section-head">
          <div><h2>{t('q.questsTitle')}</h2><p>{t('q.questsSub')}</p></div>
        </div>
        {loading ? <LogoLoader size={52} /> : error ? (
          <p className="qx-error">{t('q.loadError')} <button type="button" onClick={reload}>{t('q.retry')}</button></p>
        ) : <QuestGrid quests={quests} t={t} language={language} />}
      </section>

      <div className="qx-two">
        <Link to={stone.to.startsWith('/mining') ? stone.to : `/mining${stone.to}`} className="md-section qx-stone">
          <Photo image={stone.image} ratio="4 / 3" fit="contain" fallbackLabel={pick(stone.name, language)} />
          <div>
            <span className="md-sub">{t('q.stoneTitle')}</span>
            <h3>{pick(stone.name, language)}</h3>
            <p>{pick(stone.fact, language)}</p>
            <span className="qx-go">{t('q.stoneOpen')} <ArrowRight size={14} /></span>
          </div>
        </Link>
        <Link to="/mining/explorer" className="md-section qx-explorer">
          <span className="qx-explorer-icon" aria-hidden="true"><Box size={26} strokeWidth={1.6} /></span>
          <h3>{t('q.explorerTitle')}</h3>
          <p>{t('q.explorerBody')}</p>
          <span className="qx-go">{t('q.explorerOpen')} <ArrowRight size={14} /></span>
        </Link>
      </div>
    </div>
  );
}

/** /mining/quests: all quests. */
export function QuestsPage() {
  const { t, language } = useLanguage();
  const { quests, loading, error, reload } = useQuests();
  return (
    <div className="md qx">
      <section className="md-section">
        <div className="md-section-head"><div><h1 className="qx-h1">{t('q.questsTitle')}</h1><p>{t('q.questsSub')}</p></div></div>
        {loading ? <LogoLoader size={52} /> : error ? (
          <p className="qx-error">{t('q.loadError')} <button type="button" onClick={reload}>{t('q.retry')}</button></p>
        ) : <QuestGrid quests={quests} t={t} language={language} />}
      </section>
    </div>
  );
}

/** /mining/quests/:id: the story, then three questions. */
export function QuestPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { quests, loading, submit } = useQuests();
  const quest = quests.find((q) => q.id === id);
  const [step, setStep] = useState(0);
  const [choice, setChoice] = useState(null);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [earned, setEarned] = useState({ xp: 0, badge: null });

  // Start at the first unanswered question (or the end when all are done).
  useEffect(() => {
    if (!quest || loading) return;
    const first = quest.challenges.findIndex((c) => !c.completed);
    setStep(first === -1 ? quest.challenges.length : first);
    setChoice(null); setResult(null); setEarned({ xp: 0, badge: null });
  }, [id, loading]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!QUESTS.some((q) => q.id === id)) return <Navigate to="/mining/quests" replace />;
  if (loading || !quest) return <LogoLoader size={56} />;

  const total = quest.challenges.length;
  const current = quest.challenges[step];
  const text = current && quest.quiz[current.slug];
  const options = text ? pick(text.o, language) : current?.payload?.options || [];
  const finished = step >= total;
  const idx = QUESTS.findIndex((q) => q.id === id);
  const nextQuest = quests.slice(idx + 1).find((q) => !q.complete) || quests.find((q) => !q.complete && q.id !== id);

  const check = async () => {
    if (choice == null || busy) return;
    setBusy(true);
    try {
      const r = await submit(current.slug, choice);
      setResult(r);
      if (r.correct) setEarned((e) => ({ xp: e.xp + (r.xpAwarded || 0), badge: r.badge || e.badge }));
    } catch {
      setResult({ correct: false, error: true });
    } finally { setBusy(false); }
  };
  const advance = () => { setStep((s) => s + 1); setChoice(null); setResult(null); };

  return (
    <div className="md qx qx-quest">
      <Link to="/mining/quests" className="qx-back">← {t('q.allQuests')}</Link>
      <section className="qx-quest-head">
        <Photo image={quest.image} ratio="16 / 9" eager fallbackLabel={pick(quest.title, language)} />
        <div>
          <span className="qx-icon"><QuestIcon name={quest.icon} size={26} /></span>
          <h1>{pick(quest.title, language)}</h1>
          <Dots done={quest.done} total={total} />
        </div>
      </section>

      <div className="qx-quest-body">
        <section className="md-section qx-story">
          <span className="md-sub">{t('q.story')}</span>
          {pick(quest.story, language).map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
          {quest.links.length > 0 && (
            <div className="qx-links">
              {quest.links.map((l) => <Link key={l.to} to={`/mining${l.to}`}>{l.key} <ArrowRight size={12} /></Link>)}
            </div>
          )}
        </section>

        <section className="md-section qx-quiz" aria-live="polite">
          <span className="md-sub">{t('q.quiz')}</span>
          {!finished && current ? (
            <>
              <p className="qx-qnum">{t('q.question', { n: step + 1, total })}</p>
              <h2>{text ? pick(text.q, language) : current.prompt}</h2>
              <div className="qx-options" role="radiogroup">
                {options.map((o, i) => (
                  <button key={o} type="button" role="radio" aria-checked={choice === i}
                    className={`qx-option ${choice === i ? 'is-picked' : ''} ${result?.correct && choice === i ? 'is-right' : ''} ${result && !result.correct && choice === i ? 'is-wrong' : ''}`}
                    onClick={() => { if (!result?.correct) { setChoice(i); setResult(null); } }}>
                    {o}
                  </button>
                ))}
              </div>
              {result?.correct ? (
                <div className="qx-feedback is-right">
                  <strong>{t('q.correct')}</strong> {result.xpAwarded > 0 && <span className="qx-xp">{t('q.xp', { xp: result.xpAwarded })}</span>}
                  <p>{text ? pick(text.e, language) : result.explanation}</p>
                  <button type="button" className="qx-btn" onClick={advance}>{step + 1 < total ? t('q.next') : t('q.done')} <ArrowRight size={15} /></button>
                </div>
              ) : (
                <>
                  {result && <p className="qx-feedback is-wrong"><RotateCcw size={14} /> {t('q.tryAgain')}</p>}
                  <button type="button" className="qx-btn" onClick={check} disabled={choice == null || busy}>{t('q.check')}</button>
                </>
              )}
            </>
          ) : (
            <div className="qx-finish">
              <span className="qx-finish-icon"><QuestIcon name={quest.icon} size={40} /></span>
              <h2>{t('q.done')}</h2>
              {earned.xp > 0 && <p className="qx-xp">{t('q.xp', { xp: earned.xp })}</p>}
              {(earned.badge || quest.complete) && <p className="qx-badge-earned">{t('q.badgeEarned', { name: quest.badge })}</p>}
              <div className="qx-finish-actions">
                {nextQuest && <button type="button" className="qx-btn" onClick={() => navigate(`/mining/quests/${nextQuest.id}`)}>{t('q.nextQuest')}: {pick(nextQuest.title, language)} <ArrowRight size={15} /></button>}
                <Link to="/mining" className="qx-link">{t('q.nav.home')}</Link>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
