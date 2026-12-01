import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useGamificationContext } from '../../contexts/GamificationContext';
import { Celebration, DoneMark } from './Celebration';

/**
 * ReadingCompletePopup
 * Shown when the user clicks "Finish Reading": confetti, a check mark that
 * draws itself, the XP counting up and the level bar filling.
 *
 * Props:
 *  - sessionXP      : number  — XP earned this session
 *  - xp             : number  — user's total XP after award
 *  - level          : number  — user's current level
 *  - requiredXP     : number  — XP needed for the next level (fallback only)
 *  - leaderboard    : array   — leaderboard entries [{ userId, name, xp, rank }]
 *  - currentUserId  : string  — logged-in user id
 *  - storyTitle     : string
 *  - onDismiss      : () => void
 */
export function ReadingCompletePopup({
  sessionXP = 50,
  xp = 0,
  level = 1,
  requiredXP,
  leaderboard = [],
  currentUserId,
  storyTitle = 'this story',
  onDismiss,
}) {
  const { t } = useLanguage();
  const { levels = [] } = useGamificationContext() || {};
  const [displayXP, setDisplayXP] = useState(0);

  // XP counts up after the card lands.
  useEffect(() => {
    if (sessionXP <= 0) return undefined;
    let current = 0;
    const step = Math.max(1, Math.ceil(sessionXP / 30));
    let interval;
    const start = setTimeout(() => {
      interval = setInterval(() => {
        current = Math.min(current + step, sessionXP);
        setDisplayXP(current);
        if (current >= sessionXP) clearInterval(interval);
      }, 28);
    }, 450);
    return () => { clearTimeout(start); clearInterval(interval); };
  }, [sessionXP]);

  // Progress inside the current level, from the real level table:
  // e.g. if level 3 starts at 1,500 XP and level 4 at 3,000, then 2,295 XP is 53% of the way.
  const progress = useMemo(() => {
    const table = [...levels]
      .map((l) => ({ level: l.level, at: Number(l.requiredXP ?? l.required_xp ?? 0) }))
      .sort((a, b) => a.at - b.at);
    const reached = table.filter((l) => xp >= l.at);
    const current = reached[reached.length - 1];
    const next = table.find((l) => l.at > xp);
    if (current && next) {
      return { level: current.level, pct: ((xp - current.at) / (next.at - current.at)) * 100, toGo: next.at - xp };
    }
    if (current && !next) return { level: current.level, top: true, pct: 100 };
    // Level table not loaded: compare with the next threshold only if it is ahead of us.
    if (requiredXP && requiredXP > xp) return { level, pct: (xp / requiredXP) * 100, toGo: requiredXP - xp };
    return { level, pct: 100, top: true };
  }, [levels, xp, level, requiredXP]);

  const foundIndex = leaderboard.findIndex((e) => String(e.userId) === String(currentUserId));
  const rank = leaderboard[foundIndex]?.rank ?? (foundIndex >= 0 ? foundIndex + 1 : null);
  // t() echoes the key when a string is missing; fall back to English then.
  const tf = (key, fallback) => { const v = t(key); return !v || v === key ? fallback : v; };

  const card = { background: '#fff', borderRadius: 14, border: '1px solid #EADBC8' };
  const rise = (delay) => ({ initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0, transition: { delay, duration: 0.35 } } });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        position: 'fixed', inset: 0, zIndex: 600,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(44,26,20,0.72)', padding: '1rem',
      }}
      onClick={onDismiss}
    >
      <Celebration />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="reading-complete-title"
        initial={{ scale: 0.9, opacity: 0, y: 30 }}
        animate={{ scale: 1, opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }}
        exit={{ scale: 0.94, opacity: 0, transition: { duration: 0.18 } }}
        onClick={(e) => e.stopPropagation()}
        style={{
          position: 'relative', zIndex: 3,
          background: '#FDFBF7', borderRadius: 22, padding: '1.75rem 1.5rem 1.5rem',
          maxWidth: 400, width: '100%', textAlign: 'center',
          boxShadow: '0 28px 70px rgba(44,26,20,0.35)',
        }}
      >
        <DoneMark size={64} />

        <h2 id="reading-complete-title" style={{ margin: '0.9rem 0 0.3rem', fontSize: '1.35rem', fontWeight: 800, color: '#2C1A14' }}>
          {tf('gamification.adventureComplete', 'Story complete')}
        </h2>
        <p style={{ margin: '0 auto 1.25rem', fontSize: '0.85rem', color: '#6F5B55', maxWidth: 300, lineHeight: 1.5 }}>
          {tf('gamification.finishedReading', 'You finished reading')} <strong style={{ color: '#2C1A14' }}>{storyTitle}</strong>
        </p>

        {/* XP earned */}
        <motion.div {...rise(0.25)} style={{ background: '#8D493A', borderRadius: 16, padding: '1rem', marginBottom: '0.75rem', color: '#FDFBF7' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 600, opacity: 0.8 }}>{tf('gamification.xpEarnedThisSession', 'XP earned')}</div>
          <motion.div
            key={displayXP === sessionXP ? 'done' : 'counting'}
            animate={displayXP === sessionXP ? { scale: [1, 1.12, 1], transition: { duration: 0.35 } } : {}}
            style={{ fontSize: '2.6rem', fontWeight: 900, lineHeight: 1.1, color: '#FFF3DC' }}
          >
            +{displayXP}
          </motion.div>
        </motion.div>

        {/* Level progress */}
        <motion.div {...rise(0.35)} style={{ ...card, padding: '0.85rem 1rem', marginBottom: '0.75rem', textAlign: 'left' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8, fontSize: '0.78rem', color: '#6F5B55', marginBottom: '0.5rem' }}>
            <span style={{ fontWeight: 700, color: '#2C1A14' }}>{tf('gamification.level', 'Level')} {progress.level}</span>
            <span>
              {progress.top
                ? tf('gamification.topLevel', 'Top level reached')
                : `${progress.toGo.toLocaleString()} XP ${tf('gamification.toNextLevel', 'to the next level')}`}
            </span>
          </div>
          <div style={{ height: 8, background: '#F1E7DA', borderRadius: 999, overflow: 'hidden' }}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.max(3, Math.min(100, progress.pct))}%`, transition: { duration: 1.1, ease: [0.4, 0, 0.2, 1], delay: 0.55 } }}
              style={{ height: '100%', background: '#C88542', borderRadius: 999 }}
            />
          </div>
          <div style={{ marginTop: 6, fontSize: '0.72rem', color: '#8C847E' }}>{xp.toLocaleString()} XP</div>
        </motion.div>

        {/* Leaderboard rank */}
        {rank && (
          <motion.div {...rise(0.45)} style={{ ...card, padding: '0.75rem 1rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left' }}>
            <span style={{
              width: 40, height: 40, borderRadius: '50%', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: rank <= 3 ? '#C88542' : '#F6E3DB', color: rank <= 3 ? '#fff' : '#8D493A', fontWeight: 800, fontSize: '0.9rem',
            }}>
              {rank <= 3 ? <Trophy size={18} aria-hidden="true" /> : `#${rank}`}
            </span>
            <div>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#2C1A14' }}>{tf('gamification.onLeaderboard', 'You are on the leaderboard')}</div>
              <div style={{ fontSize: '0.74rem', color: '#6F5B55' }}>{tf('gamification.rank', 'Rank')} {rank} {tf('gamification.amongExplorers', 'among explorers')}</div>
            </div>
          </motion.div>
        )}

        <motion.p {...rise(0.55)} style={{ fontSize: '0.8rem', color: '#6F5B55', margin: '0.25rem 0 1.1rem' }}>
          {tf('gamification.keepExploring', 'Every story you read adds to your level.')}
        </motion.p>

        <motion.button
          {...rise(0.6)}
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
          onClick={onDismiss}
          autoFocus
          style={{
            width: '100%', background: '#8D493A', color: '#fff',
            border: 'none', borderRadius: 14, padding: '0.85rem',
            fontWeight: 700, fontSize: '0.95rem', cursor: 'pointer',
          }}
        >
          {tf('gamification.continueAdventure', 'Keep exploring')}
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
