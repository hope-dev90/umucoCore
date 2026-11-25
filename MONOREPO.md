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
