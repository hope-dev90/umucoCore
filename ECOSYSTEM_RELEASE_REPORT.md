# UmucoCore Unified Ecosystem — Release Report

Date: 2026-11-27 · Branch: `feature/unified-ecosystem` (from `final/umucocore`) · Status: **ready for review, not deployed**

Nothing has been pushed, merged into `main` or deployed. `final/umucocore` is unchanged.

## 1. What was built

One app, one domain (`umucocore.rw`), one account for Education, Mining and Tourism. Everything from the customized dashboard is kept: the Explore 3D tour, SVG Rwanda map, "Sakwe sakwe!" riddles with the imigongo cube, French and Kinyarwanda translations, the Library, branded emails, long-form Explore articles and the security hardening in `SECURITY_AUDIT_REPORT.md`.

| Route | What |
|---|---|
| `/explore` | Ecosystem overview after login: welcome, first-visit guide, three experience cards, progress (saved items, challenges, level, plan) |
| `/education/*` | The UmucoCore platform. Old URLs (`/dashboard`, `/listen`, `/testimony/:id`, …) redirect |
| `/mining/*` | Mining dashboard, catalogue, SVG map, learning pages, editor tools — same account, Saved list and language |
| `/tourism` | Skippable intro (respects reduced motion), destinations, saved places, progress |
| `/tourism/kandt-house` | 3D Kandt House: walk/orbit, doors, roof cut-away, rooms, challenges |
| `/tourism/heritage-village` | 3D Cultural Heritage Village (illustrative, labelled): inzu, urugo, ikigega, gathering area, agaseke, ingoma, inanga, imigongo, igisoro; guided "Next stop" |
| `/tourism/geological-explorer` | 3D schematic cross-section: soil, metasediments, granite, pegmatite veins, Virunga basalt, processing line; specimens from the Mining catalogue with links to their pages |
| `/pricing` | Free vs Premium from the database (prices empty = "Price to be announced") |
| `/admin/pricing` | Admin: prices and terms, which content needs Premium, grant/revoke Premium |

Navigation: an Overview · Education · Mining · Tourism switcher in every top bar, and a bottom tab bar on phones.

Every 3D scene has Low/Medium/High quality, a "use lower quality" prompt when it runs slowly, and a 2D version with the same content and challenges (used automatically when WebGL is missing).

The Explore 3D tour now uses the compressed model (4.9 MB, 1.9 MB on phones) instead of 13 MB.

**Free plan (configurable):** Kandt House and the Heritage Village. **Premium:** Geological & Mining Explorer and advanced challenges.

## 2. Tests performed

| Check | Result |
|---|---|
| Backend `npm test` (existing security suite + new ecosystem suite) on a fresh PostgreSQL database | **54 / 54 pass** |
| Frontend `vitest` | **18 / 18 pass** |
| Production build (`vite build`) | Passes |
| Browser, signed in as free / premium / admin | Overview, Education pages, Explore 3D tour, Mining pages, Tourism intro/dashboard, all three scenes, a "find" challenge and a quiz, Saved across experiences, admin pricing (set and clear a price) |
| Phone width (375 px) | No horizontal overflow on overview, Education, Explore, Mining, map, Tourism, pricing, Saved |

## 3. Security audit of the new code

The existing code was audited in `SECURITY_AUDIT_REPORT.md` (4 Critical and 9 High issues, all fixed). This addendum covers what this branch adds.

