// Long-form Explore articles live one per file in data/articles/<story id>.js
// ({ en, fr, rw }), so they are only downloaded when someone opens that story.
const modules = import.meta.glob('../data/articles/*.js');

export const hasArticle = (id) => Boolean(id && modules[`../data/articles/${id}.js`]);

export async function loadArticle(id) {
  const load = id && modules[`../data/articles/${id}.js`];
  if (!load) return null;
  const mod = await load();
  return mod.default || null;
}

// Average adult reading speed; used for the "min read" label.
export const readingMinutes = (text = '') =>
  Math.max(1, Math.round(String(text).trim().split(/\s+/).filter(Boolean).length / 200));
