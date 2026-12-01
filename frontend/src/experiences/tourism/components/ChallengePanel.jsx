import React, { useState } from 'react';
import { useLanguage } from '../../../contexts/LanguageContext';

/**
 * Lists the scene's challenges and runs one at a time. Answers are sent to
 * the server, which decides if they are correct and awards XP once.
 * `find` challenges are answered by selecting a place in the scene: the
 * parent passes the selection through `onFindAnswer` while one is active.
 */
export default function ChallengePanel({ challenges, active, onStart, onExit, onSubmit, result, busy }) {
  const { t } = useLanguage();
  const [choice, setChoice] = useState(null);
  const [pairs, setPairs] = useState([]);
  const done = challenges.filter((c) => c.completed).length;

  if (!active) {
    return (
      <div className="tch">
        <div className="tch-head">
          <h2>{t('tour.ch.title')}</h2>
          <span>{t('tour.ch.progress', { done, total: challenges.length })}</span>
        </div>
        <ul className="tch-list">
          {challenges.map((c) => (
            <li key={c.slug} className={c.completed ? 'is-done' : c.locked ? 'is-locked' : ''}>
              <div>
                <strong>{c.title}</strong>
                <small>{c.xp} XP</small>
              </div>
              {c.locked ? <span className="tch-tag">{t('tour.ch.locked')}</span>
                : c.completed ? <span className="tch-tag tch-tag--done">{t('tour.ch.done')}</span>
                  : <button type="button" onClick={() => { setChoice(null); setPairs([]); onStart(c); }}>{t('tour.ch.start')}</button>}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const c = active;
  const submitQuiz = () => choice != null && onSubmit(c, { index: choice });
  const submitMatch = () => pairs.length === c.payload.left.length && pairs.every((p) => p != null) && onSubmit(c, { pairs: pairs.map(Number) });

  return (
    <div className="tch tch--active">
      <button type="button" className="tch-back" onClick={onExit}>← {t('tour.ch.back')}</button>
      <h2>{c.title}</h2>
      <p className="tch-prompt">{c.prompt}</p>

      {c.type === 'quiz' && (
        <fieldset className="tch-options" disabled={busy || result?.correct}>
          <legend className="sr-only">{c.prompt}</legend>
          {c.payload.options.map((opt, i) => (
            <label key={opt} className={choice === i ? 'is-on' : ''}>
              <input type="radio" name={`q-${c.slug}`} checked={choice === i} onChange={() => setChoice(i)} />
              <span>{opt}</span>
            </label>
          ))}
          <button type="button" className="tch-submit" onClick={submitQuiz} disabled={choice == null || busy}>{t('tour.ch.submit')}</button>
        </fieldset>
      )}

      {c.type === 'find' && !result?.correct && <p className="tch-hint">{t('tour.ch.find')}</p>}

      {c.type === 'match' && (
        <fieldset className="tch-match" disabled={busy || result?.correct}>
          <legend className="sr-only">{c.prompt}</legend>
          {c.payload.left.map((left, i) => (
            <label key={left}>
              <span>{left}</span>
              <select value={pairs[i] ?? ''} onChange={(e) => setPairs((p) => { const n = [...p]; n[i] = e.target.value === '' ? null : e.target.value; return n; })}>
                <option value="">{t('tour.ch.choose')}</option>
                {c.payload.right.map((r, k) => <option key={r} value={k}>{r}</option>)}
              </select>
            </label>
          ))}
          <button type="button" className="tch-submit" onClick={submitMatch} disabled={busy}>{t('tour.ch.submit')}</button>
        </fieldset>
      )}

      {result && (
        <div className={`tch-result ${result.correct ? 'is-correct' : 'is-wrong'}`} role="status">
          <strong>{result.correct ? t('tour.ch.correct') : t('tour.ch.wrong')}</strong>
          {result.explanation && <p>{result.explanation}</p>}
          {result.xpAwarded > 0 && <span className="tch-xp">{t('tour.ch.xp', { xp: result.xpAwarded })}</span>}
          {result.badge && <span className="tch-badge">{result.badge.icon} {t('tour.ch.badge', { name: result.badge.name })}</span>}
        </div>
      )}
    </div>
  );
}
