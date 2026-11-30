// Landing page sections, in page order. `navKey` = label shown in the navbar.
export const SECTIONS = [
  { id: 'home', navKey: 'nav.home' },
  { id: 'about', navKey: 'nav.about' },
  { id: 'community', navKey: 'nav.community' },
];

export const SECTION_IDS = SECTIONS.map((section) => section.id);

/** Full-screen video block; the navbar hides while it covers the top of the screen. */
export const SHOWCASE_ID = 'showcase';
