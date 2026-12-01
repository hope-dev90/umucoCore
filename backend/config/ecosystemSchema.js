// Tables for the unified ecosystem: plans and access control, tourism
// content and educational challenges. Additive and idempotent, like the
// other ensure*Schema functions: safe to run on every boot.
import { PLANS, ACCESS_RULES, DESTINATIONS, SCENE_CONTENT, CHALLENGES, SCENE_BADGES } from "../data/ecosystemSeed.js";
import { DATA_MIGRATIONS } from "../data/dataMigrations.js";

export const ensureEcosystemSchema = async (client) => {
  await client.query(`
    ALTER TABLE users ADD COLUMN IF NOT EXISTS onboarded_at TIMESTAMPTZ;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS last_experience VARCHAR(20);

    CREATE TABLE IF NOT EXISTS plans (
      id SERIAL PRIMARY KEY,
      code VARCHAR(40) UNIQUE NOT NULL,
      name VARCHAR(120) NOT NULL,
      description TEXT,
      price_amount NUMERIC(12,2),
      currency VARCHAR(3) DEFAULT 'RWF',
      billing_interval VARCHAR(20),
      duration_days INTEGER,
      features JSONB DEFAULT '[]'::jsonb,
      renewal_terms TEXT,
      cancellation_terms TEXT,
      payment_note TEXT,
      is_published BOOLEAN DEFAULT true,
      sort_order INTEGER DEFAULT 0,
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS user_subscriptions (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      plan_code VARCHAR(40) NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active','cancelled','expired')),
      starts_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      ends_at TIMESTAMPTZ,
      source VARCHAR(30) NOT NULL DEFAULT 'manual_admin',
      granted_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      note TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_user_subscriptions_user ON user_subscriptions(user_id, status);

    CREATE TABLE IF NOT EXISTS access_rules (
      resource_key VARCHAR(160) PRIMARY KEY,
      required_tier VARCHAR(20) NOT NULL DEFAULT 'premium' CHECK (required_tier IN ('free','premium','staff')),
      label VARCHAR(200),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS tourism_destinations (
      id SERIAL PRIMARY KEY,
      slug VARCHAR(120) UNIQUE NOT NULL,
      name VARCHAR(200) NOT NULL,
      category VARCHAR(30) NOT NULL DEFAULT 'heritage' CHECK (category IN ('heritage','historical','nature')),
      region VARCHAR(120),
      summary TEXT,
      body TEXT,
      image_url TEXT,
      image_credit TEXT,
      scene_slug VARCHAR(80),
      sort_order INTEGER DEFAULT 0,
      sources JSONB DEFAULT '[]'::jsonb,
      verification_status VARCHAR(20) NOT NULL DEFAULT 'under_review',
      is_published BOOLEAN DEFAULT true,
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS tourism_scene_content (
      id SERIAL PRIMARY KEY,
      scene_slug VARCHAR(80) NOT NULL,
      hotspot_key VARCHAR(120) NOT NULL,
      title VARCHAR(200) NOT NULL,
      body TEXT,
      kind VARCHAR(30) DEFAULT 'feature',
      is_illustrative BOOLEAN DEFAULT true,
      tier VARCHAR(20) NOT NULL DEFAULT 'free',
      sort_order INTEGER DEFAULT 0,
      sources JSONB DEFAULT '[]'::jsonb,
      verification_status VARCHAR(20) NOT NULL DEFAULT 'under_review',
      updated_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE (scene_slug, hotspot_key)
    );

    CREATE TABLE IF NOT EXISTS challenges (
      id SERIAL PRIMARY KEY,
      slug VARCHAR(120) UNIQUE NOT NULL,
      experience VARCHAR(20) NOT NULL,
      scene VARCHAR(80),
      type VARCHAR(20) NOT NULL CHECK (type IN ('quiz','find','match')),
      tier VARCHAR(20) NOT NULL DEFAULT 'free',
      title VARCHAR(200) NOT NULL,
      prompt TEXT NOT NULL,
      payload JSONB DEFAULT '{}'::jsonb,
      answer JSONB NOT NULL,
      explanation TEXT,
      xp INTEGER DEFAULT 10,
      sort_order INTEGER DEFAULT 0,
      verification_status VARCHAR(20) NOT NULL DEFAULT 'under_review',
      is_published BOOLEAN DEFAULT true,
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS user_challenge_progress (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      challenge_id INTEGER NOT NULL REFERENCES challenges(id) ON DELETE CASCADE,
      attempts INTEGER NOT NULL DEFAULT 0,
      completed_at TIMESTAMPTZ,
      PRIMARY KEY (user_id, challenge_id)
    );
  `);

  for (const p of PLANS) {
    await client.query(
      `INSERT INTO plans (code, name, description, price_amount, currency, billing_interval, duration_days, features,
         renewal_terms, cancellation_terms, payment_note, is_published, sort_order)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9,$10,$11,$12,$13) ON CONFLICT (code) DO NOTHING`,
      [p.code, p.name, p.description, p.price_amount, p.currency, p.billing_interval, p.duration_days,
        JSON.stringify(p.features), p.renewal_terms, p.cancellation_terms, p.payment_note, p.is_published, p.sort_order],
    );
  }
  for (const r of ACCESS_RULES) {
    await client.query(
      `INSERT INTO access_rules (resource_key, required_tier, label) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING`,
      [r.resource_key, r.required_tier, r.label],
    );
  }
  for (const d of DESTINATIONS) {
    await client.query(
      `INSERT INTO tourism_destinations (slug, name, category, region, summary, body, image_url, scene_slug, sort_order, sources)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb) ON CONFLICT (slug) DO NOTHING`,
      [d.slug, d.name, d.category, d.region, d.summary, d.body, d.image_url, d.scene_slug, d.sort_order, JSON.stringify(d.sources || [])],
    );
  }
  for (const c of SCENE_CONTENT) {
    await client.query(
      `INSERT INTO tourism_scene_content (scene_slug, hotspot_key, title, body, kind, is_illustrative, sort_order)
       VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT (scene_slug, hotspot_key) DO NOTHING`,
      [c.scene_slug, c.hotspot_key, c.title, c.body, c.kind, c.is_illustrative, c.sort_order],
    );
  }
  for (const c of CHALLENGES) {
    await client.query(
      `INSERT INTO challenges (slug, experience, scene, type, tier, title, prompt, payload, answer, explanation, xp, sort_order)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9::jsonb,$10,$11,$12) ON CONFLICT (slug) DO NOTHING`,
      [c.slug, c.experience, c.scene, c.type, c.tier, c.title, c.prompt, JSON.stringify(c.payload || {}),
        JSON.stringify(c.answer), c.explanation, c.xp, c.sort_order],
    );
  }
  for (const b of SCENE_BADGES) {
    await client.query(
      `INSERT INTO badges (name, description, icon, rarity, xp_reward, trigger_type)
       SELECT $1::varchar, $2, $3, 'rare', $4, 'scene_complete'
       WHERE NOT EXISTS (SELECT 1 FROM badges WHERE name = $1::varchar)`,
      [b.name, b.description, b.icon, b.xp_reward],
    );
  }

  // One-time content updates (see data/dataMigrations.js): each runs once per
  // database, only touches rows that still hold the old seed value, never deletes.
  await client.query(`CREATE TABLE IF NOT EXISTS app_meta (key VARCHAR(120) PRIMARY KEY, value TEXT, updated_at TIMESTAMPTZ DEFAULT NOW())`);
  for (const m of DATA_MIGRATIONS) {
    const done = await client.query(`SELECT 1 FROM app_meta WHERE key = $1`, [`migration:${m.key}`]);
    if (done.rows.length) continue;
    await m.run(client);
    await client.query(`INSERT INTO app_meta (key, value) VALUES ($1, 'done') ON CONFLICT (key) DO NOTHING`, [`migration:${m.key}`]);
    console.log(`✓ Data migration applied: ${m.key}`);
  }
};
