// The three 3D demonstrations. Each loader is a separate chunk, so three.js
// and scene code are only downloaded when a scene is opened.
export const SCENES = [
  {
    slug: 'kandt-house',
    image: '/images/tourism/kandt-house.jpg',
    load: () => import('./kandtHouse').then((m) => m.createKandtHouse),
  },
  {
    slug: 'heritage-village',
    image: '/images/tourism/heritage-village.jpg',
    load: () => import('./heritageVillage').then((m) => m.createHeritageVillage),
  },
  {
    slug: 'geological-explorer',
    image: '/images/tourism/geological-explorer.jpg',
    load: () => import('./geologicalExplorer').then((m) => m.createGeologicalExplorer),
  },
];

export const sceneBySlug = (slug) => SCENES.find((s) => s.slug === slug);
