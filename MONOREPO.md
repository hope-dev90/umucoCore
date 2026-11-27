# Umuco Core Monorepo

```
umucocore/
├── backend/     # Express API → https://umucocore.onrender.com  (do not break)
│                #   shared by UmucoCore.rw AND Mining.UmucoCore.rw (/api/mining/*)
├── frontend/    # React (Vite) web app — UmucoCore.rw, SOURCE OF TRUTH for product UX
├── mining/      # React (Vite) web app — Mining.UmucoCore.rw (geology, rocks, minerals, mining)
└── mobile/      # React Native (Expo + TypeScript) rewrite of frontend
```

| App | Path | Local URL | Run |
|-----|------|-----------|-----|
| Backend | `/backend` | http://localhost:5000 | `cd backend && npm install && npm run dev` (deployed on Render) |
| Web | `/frontend` | http://localhost:5173 | `cd frontend && npm install && npm run dev` |
| Mining | `/mining` | http://localhost:5174 | `cd mining && npm install && npm run dev` |
| Mobile | `/mobile` | — | `cd mobile && npm install && npx expo start` |

Mobile screen mapping: [mobile/MAPPING.md](./mobile/MAPPING.md)

## Where to find the mining pieces

Mining.UmucoCore.rw reuses the UmucoCore backend, accounts, saved items and AI chat instead of having its own.

| What | Where |
|------|-------|
| Database tables (`mining_*`) and starter data | `backend/config/miningSchema.js`, `backend/data/miningSeed.js` |
| API (`/api/mining/...`, editor routes under `/api/mining/admin`) | `backend/routes/miningRoutes.js`, `backend/controller/miningController.js` |
| Mining AI prompts (`domain: "mining"` on `/api/ai/chat`) | `backend/controller/aiController.js` |
| Public pages (home, minerals, rocks, map, geology, mining, learn) | `mining/src/pages/` |
| Signed-in dashboard (overview, saved, 3D models, content, audit) | `mining/src/dashboard/` |
| Map (HeritageMap style) and 3D model slot | `mining/src/components/MiningMap.jsx`, `mining/src/components/ModelSlot.jsx` |
| Pieces copied from `frontend/` (auth, language, styles, logo) | `mining/src/shared/` — keep in sync with the originals |
| Translations (EN / FR / RW) | `mining/src/i18n/translations.js` |

More detail, data rules and the before-launch checklist: [mining/README.md](./mining/README.md).

## Unified ecosystem (umucocore.rw)

Education, Mining and Tourism now run in **one app** (`frontend/`), one domain, one account.

| Route | What |
|---|---|
| `/explore` | Ecosystem overview (where users land after login) |
| `/education/*` | The original UmucoCore platform (old URLs like `/listen` redirect here) |
| `/mining/*` | Mining experience — code in `frontend/src/experiences/mining/` (ported from `mining/`) |
| `/tourism`, `/tourism/:scene` | Tourism intro, dashboard and the three 3D scenes — `frontend/src/experiences/tourism/` |
| `/pricing` | Plans (prices come from the database; empty = "to be announced") |
| `/admin/pricing` | Admin: prices, access rules, manual premium grants |

Backend: `/api/access`, `/api/plans`, `/api/tourism`, `/api/challenges`, `/api/admin/ecosystem` —
`backend/controller/ecosystemController.js`, `backend/middleware/access.js`, tables in `backend/config/ecosystemSchema.js`.
Premium is enforced on the server; unknown resource keys default to premium.

3D: three.js scenes in `frontend/src/experiences/tourism/scenes/`. The Kandt House model is generated from
`3d-models/kandt-house/` (Blender scripts) and exported for the web with `node scripts/web-export.js`
into `frontend/public/models/kandt-house/`.

Tests: `cd backend && TEST_DATABASE_URL=postgres://… npm test` (uses a throwaway database; skipped without it).

Release notes: `ECOSYSTEM_RELEASE_REPORT.md`. `mining/` (the standalone app) is kept until the integrated version is live, then can be retired.
