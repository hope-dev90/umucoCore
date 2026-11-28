// Frontend-only newsletter signup. There is no backend in this project yet,
// so this just validates the address. When the API is ready, replace the body
// with a POST (the old app used `${API}/api/contributions/subscribe`).
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isValidEmail = (email) => EMAIL_RE.test(email.trim());

export async function subscribeToNewsletter(email) {
  if (!isValidEmail(email)) throw new Error('invalid_email');
  return { ok: true };
}
