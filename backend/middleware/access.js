// Server-side access control for free / premium / staff content.
// The frontend only uses this information to decide what to show; every
// restricted endpoint must call requireAccess() (or resolveAccess()).
import pool from "../config/db.js";

// Staff roles see everything, including premium content, without a subscription.
export const STAFF_ROLES = ["admin", "content_manager"];
const TIER_RANK = { free: 0, premium: 1, staff: 2 };

const RULE_TTL_MS = 30 * 1000;
let ruleCache = { at: 0, rules: new Map() };

export const invalidateAccessRules = () => { ruleCache = { at: 0, rules: new Map() }; };

export async function getAccessRules() {
  if (Date.now() - ruleCache.at < RULE_TTL_MS) return ruleCache.rules;
  const { rows } = await pool.query(`SELECT resource_key, required_tier FROM access_rules`);
  ruleCache = { at: Date.now(), rules: new Map(rows.map((r) => [r.resource_key, r.required_tier])) };
  return ruleCache.rules;
}

/** The active subscription row for a user, or null. Expired rows are marked as such. */
export async function getActiveSubscription(userId) {
  await pool.query(
    `UPDATE user_subscriptions SET status = 'expired', updated_at = NOW()
     WHERE user_id = $1 AND status = 'active' AND ends_at IS NOT NULL AND ends_at <= NOW()`,
    [userId],
  );
  const { rows } = await pool.query(
    `SELECT id, plan_code, status, starts_at, ends_at, source FROM user_subscriptions
     WHERE user_id = $1 AND status = 'active' AND starts_at <= NOW() AND (ends_at IS NULL OR ends_at > NOW())
     ORDER BY ends_at DESC NULLS FIRST LIMIT 1`,
    [userId],
  );
  return rows[0] || null;
}

/** 'staff' | 'premium' | 'free' for a user row (from authMiddleware). */
export async function resolveTier(user) {
  if (!user) return "free";
  if (STAFF_ROLES.includes(user.role)) return "staff";
  const sub = await getActiveSubscription(user.id);
  return sub && sub.plan_code !== "free" ? "premium" : "free";
}

export const tierAllows = (tier, requiredTier = "premium") =>
  (TIER_RANK[tier] ?? 0) >= (TIER_RANK[requiredTier] ?? TIER_RANK.premium);

/**
 * Unknown resource keys default to 'premium' (closed by default), so a
 * missing rule never accidentally opens premium content.
 */
export async function requiredTierFor(resourceKey) {
  const rules = await getAccessRules();
  return rules.get(resourceKey) || "premium";
}

export async function canAccess(user, resourceKey) {
  const [tier, required] = await Promise.all([resolveTier(user), requiredTierFor(resourceKey)]);
  return { allowed: tierAllows(tier, required), tier, required };
}

/**
 * Express middleware. `key` is a resource key string or a function of req.
 * Must run after authMiddleware.
 */
export const requireAccess = (key) => async (req, res, next) => {
  try {
    const resourceKey = typeof key === "function" ? key(req) : key;
    const { allowed, tier, required } = await canAccess(req.user, resourceKey);
    req.accessTier = tier;
    if (!allowed) {
      return res.status(403).json({
        success: false,
        code: "PREMIUM_REQUIRED",
        message: "This content needs a premium plan.",
        resource: resourceKey,
        requiredTier: required,
        tier,
      });
    }
    next();
  } catch (err) {
    console.error("Access check failed:", err);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};
