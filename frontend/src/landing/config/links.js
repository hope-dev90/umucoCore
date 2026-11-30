// Everything outside the landing page (login, signup, dashboard, collections…)
// lives in the main UmucoCore app. Point VITE_APP_URL at it (see .env.example).
const APP_URL = (import.meta.env.VITE_APP_URL || '').replace(/\/$/, '');

const appLink = (path) => `${APP_URL}${path}`;

export const LINKS = {
  login: appLink('/login'),
  signup: appLink('/signup'),
  dashboard: appLink('/dashboard'),
  collections: appLink('/collections'),
  explore: appLink('/explore'),
  listen: appLink('/listen'),
  contribute: appLink('/contribute'),
  events: appLink('/intl-days'),
  privacy: appLink('/privacy'),
  terms: appLink('/terms'),
  help: appLink('/help'),
};

/** Signup link that tells the app which story to reopen after registration. */
export const signupForStory = (storyId) => `${LINKS.signup}?story=${encodeURIComponent(storyId)}`;
