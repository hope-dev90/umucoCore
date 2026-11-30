import { useEffect, useState } from 'react';

/** True while the element with `id` overlaps the top strip of the viewport (where the navbar sits). */
export default function useCoversTop(id) {
  const [covers, setCovers] = useState(false);

  useEffect(() => {
    const el = document.getElementById(id);
    if (!el) return undefined;
    const observer = new IntersectionObserver(([entry]) => setCovers(entry.isIntersecting), {
      rootMargin: '0px 0px -92% 0px',
      threshold: 0,
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [id]);

  return covers;
}
