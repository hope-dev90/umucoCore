import { useCallback, useEffect, useState } from 'react';
import { apiJson, apiFetch } from '../../config/api';

/**
 * Scenes (with the user's access and challenge progress), destinations and
 * saved destinations for the Tourism dashboard pages.
 */
export function useTourismData() {
  const [scenes, setScenes] = useState(null);
  const [destinations, setDestinations] = useState(null);
  const [saved, setSaved] = useState([]);
  const [error, setError] = useState('');
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let alive = true;
    setError('');
    Promise.all([
      apiJson('/api/tourism/scenes'),
      apiJson('/api/tourism/destinations'),
      apiJson('/api/saved').catch(() => ({ items: [] })),
    ]).then(([s, d, sv]) => {
      if (!alive) return;
      setScenes(s.scenes || []);
      setDestinations(d.destinations || []);
      setSaved((sv.items || []).filter((i) => i.item_type === 'destination'));
    }).catch((e) => alive && setError(e.message || 'error'));
    return () => { alive = false; };
  }, [tick]);

  const isSaved = useCallback((d) => saved.some((s) => String(s.item_id) === String(d.id)), [saved]);

  const toggleSave = useCallback(async (d) => {
    try {
      if (isSaved(d)) {
        await apiFetch(`/api/saved/${d.id}?type=destination`, { method: 'DELETE' });
        setSaved((s) => s.filter((x) => String(x.item_id) !== String(d.id)));
      } else {
        const item = await apiJson('/api/saved', {
          method: 'POST',
          body: JSON.stringify({ itemType: 'destination', itemId: d.id, itemTitle: d.name, itemSubtitle: d.region, itemImage: d.image_url, itemMeta: { slug: d.slug, experience: 'tourism' } }),
        });
        setSaved((s) => [...s, item]);
      }
    } catch { /* keep the current state */ }
  }, [isSaved]);

  return {
    scenes, destinations, saved, error,
    loading: scenes === null || destinations === null,
    isSaved, toggleSave,
    reload: () => setTick((n) => n + 1),
  };
}

export const CATEGORIES = ['historical', 'heritage', 'nature'];
