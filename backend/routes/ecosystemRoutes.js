import { Router } from "express";
import { authMiddleware, adminOnly } from "../middleware/authMiddleWare.js";
import { requireAccess } from "../middleware/access.js";
import { apiLimiter } from "../middleware/rateLimiter.js";
import rateLimit from "express-rate-limit";
import {
  getMyAccess, updateOnboarding, listPlans,
  listDestinations, listScenes, getScene, getSceneAsset,
  listChallenges, submitChallenge,
  adminListPlans, adminUpdatePlan, adminListRules, adminSetRule,
  adminListSubscriptions, adminGrantSubscription, adminRevokeSubscription,
} from "../controller/ecosystemController.js";

// Answers are checked server-side; this stops brute-forcing quiz options.
const submitLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => `user-${req.user.id}`,
  message: { success: false, message: "Too many answers. Take a short break and try again." },
});

export const accessRouter = Router();
accessRouter.get("/me", authMiddleware, getMyAccess);
accessRouter.patch("/onboarding", authMiddleware, updateOnboarding);

export const plansRouter = Router();
plansRouter.get("/", apiLimiter, listPlans);

export const tourismRouter = Router();
tourismRouter.use(authMiddleware);
tourismRouter.get("/destinations", listDestinations);
tourismRouter.get("/scenes", listScenes);
tourismRouter.get("/scenes/:slug", requireAccess((req) => `tourism.scene.${req.params.slug}`), getScene);
tourismRouter.get("/assets/:slug/:file", requireAccess((req) => `tourism.scene.${req.params.slug}`), getSceneAsset);

export const challengesRouter = Router();
challengesRouter.use(authMiddleware);
challengesRouter.get("/", listChallenges);
challengesRouter.post("/:slug/submit", submitLimiter, submitChallenge);

export const ecosystemAdminRouter = Router();
ecosystemAdminRouter.use(authMiddleware, adminOnly);
ecosystemAdminRouter.get("/plans", adminListPlans);
ecosystemAdminRouter.put("/plans/:code", adminUpdatePlan);
ecosystemAdminRouter.get("/access-rules", adminListRules);
ecosystemAdminRouter.put("/access-rules/:key", adminSetRule);
ecosystemAdminRouter.get("/subscriptions", adminListSubscriptions);
ecosystemAdminRouter.post("/subscriptions", adminGrantSubscription);
ecosystemAdminRouter.delete("/subscriptions/:id", adminRevokeSubscription);
