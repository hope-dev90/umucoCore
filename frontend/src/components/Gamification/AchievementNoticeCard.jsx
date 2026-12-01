import React from 'react';
import { motion } from 'framer-motion';
import { Award, Flame, Gem, X } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import './Gamification.css';

// How long RewardToastContainer keeps a notice on screen (the gold bar empties over it).
const SHOW_MS = 4500;

const ACCENT = {
  xp: '#8D493A',
  levelUp: '#5B2A1E',
  badge: '#A9821F',
  collectible: '#2F6B3D',
  streak: '#C4724A',
};

// What the reward was for, in plain words.
function reasonKey(reason = '') {
  if (reason === 'story_completed') return 'reward.reason.story';
  if (reason === 'quiz_completed') return 'reward.reason.quiz';
  if (reason === 'daily_login') return 'reward.reason.daily';
  if (/^Read dashboard item:/i.test(reason)) return 'reward.reason.read';
  return null;
}

function getCopy(notice, t) {
  const { type, payload = {} } = notice;
  switch (type) {
    case 'xp': {
      const key = reasonKey(payload.reason);
      const readTitle = String(payload.reason || '').replace(/^Read dashboard item:\s*/i, '');
      return {
        label: t('reward.xpLabel'),
        title: key === 'reward.reason.read' ? readTitle || t('reward.reason.story') : t(key || 'reward.reason.other'),
        subtitle: t('reward.xpSub', { amount: payload.amount }),
        seal: { big: `+${payload.amount}`, small: 'XP' },
      };
    }
    case 'levelUp':
      return {
        label: t('reward.levelLabel'),
        title: t('reward.levelTitle', { level: payload.level }),
        subtitle: t('reward.levelSub'),
        seal: { big: String(payload.level), small: t('reward.levelShort') },
      };
    case 'badge':
      return {
        label: t('reward.badgeLabel'),
        title: payload.badge?.name || t('reward.badgeTitle'),
        subtitle: t('reward.badgeSub'),
        seal: { Icon: Award },
      };
    case 'collectible':
      return {
        label: t('reward.collectibleLabel'),
        title: payload.collectible?.name || t('reward.collectibleTitle'),
        subtitle: t('reward.collectibleSub'),
        seal: { Icon: Gem },
      };
    case 'streak':
      return {
        label: t('reward.streakLabel'),
        title: t('reward.streakTitle', { n: payload.streak }),
        subtitle: t('reward.streakSub', { n: payload.streak }),
        seal: { Icon: Flame, big: String(payload.streak) },
      };
    default:
      return { label: t('reward.otherLabel'), title: t('reward.otherTitle'), subtitle: t('reward.otherSub'), seal: { Icon: Award } };
  }
}

/** Round seal with a turning imigongo zigzag ring and the reward in the middle. */
function Seal({ seal, accent }) {
  const { Icon, big, small } = seal;
  return (
    <motion.div
      className="reward-seal"
      style={{ '--accent': accent }}
      initial={{ scale: 0.4, rotate: -40, opacity: 0 }}
      animate={{ scale: 1, rotate: 0, opacity: 1, transition: { type: 'spring', stiffness: 380, damping: 16, delay: 0.08 } }}
    >
      <svg className="reward-seal-ring" viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="30" fill="var(--accent)" />
        {/* zigzag band, like imigongo relief */}
        <path
          d={Array.from({ length: 24 }, (_, i) => {
            const a = (i / 24) * Math.PI * 2;
            const r = i % 2 ? 24 : 28;
            return `${i ? 'L' : 'M'}${(32 + Math.cos(a) * r).toFixed(2)} ${(32 + Math.sin(a) * r).toFixed(2)}`;
          }).join(' ') + 'Z'}
          fill="none"
          stroke="#FDFBF7"
          strokeOpacity="0.55"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="32" cy="32" r="20" fill="#FDFBF7" />
      </svg>
      <span className="reward-seal-content">
        {Icon && <Icon size={big ? 13 : 20} strokeWidth={2.4} aria-hidden="true" />}
        {big && <strong>{big}</strong>}
        {small && <small>{small}</small>}
      </span>
      <span className="reward-seal-burst" aria-hidden="true">
        {Array.from({ length: 8 }, (_, i) => (
          <i key={i} style={{ '--a': `${i * 45}deg` }} />
        ))}
      </span>
    </motion.div>
  );
}

export function AchievementNoticeCard({ notice, onDismiss }) {
  const { t } = useLanguage();
  const accent = ACCENT[notice.type] || ACCENT.xp;
  const copy = getCopy(notice, t);

  return (
    <motion.div
      role="status"
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 24 }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
      className="reward-card"
      style={{ '--accent': accent, '--show-ms': `${SHOW_MS}ms` }}
    >
      <Seal seal={copy.seal} accent={accent} />
      <div className="reward-copy">
        <span className="reward-label">{copy.label}</span>
        <strong className="reward-title">{copy.title}</strong>
        <span className="reward-subtitle">{copy.subtitle}</span>
      </div>
      <button type="button" onClick={onDismiss} className="reward-close" aria-label={t('reward.dismiss')}>
        <X size={15} aria-hidden="true" />
      </button>
      <span className="reward-timer" aria-hidden="true" />
    </motion.div>
  );
}