| Area | Result |
|---|---|
| Premium enforced by the server | `requireAccess()` on every scene and asset; unknown resource keys default to Premium. Tested: free users get 403 for premium scenes, premium assets and premium challenges |
| Subscriptions | Premium comes only from an active, unexpired subscription. Tested: grant unlocks, revoke and expiry lock again |
| Challenge integrity | Answers never sent before submission (tested); checked on the server; XP awarded once, atomically; 60 answers per 10 minutes per user |
| Admin tools | Pricing, rules and subscriptions are admin-only (tested); inputs validated (negative price, bad key, bad tier refused) |
| BOLA | Saved items are scoped to the owner; removing someone else's item returns 404 (tested) |
| Path traversal | Asset filenames allow-listed; `..`, encoded `..` and unknown scenes return 404 (probed) |
| Forged tokens | `alg: none` tokens rejected (probed) |
| SQL injection | All new queries parameterised; no user input in identifiers |
| XSS | No raw HTML rendering in the new code; all content goes through React |
| Content Security Policy | Added `'wasm-unsafe-eval'` to `script-src` (needed by the 3D model decoder) so the policy can be enforced later without breaking 3D |
| Dependencies | No new high/critical advisories. `react-router` moderate remains (needs v7) |

**Open risks**
- Leaked credentials listed in `SECURITY_AUDIT_REPORT.md` §11 (database password, Gmail app password, Google client secret, an old Google API key in git history) must still be **rotated by you**. Until then: not ready for production.
- Quiz challenges have 4 options, so a user can guess; XP is only given once, so this has no real benefit.
- The web CSP is still report-only (decision from the earlier audit).

## 4. Content that needs expert review before launch

All new educational content is marked `under_review` and shows a notice.
- Kandt House history texts and quiz answers — Rwanda Cultural Heritage Academy.
- Heritage Village architecture and object texts — a cultural heritage expert.
- Geological Explorer layer texts and the mining quiz — a geologist.
- Kinyarwanda strings for the overview, Tourism and pricing — a native speaker.

## 5. Database changes

Additive only, created at start-up like the rest of the schema (no drops, no renames): `plans`, `user_subscriptions`, `access_rules`, `tourism_destinations`, `tourism_scene_content`, `challenges`, `user_challenge_progress`; columns `users.onboarded_at`, `users.last_experience`. Starter data is inserted once and never overwrites admin edits. Two scene badges are added to `badges`.

## 6. Environment variables

No new required variables. Optional:

| Where | Variable | Purpose |
|---|---|---|
| Render (API) | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_ASSETS_BUCKET` | Private bucket for future premium 3D files (60-second signed links). Without them, premium files are served from `backend/private-assets/` |
| Vercel (web) | `VITE_CONTACT_EMAIL` | Shows a "Contact us" button on `/pricing` for premium requests |

All variables from `SECURITY_AUDIT_REPORT.md` §9 still apply.

## 7. Deployment steps (for when you approve)

1. Rotate the leaked credentials (§3) and update them in Render.
2. Back up the database (Supabase backups or `pg_dump`).
3. Open a pull request from `feature/unified-ecosystem` into `main` and review it.
4. Merge. Render redeploys the API (the new tables are created on start-up); Vercel rebuilds the web app.
5. Smoke test on production: sign in, `/explore`, one page in each experience, `/tourism/kandt-house`, `/pricing`, `/admin/pricing`.
6. Set real prices in `/admin/pricing` when they are approved (until then they show "Price to be announced").
7. Optional: redirect `mining.umucocore.rw` to `https://umucocore.rw/mining` in Vercel/DNS, then retire the standalone `mining/` app.

## 8. Rollback

- Web: in Vercel, promote the previous deployment.
- API: in Render, redeploy the previous commit.
- Database: no rollback needed. The new tables are unused by the old code and can stay. To remove them anyway: `DROP TABLE user_challenge_progress, challenges, tourism_scene_content, tourism_destinations, user_subscriptions, access_rules, plans;`

## 9. Known limitations

- No payment provider (by design): Premium is granted by an admin.
- Two Kandt House viewers exist (the Explore tour and the Tourism scene). They share the same model files; merging them into one component is a follow-up.
- The village and geology scenes are simple procedural models, clearly labelled as illustrative and schematic.
- Mobile layouts were checked for overflow at 375 px; a test on a real low-end phone is still recommended.
