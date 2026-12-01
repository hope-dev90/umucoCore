import { useCallback, useEffect, useMemo, useState } from 'react';
import { apiJson } from '../../../config/api';
import { useGamificationContext } from '../../../contexts/GamificationContext';
import { QUESTS } from '../data/quests';

// Loads the mining quest quizzes (server challenges with scene "quest-<id>"),
// groups them per quest and submits answers. The server checks the answer and
// awards XP and the quest badge; afterwards we refresh the player's XP/level.
export function useQuests() {
  const [challenges, setChallenges] = useState(null);
  const [error, setError] = useState(false);
  const gamification = useGamificationContext();

  const load = useCallback(() => {
    setError(false);
    apiJson('/api/challenges')
      .then((d) => setChallenges((d.challenges || []).filter((c) => c.experience === 'mining' && c.scene?.startsWith('quest-'))))
      .catch(() => { setChallenges([]); setError(true); });
  }, []);
  useEffect(load, [load]);

  const quests = useMemo(() => QUESTS.map((q) => {
    const list = (challenges || []).filter((c) => c.scene === `quest-${q.id}`);
    const done = list.filter((c) => c.completed).length;
    return { ...q, challenges: list, done, total: list.length || 3, complete: list.length > 0 && done === list.length };
  }), [challenges]);

  const submit = useCallback(async (slug, index) => {
    const r = await apiJson(`/api/challenges/${slug}/submit`, { method: 'POST', body: JSON.stringify({ answer: { index } }) });
    if (r.correct) {
      setChallenges((list) => list.map((c) => (c.slug === slug ? { ...c, completed: true } : c)));
      if (r.xpAwarded > 0 || r.badge) gamification.refresh?.();
    }
    return r;
  }, [gamification]);

  const totals = useMemo(() => ({
    done: quests.reduce((n, q) => n + q.done, 0),
    total: quests.reduce((n, q) => n + q.total, 0),
    badges: quests.filter((q) => q.complete).length,
    next: quests.find((q) => !q.complete) || null,
  }), [quests]);

  return { quests, totals, loading: challenges === null, error, reload: load, submit, gamification };
}
