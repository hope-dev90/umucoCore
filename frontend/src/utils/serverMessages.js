// The API answers in English. Known messages are shown in the user's language;
// anything unknown is shown as the server sent it.
const KEYS = {
  'No account found with that email address': 'server.noAccount',
  'No account found with this email': 'server.noAccount',
  'Wrong password. Try again or reset it.': 'server.wrongPassword',
  'This account signs in with Google. Use Continue with Google, or reset your password to add one.': 'server.googleOnly',
  'Please confirm your email first. We sent you a 6-digit code.': 'server.confirmFirst',
  'Email and password are required': 'server.emailPasswordRequired',
  'Name, email, and password are required': 'server.allRequired',
  'All fields are required': 'server.allRequired',
  'Email is required': 'server.emailRequired',
  'Enter a valid email address': 'server.invalidEmail',
  'Name must be at least 4 characters': 'server.nameTooShort',
  'Password must be at least 8 characters': 'server.passwordTooShort',
  'An account with this email already exists. Sign in or reset your password.': 'server.accountExists',
  'That code is not right. Check the email and try again.': 'server.codeWrong',
  'This code has expired. Request a new one.': 'server.codeExpired',
  'Too many wrong codes. Request a new one.': 'server.codeTooMany',
  'Email already verified': 'server.alreadyVerified',
  'We could not send the email right now. Please try again in a minute.': 'server.emailFailed',
  'Too many login attempts. Please try again after 15 minutes.': 'server.tooManyLogins',
  'Too many OTP requests. Please try again after 15 minutes.': 'server.tooManyCodes',
  'Too many registration attempts. Please try again after an hour.': 'server.tooManySignups',
  'Too many requests. Please try again later.': 'server.tooManyRequests',
  'Invalid Google credentials': 'server.googleInvalid',
  'Google login failed': 'server.googleFailed',
  'Google token expired': 'server.googleFailed',
  'Could not reach Google. Please try again.': 'server.googleUnreachable',
  'Google account email not verified': 'server.googleUnverified',
  'Internal server error': 'server.internal',
};

/** Translate a known API message; returns the original text otherwise. */
export function serverMessage(message, t) {
  const key = KEYS[String(message || '').trim()];
  if (!key || !t) return message;
  const out = t(key);
  return out && out !== key ? out : message;
}
