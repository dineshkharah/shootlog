const PLAIN = [
  [/invalid login credentials/i, 'That email and password do not match. Check both and try again.'],
  [/email not confirmed/i, 'Check your email and confirm the address, then sign in.'],
  [/already registered|already been registered|user_already_exists/i, 'There is already an account with that email. Sign in instead.'],
  [/password should be at least|weak.?password/i, 'Pick a password with at least six letters.'],
  [/unable to validate email|invalid format|email_address_invalid/i, 'That does not look like an email address.'],
  [/signups not allowed|signup is disabled|signup_disabled/i, 'New accounts are switched off for this app. Sign in with the account you already have.'],
  [/rate limit|too many requests/i, 'Too many tries just now. Wait a minute, then try again.'],
  [/failed to fetch|networkerror|load failed|err_internet/i, 'No connection right now. Your bookings are safe on this device. Try again once you are back online.'],
  [/invalid refresh token|refresh_token|jwt expired|session.{0,12}expired/i, 'That sign in has run out. Sign in again.'],
]

export function authMessage(error) {
  const raw = typeof error === 'string' ? error : error?.message || ''
  if (!raw) return 'Something went wrong. Try again.'
  for (const [pattern, text] of PLAIN) {
    if (pattern.test(raw)) return text
  }
  return raw
}
