// Keeps the logged-in user in localStorage so a page refresh does not log the
// user out. Previously the token lived only in React state, so pressing F5
// silently ended the session.

const STORAGE_KEY = "youtube-clone:currentUser";

// Fired when the server rejects our token (expired or invalid) so the app can
// drop back to a logged-out state without a full page reload.
export const SESSION_EXPIRED_EVENT = "youtube-clone:session-expired";

export function readSession() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    // Guard against a stale or hand-edited entry.
    if (!parsed || !parsed.token || !parsed.user) return null;
    return parsed;
  } catch (error) {
    // Private browsing and blocked site data both throw here.
    return null;
  }
}

export function writeSession(session) {
  try {
    if (session) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch (error) {
    // Not fatal: the session just will not survive a refresh.
  }
}

export function clearSession() {
  writeSession(null);
}

export function notifySessionExpired() {
  clearSession();
  window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
}
