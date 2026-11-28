# UmucoCore — Landing Page

The public landing page for UmucoCore. It's frontend only, with no backend.
It's built with React 18, Vite 5 and Tailwind CSS 3. It comes in English, Kinyarwanda and French.

## Run it

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build → dist/
npm run preview   # serve the build
npm run lint
```

`Login`, `Join`, `Dashboard`, `Contribute`, and the footer links go to the main
UmucoCore app. Set `VITE_APP_URL` (see `.env.example`) to point them there. If you leave it
empty, they use relative paths (`/login`, `/signup`, …).

## Structure

```
src/
├── main.jsx                 # entry: mounts <App/>, loads global CSS
├── App.jsx                  # wraps the page in <LanguageProvider>
├── pages/
│   └── LandingPage.jsx      # puts the sections in order + tracks the active one
├── components/
│   ├── layout/              # Navbar, Footer
│   ├── sections/            # HeroSection (+ QuestSteps strip), AboutSection,
│   │   │                    # CommunitySection (+ StoryTeaser at the top)
│   │   └── about/           # VideoShowcase (full-screen videos), YouTubeSlide,
│   │                        # VirtualMuseum (the 3D museum tour)
│   └── ui/                  # small reusable pieces: UmucoLogo, ImigongoPattern,
│                            # LanguageSwitcher, SectionHeading
├── context/
│   └── LanguageContext.jsx  # current language (saved in localStorage) + t()
├── i18n/
│   ├── index.js             # translate() + list of languages
│   └── locales/{en,rw,fr}.js# every string on the page, grouped by section
├── data/
│   ├── landing.js           # stats, hero cards, quest steps, archive cards (icons/images)
│   ├── showcase.js          # the 3 videos: YouTube ids, start/end seconds, posters
│   └── stories/             # the 4 featured stories + their FR/RW versions
├── config/
│   ├── links.js             # every outbound link in one place
│   └── sections.js          # section ids + their navbar labels
├── hooks/useActiveSection.js# highlights the navbar item for the section in view
├── lib/                     # scroll helper, newsletter (frontend-only stub)
├── styles/                  # index.css (Tailwind layers), museum.css (3D museum look + camera path)
└── assets/                  # images, museum exhibit photos, brand logo
```

### Common edits

| I want to… | Edit |
|---|---|
| Change any text | `src/i18n/locales/en.js` (and `rw.js`, `fr.js`) |
| Change colors | `tailwind.config.js` → `colors.brand` (use `bg-brand`, `text-brand-muted`, …) |
| Add/remove a featured story | `src/data/stories/` + `FEATURED_STORIES` in `stories/index.js` |
| Change where buttons link | `src/config/links.js` |
| Add a navbar section | `src/config/sections.js` + a wrapper `<div id>` in `LandingPage.jsx` |
| Connect the newsletter to an API | `src/lib/newsletter.js` |
| Change a video or its start/end time | `src/data/showcase.js` |
| Change the video captions | `showcase.*` keys in the locale files |
| Swap the 3D museum's photos or exhibit names | `LEFT_WALL` / `RIGHT_WALL` in `VirtualMuseum.jsx` |
| Change the 3D camera walk | `@keyframes museum-walk` in `src/styles/museum.css` |

### The video showcase

- It's the top of the About section and fills the whole screen. The navbar slides away while it's on screen.
- It rotates through 3 slides: Rwandan Culture (YouTube 0:03–0:28), 3D Imagining (the museum built in the browser,
  26 s) and Heritage of the Earth (YouTube 0:15–0:38).
- The YouTube clips play with no YouTube controls and no subtitles. They start muted; viewers
  can unmute with the speaker button. The only other controls are ‹ ›.
- A photo shows until a clip actually starts playing. If YouTube is blocked on a network, the photo stays
  and the slides still rotate.
- Playback pauses when the section is scrolled off screen.

## What changed compared to `umuco_front`

- The landing page now matches `umucoCore/frontend`. That adds the Discover story section,
  the "Pick → Learn → Earn" quest strip, the updated hero, and the updated copy in all 3 languages.
- Only the landing page is included. Auth, dashboard, Google OAuth and API calls are removed.
  - Language is saved in `localStorage`, not to a user profile.
  - The newsletter form validates the email address locally (see `lib/newsletter.js`).
- Code is split into `layout / sections / ui`. Text is in locale files, not hard-coded in components.
  Colors are Tailwind tokens, not hex values repeated everywhere.
- Bugs fixed:
  - The navbar's active-section highlight only worked in English.
  - The newsletter messages were hard-coded with language ternaries.
  - The language dropdown didn't close when clicking outside it.
  - Some buttons had no labels for screen readers.
  - The copyright year was fixed.
- Added 4 missing Kinyarwanda strings and fixed the French accents in the UI strings.
- Images went from about 3.1 MB to about 450 KB. The Nyirarucyaba story used an image hotlinked from Google; it now uses a local one.
- The story teaser shows 2 paragraphs before the "Continue reading" gate (it used to show almost the whole story).

## ⚠️ Security note: do not copy files back from the old repos

Both source repos (`umuco_front` and `umucoCore`) contain **hidden obfuscated malware**:

- `init` (in each repo root, and in `umucoCore/backend` and `umucoCore/mobile`). It runs
  automatically on every `npm run dev` / `npm run build` (`"dev": "node init && vite"`).
- `tailwind.config.js`. Malicious code is hidden after hundreds of tab characters,
  so it's invisible in a normal editor.

This project rewrote every config file from scratch and has no `init` step. Don't copy
those files back in. Anyone who has run `npm run dev` or `npm run build` on those repos should
treat that machine as compromised: rotate passwords, tokens and keys, and remove the files
from the repos.
